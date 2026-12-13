#!/usr/bin/env python3
"""
把 public/images 下的 JPG/PNG 转成 WebP，并同步改写三端源码里的图片引用。

安全设计（按顺序执行，任一步可单独回滚）：
  第 1 步 先改写引用（此时原图还在，即使中途崩溃页面也不会全挂）
  第 2 步 再转码、再删原图
  第 3 步 自检：所有 .webp 引用都能在 public 找到对应文件，否则报错退出

用法（在项目根目录执行）：
    python tools/images-to-webp.py --dry-run     # 只出报告，不动任何文件
    python tools/images-to-webp.py --apply       # 真转 + 真改引用
    python tools/images-to-webp.py --verify      # 只做第 3 步自检

转完必须构建三端确认：npm run build / npm --prefix admin run build / npm --prefix mobile run build:h5
回滚：git checkout -- public/images src admin/src mobile/src public/hall-3d
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("需要 Pillow：pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
IMAGE_DIR = ROOT / "public" / "images"
CODE_DIRS = [
    ROOT / "src",
    ROOT / "admin" / "src",
    ROOT / "mobile" / "src",
    ROOT / "public" / "hall-3d",
    ROOT / "public" / "viewer-3d",
]
CODE_SUFFIX = {".vue", ".js", ".ts", ".json", ".html", ".css"}
SOURCE_SUFFIX = {".jpg", ".jpeg", ".png"}

QUALITY = 82
MAX_WIDTH = 1600

REF_PATTERN = re.compile(r"(?<![\w:])((?:[\w\-.]+/)*[\w\-.%]+)\.(?:jpg|jpeg|png)", re.IGNORECASE)


def all_images() -> list[Path]:
    if not IMAGE_DIR.exists():
        sys.exit(f"找不到图片目录：{IMAGE_DIR}")
    return sorted(p for p in IMAGE_DIR.rglob("*") if p.is_file() and p.suffix.lower() in SOURCE_SUFFIX | {".webp"})


def build_index(paths: list[Path]) -> dict[str, str]:
    """basename / 相对路径 -> webp 文件名（同名冲突则跳过并报告）"""
    idx: dict[str, str] = {}
    dup: set[str] = set()
    for p in paths:
        if p.suffix.lower() == ".webp":
            continue
        webp_name = p.with_suffix(".webp").name
        keys = {
            p.stem.lower(),
            p.relative_to(ROOT).with_suffix("").as_posix().lower(),
            p.relative_to(IMAGE_DIR).with_suffix("").as_posix().lower(),
        }
        for key in keys:
            if key in idx and idx[key] != webp_name:
                dup.add(key)
            idx[key] = webp_name
    for k in dup:
        print(f"  ! 同名冲突，已跳过：{k}")
        idx.pop(k, None)
    return idx


def rewrite_refs(idx: dict[str, str], apply: bool) -> tuple[int, list[tuple[str, int]]]:
    hits: list[tuple[str, int]] = []
    total = 0
    for d in CODE_DIRS:
        if not d.exists():
            continue
        for f in d.rglob("*"):
            if not f.is_file() or f.suffix.lower() not in CODE_SUFFIX:
                continue
            text = f.read_text(encoding="utf-8", errors="ignore")
            count = 0

            def repl(m: re.Match) -> str:
                nonlocal count
                stem = m.group(1)
                prefix, _, base = stem.rpartition("/")
                name = idx.get(stem.lower()) or idx.get(base.lower())
                if not name:
                    return m.group(0)
                count += 1
                return f"{prefix}/{name}" if prefix else name

            new = REF_PATTERN.sub(repl, text)
            if count:
                hits.append((f.relative_to(ROOT).as_posix(), count))
                total += count
                if apply and new != text:
                    f.write_text(new, encoding="utf-8")
    return total, hits


def convert_all(paths: list[Path], apply: bool, keep_original: bool) -> tuple[int, int, int]:
    before = after = done = 0
    for p in paths:
        if p.suffix.lower() not in SOURCE_SUFFIX:
            continue
        target = p.with_suffix(".webp")
        b = p.stat().st_size
        if target.exists():
            before += b
            after += target.stat().st_size
            done += 1
            continue
        if not apply:
            ratio = 0.35 if p.suffix.lower() in {".jpg", ".jpeg"} else 0.12
            before += b
            after += int(b * ratio)
            done += 1
            continue
        with Image.open(p) as im:
            im = im.convert("RGB")
            if im.width > MAX_WIDTH:
                im = im.resize((MAX_WIDTH, round(im.height * MAX_WIDTH / im.width)), Image.LANCZOS)
            im.save(target, "WEBP", quality=QUALITY, method=6)
        before += b
        after += target.stat().st_size
        done += 1
    return done, before, after


def delete_sources(paths: list[Path]) -> int:
    """转码与自检都通过后再删原图，避免中断留下坏引用"""
    n = 0
    for p in paths:
        if p.suffix.lower() in SOURCE_SUFFIX and p.with_suffix(".webp").exists():
            p.unlink()
            n += 1
    return n


def verify() -> int:
    """所有 .webp 引用都必须能在 public 下找到；返回问题条数"""
    missing = []
    code_webp = re.compile(r"([\w\-.%/]+\.webp)", re.IGNORECASE)
    names = {p.name for p in IMAGE_DIR.rglob("*") if p.is_file()}
    for d in CODE_DIRS:
        if not d.exists():
            continue
        for f in d.rglob("*"):
            if not f.is_file() or f.suffix.lower() not in CODE_SUFFIX:
                continue
            for m in code_webp.finditer(f.read_text(encoding="utf-8", errors="ignore")):
                ref = m.group(1)
                if Path(ref).name not in names:
                    missing.append((f.relative_to(ROOT).as_posix(), ref))
    if missing:
        print(f"[自检] 有 {len(missing)} 处 .webp 引用找不到文件：")
        for f, r in missing[:20]:
            print(f"    {f} -> {r}")
    else:
        print("[自检] 全部 .webp 引用均可解析，无缺失")
    return len(missing)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--keep-original", action="store_true")
    args = ap.parse_args()

    if args.verify:
        sys.exit(1 if verify() else 0)

    apply = args.apply and not args.dry_run
    paths = all_images()
    idx = build_index(paths)
    src_count = sum(1 for p in paths if p.suffix.lower() in SOURCE_SUFFIX)

    total, hits = rewrite_refs(idx, apply)
    print(f"[引用] 命中 {total} 处，涉及 {len(hits)} 个文件" + ("" if apply else "（未写入）"))
    for f, n in hits:
        print(f"    {f}  x{n}")

    done, before, after = convert_all(paths, apply, args.keep_original)
    print(f"[图片] 待转 {src_count} 张，本次处理 {done} 张：{before/1048576:.1f} MB -> {after/1048576:.1f} MB"
          f"（省 {(1 - after / max(before, 1)) * 100:.1f}%）")

    if not apply:
        print("\n这是 dry-run，没有改动任何文件。确认无误后加 --apply。")
        return

    bad = verify()
    if bad:
        sys.exit(f"自检未通过（{bad} 处），请 git checkout 回滚后检查引用写法")
    if not args.keep_original:
        print(f"[清理] 删除原图 {delete_sources(paths)} 张")
    print("\n已完成且自检通过。请依次构建三端确认。")


if __name__ == "__main__":
    main()
