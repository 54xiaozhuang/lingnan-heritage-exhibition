#!/usr/bin/env python3
"""
把 public/images 下的 JPG/PNG 转成 WebP，并同步改写三端源码里的图片引用。

用法（在项目根目录执行）：
    python tools/images-to-webp.py --dry-run     # 只出报告，不动任何文件（先跑这个）
    python tools/images-to-webp.py --apply       # 真转 + 真改引用
    python tools/images-to-webp.py --apply --keep-original   # 转完保留原图（体积会变大，不建议）

转换完必须做三件事：
    1) npm run build                              # 展示端
    2) npm --prefix admin run build                # 管理端
    3) npm --prefix mobile run build:h5            # 移动端
构建通过后再提交；任何一步失败就用 git 回滚（脚本只改文本里的扩展名，回滚很容易）。

注意：
- 只改「能在本地找到对应 webp」的引用；外部 URL（http 开头）一律跳过。
- public/hall-3d、public/viewer-3d 里的单文件页面也在改写范围内。
- 不处理 node_modules、dist、server/uploads。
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
IMAGE_DIRS = [ROOT / "public" / "images"]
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

# 匹配形如 images/xxx.jpg 的引用（允许前缀目录），不含协议头
REF_PATTERN = re.compile(r"(?<![\w:])((?:[\w\-.]+/)*[\w\-.%]+)\.(?:jpg|jpeg|png)", re.IGNORECASE)


def iter_images():
    for d in IMAGE_DIRS:
        if not d.exists():
            continue
        for p in sorted(d.rglob("*")):
            if p.is_file() and p.suffix.lower() in SOURCE_SUFFIX:
                yield p


def convert(path: Path, apply: bool) -> tuple[Path, int, int]:
    """返回 (webp 路径, 原大小, 新大小)。apply=False 时只估算。"""
    target = path.with_suffix(".webp")
    if target.exists():
        return target, path.stat().st_size, target.stat().st_size
    if not apply:
        # 粗估：WebP 约为 JPG 的 35%，PNG 约为 12%
        ratio = 0.35 if path.suffix.lower() in {".jpg", ".jpeg"} else 0.12
        return target, path.stat().st_size, int(path.stat().st_size * ratio)

    with Image.open(path) as im:
        im = im.convert("RGB")
        if im.width > MAX_WIDTH:
            h = round(im.height * MAX_WIDTH / im.width)
            im = im.resize((MAX_WIDTH, h), Image.LANCZOS)
        im.save(target, "WEBP", quality=QUALITY, method=6)
    return target, path.stat().st_size, target.stat().st_size


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="真正执行转换与改写")
    ap.add_argument("--dry-run", action="store_true", help="只出报告（默认行为）")
    ap.add_argument("--keep-original", action="store_true", help="转换后保留原图")
    args = ap.parse_args()
    apply = args.apply and not args.dry_run

    images = list(iter_images())
    if not images:
        sys.exit(f"没找到图片，检查路径：{[str(d) for d in IMAGE_DIRS]}")

    before = after = 0
    # 键：去扩展名的相对路径（带/不带 public 前缀）与唯一文件名，值：webp 文件名
    name_index: dict[str, str] = {}
    for p in images:
        webp, b, a = convert(p, apply)
        before += b
        after += a
        rel = p.relative_to(ROOT).with_suffix("").as_posix()
        keys = {rel, rel.removeprefix("public/"), p.stem}
        for k in keys:
            name_index[k.lower()] = webp.name
        if apply and not args.keep_original and p.suffix.lower() != ".webp":
            p.unlink()

    print(f"[图片] {len(images)} 张  {before/1048576:.1f} MB -> {after/1048576:.1f} MB"
          f"（省 {(1 - after / max(before, 1)) * 100:.1f}%）")

    # 改写引用
    ref_hits: list[tuple[Path, int]] = []
    total_refs = 0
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
                target = name_index.get(stem.lower()) or name_index.get(base.lower())
                if not target:
                    return m.group(0)
                count += 1
                new_name = Path(target).with_suffix(".webp").name
                return f"{prefix}/{new_name}" if prefix else new_name

            new = REF_PATTERN.sub(repl, text)
            if count:
                ref_hits.append((f, count))
                total_refs += count
                if apply and new != text:
                    f.write_text(new, encoding="utf-8")

    print(f"[引用] 命中 {total_refs} 处，涉及 {len(ref_hits)} 个文件")
    for f, n in ref_hits:
        print(f"    {f.relative_to(ROOT).as_posix()}  x{n}")

    if not apply:
        print("\n这是 dry-run，没有改动任何文件。确认无误后加 --apply 执行。")
    else:
        print("\n已完成。请依次构建：npm run build / admin / mobile，全通过后再提交。")


if __name__ == "__main__":
    main()
