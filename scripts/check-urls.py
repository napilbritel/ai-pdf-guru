#!/usr/bin/env python3
"""
Fails (exit 1) if the built site still contains a non-canonical self-URL:
www.aipdfguru.com or http://aipdfguru.com. The only canonical host is https://aipdfguru.com.

Usage: python3 scripts/check-urls.py   (build.py runs it automatically at the end)
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"source", "marketing", "scripts", ".git", "node_modules"}
EXTS = {".html", ".xml", ".txt", ".js", ".css", ".json", ".webmanifest"}
BAD = re.compile(r"(?:https?://)?www\.aipdfguru\.com|http://aipdfguru\.com", re.I)


def main():
    problems = []
    for f in ROOT.rglob("*"):
        rel = f.relative_to(ROOT)
        if not f.is_file() or f.suffix not in EXTS or rel.parts[0] in SKIP_DIRS:
            continue
        for n, line in enumerate(f.read_text(encoding="utf-8", errors="ignore").splitlines(), 1):
            for m in BAD.finditer(line):
                problems.append(f"{rel.as_posix()}:{n}: {m.group(0)}")
    if problems:
        print(f"check-urls: {len(problems)} non-canonical self-URL(s) found (use https://aipdfguru.com):")
        print("\n".join(problems[:50]))
        sys.exit(1)
    print("check-urls: OK (no www. or http:// self-URLs)")


if __name__ == "__main__":
    main()
