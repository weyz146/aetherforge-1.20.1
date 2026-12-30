#!/usr/bin/env python3
"""
Aetherforge: Rift Legacy - Automatic Mod Downloader from .mrpack (Windows / macOS / Linux)
Usage:
  python3 download_mods.py           # builds ./client/ (full client modpack + config + kubejs)
  python3 download_mods.py --server  # builds ./server/ (dedicated server mods + config + kubejs)
"""

import argparse
import hashlib
import json
import sys
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

UA = "AetherforgeInstaller/1.0"
ROOT = Path(__file__).resolve().parent
MRPACK = ROOT / "Aetherforge-Rift-Legacy-1.20.1-v2.2.1.mrpack"


def download_entry(entry, target_root: Path):
    rel_path = entry["path"]
    dest = target_root / rel_path
    expected_sha512 = entry["hashes"]["sha512"]
    urls = entry["downloads"]

    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists():
        if hashlib.sha512(dest.read_bytes()).hexdigest() == expected_sha512:
            return (dest.name, "cached")

    last_err = None
    for url in urls:
        for _ in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                tmp = dest.with_suffix(dest.suffix + ".part")
                h = hashlib.sha512()
                with urllib.request.urlopen(req, timeout=180) as resp, open(tmp, "wb") as out:
                    while True:
                        chunk = resp.read(262144)
                        if not chunk:
                            break
                        out.write(chunk)
                        h.update(chunk)
                if h.hexdigest() != expected_sha512:
                    tmp.unlink(missing_ok=True)
                    raise ValueError(f"SHA-512 mismatch for {dest.name}")
                tmp.replace(dest)
                return (dest.name, "downloaded")
            except Exception as e:
                last_err = e
    raise last_err


def main():
    parser = argparse.ArgumentParser(description="Download Aetherforge: Rift Legacy mods with SHA-512 verification.")
    parser.add_argument("--server", action="store_true", help="Download server-side mods only into ./server/")
    parser.add_argument("--workers", type=int, default=8, help="Parallel downloads (default: 8)")
    args = parser.parse_args()

    if not MRPACK.exists():
        print(f"ERROR: {MRPACK.name} not found next to this script.", file=sys.stderr)
        sys.exit(1)

    target_root = ROOT / ("server" if args.server else "client")
    target_root.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(MRPACK, "r") as zf:
        index = json.loads(zf.read("modrinth.index.json").decode("utf-8"))
        entries = index["files"]
        if args.server:
            entries = [e for e in entries if e.get("env", {}).get("server") != "unsupported"]

        # Extract overrides (config/ and kubejs/)
        for name in zf.namelist():
            if name.startswith("overrides/") and not name.endswith("/"):
                rel = name[len("overrides/"):]
                out_file = target_root / rel
                out_file.parent.mkdir(parents=True, exist_ok=True)
                out_file.write_bytes(zf.read(name))

    mode = "SERVER" if args.server else "CLIENT"
    print(f"=== AETHERFORGE: RIFT LEGACY ({mode}) ===")
    print(f"Target folder: {target_root}")
    print(f"Downloading {len(entries)} mods (Modrinth + ModMaven)...")

    done = 0
    failed = []
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(download_entry, e, target_root): e for e in entries}
        for fut in as_completed(futs):
            e = futs[fut]
            try:
                _, status = fut.result()
                done += 1
                if done % 20 == 0 or done == len(entries):
                    print(f"  [{done}/{len(entries)}] OK")
            except Exception as err:
                failed.append((e["path"], str(err)))
                print(f"  FAIL {e['path']}: {err}", file=sys.stderr)

    if failed:
        print(f"\nFinished with {len(failed)} errors. Re-run this script to retry failed files.", file=sys.stderr)
        sys.exit(1)

    print(f"\nAll {done} mods verified (SHA-512) and ready in: {target_root}")


if __name__ == "__main__":
    main()
