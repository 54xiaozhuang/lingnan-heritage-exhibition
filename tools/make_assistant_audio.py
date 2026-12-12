"""生成小粤问答语音（与 3D 展馆同一音色 zh-CN-XiaoyiNeural）

用法：
  node tools/dump_assistant_speech.mjs
  python tools/make_assistant_audio.py            # 只补缺失文件
  python tools/make_assistant_audio.py --force    # 全量重生成
  python tools/make_assistant_audio.py --limit 3  # 先试生成 3 条

输出：public/audio/assistant/<key>.mp3
"""
from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / ".tmp" / "assistant-speech.json"
OUT_DIR = ROOT / "public" / "audio" / "assistant"
VOICE = "zh-CN-XiaoyiNeural"
CONCURRENCY = 3


async def synth_one(item: dict, sem: asyncio.Semaphore, force: bool, done: list) -> None:
    key = item["key"]
    text = item["text"].strip()
    out = OUT_DIR / f"{key}.mp3"
    if not force and out.exists() and out.stat().st_size > 0:
        done.append((key, out.stat().st_size, "skip"))
        return

    tmp = out.with_suffix(".tmp.mp3")
    async with sem:
        last_error = None
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text, VOICE)
                await communicate.save(str(tmp))
                if tmp.stat().st_size == 0:
                    raise RuntimeError("生成的 mp3 为空")
                tmp.replace(out)
                done.append((key, out.stat().st_size, "ok"))
                return
            except Exception as exc:  # noqa: BLE001
                last_error = exc
                await asyncio.sleep(1.2 * (attempt + 1))
        done.append((key, 0, f"fail: {last_error}"))


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    if not MANIFEST.exists():
        print("缺少清单，先运行 node tools/dump_assistant_speech.mjs", file=sys.stderr)
        return 1

    items = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if args.limit:
        items = items[: args.limit]

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    done: list[tuple[str, int, str]] = []

    async def run(item: dict) -> None:
        await synth_one(item, sem, args.force, done)
        if len(done) % 10 == 0 or len(done) == len(items):
            print(f"进度 {len(done)}/{len(items)}", flush=True)

    await asyncio.gather(*(run(item) for item in items))

    failed = [row for row in done if not row[2].startswith(("ok", "skip"))]
    total = sum(row[1] for row in done)
    print(f"完成 {len(done)} 条，失败 {len(failed)} 条，总体积 {total / 1024 / 1024:.2f} MB")
    for row in failed:
        print(f"  失败 {row[0]}: {row[2]}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
