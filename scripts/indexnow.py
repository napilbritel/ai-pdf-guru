#!/usr/bin/env python3
"""
Tell Bing (and the other IndexNow search engines) which pages changed in the last build.
Bing also feeds ChatGPT search, Copilot and DuckDuckGo.

Run it AFTER the new files are uploaded and live:
    python3 scripts/indexnow.py            # pages changed in the last build (scripts/changed-urls.txt)
    python3 scripts/indexnow.py --all      # every page in the sitemaps (first time)

The key file (/<key>.txt at the site root) is written by build.py; it must be online before you run this.
"""
import json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = "aipdfguru.com"


def main():
    key = (ROOT / "scripts" / "indexnow-key.txt").read_text(encoding="utf-8").strip()
    if "--all" in sys.argv:
        urls = []
        for sm in sorted((ROOT / "sitemaps").glob("*.xml")):
            urls += re.findall(r"<loc>([^<]+)</loc>", sm.read_text(encoding="utf-8"))
    else:
        f = ROOT / "scripts" / "changed-urls.txt"
        urls = [u.strip() for u in f.read_text(encoding="utf-8").splitlines() if u.strip()] if f.exists() else []
    if not urls:
        print("Nothing to send (no changed pages in the last build). Use --all to send every page.")
        return
    for i in range(0, len(urls), 10000):  # IndexNow accepts up to 10,000 URLs per request
        body = json.dumps({"host": HOST, "key": key, "keyLocation": f"https://{HOST}/{key}.txt", "urlList": urls[i:i + 10000]}).encode()
        req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                print(f"IndexNow: sent {len(urls[i:i + 10000])} URLs -> HTTP {r.status}")
        except urllib.error.HTTPError as e:
            print(f"IndexNow: HTTP {e.code} {e.reason} (403 = key file not online yet, 422 = URL not on {HOST})")
            sys.exit(1)


if __name__ == "__main__":
    main()
