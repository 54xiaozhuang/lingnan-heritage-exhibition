"""生成 3D 展馆小粤讲解语音与逐字时间轴（welcome + 4 个展台 + 42 幅挂画）

用法：
  node tools/build_hall_walls.mjs           # 先刷新 .tmp/guide-speech.json
  python tools/make_hall_guide_audio.py     # 文本没变的条目直接复用
  python tools/make_hall_guide_audio.py --force
  python tools/make_hall_guide_audio.py --limit 2

输出：public/audio/xiaoyue/<key>.mp3 与 src/data/xiaoyueTiming.js
"""
from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / ".tmp" / "guide-speech.json"
CACHE = ROOT / ".tmp" / "hall-timing.json"
OUT_DIR = ROOT / "public" / "audio" / "xiaoyue"
TIMING_JS = ROOT / "src" / "data" / "xiaoyueTiming.js"
VOICE = "zh-CN-XiaoyiNeural"
CONCURRENCY = 3


def digest(text: str) -> str:
    return hashlib.md5(text.encode("utf-8")).hexdigest()[:10]


async def synth_one(item: dict, sem: asyncio.Semaphore, cache: dict, force: bool):
    key = item["key"]
    text = item["text"].strip()
    h = digest(text)
    out = OUT_DIR / f"{key}.mp3"
    cached = cache.get(key)
    if not force and out.exists() and out.stat().st_size > 0 and cached and cached.get("hash") == h:
        # 末词的 WordBoundary 不含句尾标点，补到全文字数，收尾时不漏字
        if cached.get("words") and cached["words"][-1][1] != len(text):
            cached["words"][-1][1] = len(text)
        return key, "skip", cached

    async with sem:
        last_error = None
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text, VOICE, boundary="WordBoundary")
                buf = bytearray()
                marks: list[list[int]] = []
                cursor = 0
                last_end = 0
                async for chunk in communicate.stream():
                    kind = chunk["type"]
                    if kind == "audio":
                        buf.extend(chunk["data"])
                    elif kind == "WordBoundary":
                        word = chunk.get("text") or ""
                        idx = text.find(word, cursor)
                        if idx < 0:
                            idx = text.find(word)
                        if idx >= 0:
                            cursor = idx + len(word)
                        else:
                            cursor = min(len(text), cursor + len(word))
                        marks.append([int(chunk["offset"] / 10000), cursor])
                        last_end = chunk["offset"] + chunk.get("duration", 0)
                if len(buf) < 2000:
                    raise RuntimeError("生成的 mp3 过小")
                if marks:
                    marks[-1][1] = len(text)
                tmp = out.with_suffix(".tmp.mp3")
                tmp.write_bytes(buf)
                tmp.replace(out)
                entry = {
                    "hash": h,
                    "duration": round(last_end / 10_000_000 + 0.35, 2),
                    "chars": len(text),
                    "words": marks,
                }
                return key, "ok", entry
            except Exception as exc:  # noqa: BLE001
                last_error = exc
                await asyncio.sleep(1.2 * (attempt + 1))
        return key, f"fail: {last_error}", None


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    if not MANIFEST.exists():
        print("缺少清单，先运行 node tools/build_hall_walls.mjs", file=sys.stderr)
        return 1

    items = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if args.limit:
        items = items[: args.limit]

    cache = {}
    if CACHE.exists():
        try:
            cache = json.loads(CACHE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            cache = {}

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    done: list[tuple[str, str, dict | None]] = []

    async def run(item: dict) -> None:
        done.append(await synth_one(item, sem, cache, args.force))
        if len(done) % 10 == 0 or len(done) == len(items):
            print(f"进度 {len(done)}/{len(items)}", flush=True)

    await asyncio.gather(*(run(item) for item in items))

    result = dict(cache)
    failed = []
    for key, status, entry in done:
        if entry:
            result[key] = entry
        if not status.startswith(("ok", "skip")):
            failed.append((key, status))

    CACHE.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")

    # 只把当前清单里的条目写进 timing，顺序与清单一致
    ordered = {}
    for item in items:
        entry = result.get(item["key"])
        if entry:
            ordered[item["key"]] = {
                "duration": entry["duration"],
                "chars": entry["chars"],
                "words": entry["words"],
            }
    body = json.dumps(ordered, ensure_ascii=False, indent=2)
    TIMING_JS.write_text(
        "// 由 tools/make_hall_guide_audio.py 生成，请勿手改（welcome + 4 个展台 + 42 幅挂画）\n"
        f"export const xiaoyueVoice = '{VOICE}'\n"
        f"export const xiaoyueTiming = {body}\n",
        encoding="utf-8",
    )

    total = sum((OUT_DIR / f"{k}.mp3").stat().st_size for k in ordered if (OUT_DIR / f"{k}.mp3").exists())
    print(f"完成 {len(done)} 条，失败 {len(failed)} 条，时间轴 {len(ordered)} 条，总体积 {total / 1024 / 1024:.2f} MB")
    for key, status in failed:
        print(f"  失败 {key}: {status}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
