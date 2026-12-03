#!/usr/bin/env python3
"""
AI PDF Guru — static build for SEO.

Renders every route of the app in a headless browser and writes real HTML pages
(index.html, /<tool>/index.html, /legal/<page>/index.html, 404.html) with titles,
meta descriptions, canonical links, Open Graph tags and structured data.
Also writes sitemap.xml, robots.txt, manifest.webmanifest, sw.js, icons and the
social sharing image.

Usage (from the project folder):
    pip install playwright && python -m playwright install chromium
    python3 scripts/build.py

Run it again after changing tools.js, seo-content.js, legal.js or template.html.
"""
import datetime, hashlib, html, http.server, json, os, re, socketserver, sys, threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://aipdfguru.com"
NAME = "AI PDF Guru"
EMAIL = "contact@aipdfguru.com"
# official profiles (GitHub, X, LinkedIn, Facebook, YouTube…) — add the URLs once they exist; Google uses them to recognise the brand
SOCIAL = []
# public code repository (put the GitHub URL here once it exists); until then the downloadable source archive is used
REPO = "https://github.com/napilbritel/ai-pdf-guru"
SOURCE_ZIP = SITE + "/source/ai-pdf-guru-source.zip"
LICENSE_URL = "https://www.gnu.org/licenses/agpl-3.0.html"
FOUNDED = "2026"
ORG_ID = SITE + "/#organization"
TODAY = datetime.date.today().isoformat()
TEMPLATE = (ROOT / "template.html").read_text(encoding="utf-8")


# ---------------------------------------------------------------- local server (serves the template for every page URL)
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, *a):
        pass

    def do_GET(self):
        path = self.path.split("?")[0].split("#")[0]
        if not Path(path).suffix:  # a page URL → always the raw template, never an old build
            m = re.match(r"^/([a-z]{2})(?=/|$)", path)
            body = TEMPLATE.replace("<!--I18N-->", pack_tag(m.group(1) if m else "en")).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()


def pack_tag(code):
    """<script> for a language's translation file (English needs none)."""
    return "" if code == "en" or not (ROOT / "i18n" / f"{code}.js").exists() else f'<script defer src="/i18n/{code}.js"></script>'


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}"


# ---------------------------------------------------------------- head tags
def strip_tags(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s)).strip()


def org():
    """Organization node, added to every page so search engines and AI assistants recognise the brand
    (and do not confuse it with the unrelated "PDF Guru")."""
    return {"@context": "https://schema.org", "@type": "Organization", "@id": ORG_ID, "name": NAME, "alternateName": "AIPDFGuru",
            "url": SITE + "/", "logo": SITE + "/icons/icon-512.png", "email": EMAIL, "foundingDate": FOUNDED,
            "description": "Free, open-source PDF tools that run in your browser; files never leave your device",
            **({"sameAs": SOCIAL} if SOCIAL else {})}


def source_code():
    return {"@context": "https://schema.org", "@type": "SoftwareSourceCode", "name": NAME, "codeRepository": REPO or SOURCE_ZIP,
            "license": LICENSE_URL, "programmingLanguage": "JavaScript", "author": {"@id": ORG_ID}}


def head(title, desc, path, jsonld=(), noindex=False, og_type="website", alternates=(), locale="en_US"):
    url = SITE + path
    jsonld = [org(), *jsonld]
    e = html.escape
    tags = [
        f'<meta name="description" content="{e(desc)}" />',
        '<meta name="robots" content="noindex, follow" />' if noindex else '<meta name="robots" content="index, follow, max-image-preview:large" />',
    ]
    if not noindex:
        tags.append(f'<link rel="canonical" href="{url}" />')
    tags += [
        f'<meta property="og:type" content="{og_type}" />',
        f'<meta property="og:site_name" content="{NAME}" />',
        f'<meta property="og:title" content="{e(title)}" />',
        f'<meta property="og:description" content="{e(desc)}" />',
        f'<meta property="og:url" content="{url}" />',
        f'<meta property="og:locale" content="{locale}" />',
        f'<meta property="og:image" content="{SITE}/og-image.png" />',
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        '<meta name="twitter:card" content="summary_large_image" />',
        f'<meta name="twitter:title" content="{e(title)}" />',
        f'<meta name="twitter:description" content="{e(desc)}" />',
        f'<meta name="twitter:image" content="{SITE}/og-image.png" />',
    ]
    for hl, href in alternates:
        tags.append(f'<link rel="alternate" hreflang="{hl}" href="{href}" />')
    for block in jsonld:
        tags.append('<script type="application/ld+json">' + json.dumps(block, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    return f"<title>{e(title)}</title>", "\n  ".join(tags)


def legal_desc(l):
    d = strip_tags(l["intro"])
    if len(d) < 70:
        d += " Read the " + l["title"].lower() + " of AI PDF Guru, the free PDF editor that works in your browser."
    return d[:158]


def web_app(name, url, desc, lang="en"):
    return {
        "@context": "https://schema.org", "@type": "WebApplication", "name": name, "url": url, "description": desc, "inLanguage": lang,
        "applicationCategory": "BusinessApplication", "operatingSystem": "Any (web browser)", "browserRequirements": "Requires JavaScript",
        "isAccessibleForFree": True, "license": LICENSE_URL,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "publisher": {"@id": ORG_ID},
    }


def breadcrumb(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p} for i, (n, p) in enumerate(items)]}


def faq_page(faq):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": strip_tags(q), "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}} for q, a in faq]}


# ---------------------------------------------------------------- minify (esbuild through npx; skipped if not available)
MIN = ROOT / "min"
OWN_JS = ["tools.js", "convert.js", "extra.js", "i18n.js", "seo-content.js", "guides.js", "legal.js", "cookie-banner.js",
          "logo.js", "handoff.js", "pwa.js", "app.js", "pages.js"]


def minify():
    """Write minified copies of our .js and .css files to /min/. Returns True when it worked."""
    import shutil, subprocess
    files = OWN_JS + sorted("i18n/" + f.name for f in (ROOT / "i18n").glob("*.js")) + ["site.css", "styles.css"]
    if MIN.exists():
        shutil.rmtree(MIN)
    try:
        subprocess.run(["npx", "--yes", "esbuild@0.24.0", *files, "--minify", "--charset=utf8", "--outdir=min", "--outbase=.", "--log-level=warning"],
                       cwd=ROOT, check=True, timeout=300)
        return True
    except Exception as e:  # no node / no network: serve the readable files instead
        print("  (minify skipped:", e, ")")
        if MIN.exists():
            shutil.rmtree(MIN)
        return False


def min_path(path):
    """/tools.js -> /min/tools.js when a minified copy exists."""
    path = path[4:] if path.startswith("/min/") else path
    return "/min" + path if (MIN / path.lstrip("/")).exists() else path


# ---------------------------------------------------------------- build
def main():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("Playwright is required:  pip install playwright && python -m playwright install chromium")

    minified = minify()
    site_css = (MIN / "site.css" if minified else ROOT / "site.css").read_text(encoding="utf-8")
    srv, base = serve()
    pages = []  # (path, priority, alternates)
    content = {}  # output file -> hash of what the page says
    seen = {}  # (language, "title"|"description", text) -> files
    en_tools = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={"width": 1280, "height": 900})
            errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.add_init_script("try{localStorage.setItem('aipdfguru-cookie-consent','build')}catch(e){}")

            def load(path):
                for attempt in range(3):  # retry when a CDN request is slow
                    try:
                        pg.goto(base + path, wait_until="networkidle", timeout=60000)
                        break
                    except Exception:
                        if attempt == 2:
                            raise
                        print("  retry", path)
                pg.wait_for_function("window.AppTools && window.SeoContent && window.LegalPages && window.Guides && window.InfoPages && document.querySelector('#app').children.length > 0")
                pg.wait_for_timeout(120)

            def body():
                return pg.evaluate("() => document.body.innerHTML")

            load("/")
            langs = pg.evaluate("() => I18n.LANGS")
            missing = [l["code"] for l in langs if l["code"] != "en" and not (ROOT / "i18n" / (l["code"] + ".js")).exists()]
            if missing:
                sys.exit("Missing translation files: " + ", ".join("i18n/%s.js" % c for c in missing))
            common = pg.evaluate("""() => ({
                legal: LegalPages.PAGES.map(p => ({ slug: p.slug, title: p.title, intro: p.intro })),
                guides: Guides.LIST.map(g => ({ slug: g.slug, title: g.title, meta: g.meta, words: Guides.words(g), date: g.date || Guides.UPDATED })), updated: Guides.UPDATED,
                mark: BrandLogo.mark(),
            })""")
            info_en = pg.evaluate("() => InfoPages.EN")

            version = datetime.datetime.now().strftime("%Y%m%d%H%M%S")

            def bust(page):
                """Add ?v=<build> to our own .js/.css links so CDNs and browsers never serve an old copy."""
                page = page.replace('<link rel="stylesheet" href="/site.css" />', "<style>" + site_css + "</style>")  # no render-blocking request
                return re.sub(r'((?:src|href)=")(/[^"?#]+\.(?:js|css))"', lambda m: f'{m.group(1)}{min_path(m.group(2))}?v={version}"', page)

            def write(out_file, html_body, title_tag, head_tags, lang):
                page = TEMPLATE.replace('<html lang="en">', '<html lang="%s" dir="%s">' % (lang["hreflang"], lang.get("dir", "ltr")), 1)
                page = re.sub(r"<title>.*?</title>", lambda m: title_tag, page, count=1)
                if lang["code"] == "ar":  # Arabic pages use system fonts (see site.css): no font preload
                    page = re.sub(r'\s*<link rel="preload" href="/fonts/[^"]+" as="font"[^>]*>', "", page)
                page = page.replace("<!--SEO-->", head_tags).replace("<!--I18N-->", pack_tag(lang["code"])).replace("__BUILD__", version)
                page = re.sub(r"<body>.*</body>", lambda m: "<body>\n" + html_body + "\n</body>", page, count=1, flags=re.S)
                f = ROOT / out_file
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text(bust(page), encoding="utf-8")
                # what the page says (not the build number): used for the sitemap lastmod and the duplicate-title check
                desc = re.search(r'<meta name="description" content="([^"]*)"', head_tags)
                content[out_file] = hashlib.sha256((title_tag + head_tags + html_body).encode()).hexdigest()
                seen.setdefault((lang["code"], "title", title_tag), []).append(out_file)
                if desc:
                    seen.setdefault((lang["code"], "description", desc.group(1)), []).append(out_file)

            def href(code, path):
                return SITE + ("" if code == "en" else "/" + code) + path

            def alts(path, codes=None):
                return [(l["hreflang"], href(l["code"], path)) for l in langs if codes is None or l["code"] in codes] + [("x-default", href("en", path))]

            compare_langs = pg.evaluate("() => InfoPages.COMPARE_LANGS")

            en = langs[0]
            for lang in langs:
                code, pre = lang["code"], ("" if lang["code"] == "en" else "/" + lang["code"])
                load(pre + "/")
                d = pg.evaluate("""() => ({
                    tools: AppTools.TOOLS.map(t => ({ id: t.id, name: t.name, seo: SeoContent.tool(t) })),
                    home: SeoContent.home, homeLabel: I18n.T('Home'),
                })""")
                h = d["home"]
                write(pre.lstrip("/") + ("/" if pre else "") + "index.html", body(), *head(h["title"], h["meta"], pre + "/", [
                    {"@context": "https://schema.org", "@type": "WebSite", "name": NAME, "url": SITE + pre + "/", "inLanguage": lang["hreflang"]},
                    web_app(NAME, SITE + pre + "/", h["meta"], lang["hreflang"]),
                    source_code(),
                ], alternates=alts("/"), locale=lang["locale"]), lang)
                pages.append((pre + "/", 1.0, alts("/")))
                for t in d["tools"]:
                    path, sc = f"/{t['id']}/", t["seo"]
                    load(pre + path)
                    write(f"{pre.lstrip('/')}{'/' if pre else ''}{t['id']}/index.html", body(), *head(sc["title"], sc["meta"], pre + path, [
                        web_app(f"{t['name']} – {NAME}", SITE + pre + path, sc["meta"], lang["hreflang"]),
                        breadcrumb([(d["homeLabel"], pre + "/"), (t["name"], pre + path)]),
                        faq_page(sc["faq"]),
                    ], alternates=alts(path), locale=lang["locale"]), lang)
                    pages.append((pre + path, 0.9, alts(path)))
                if code == "en":
                    en_tools = d["tools"]
                # about, pricing (every language) and compare (some languages)
                info = 0
                for pid in ("about", "pricing", "compare"):
                    codes = compare_langs if pid == "compare" else None
                    if codes and code not in codes:
                        continue
                    path = f"/{pid}/"
                    load(pre + path)
                    m = pg.evaluate("id => ({ ...InfoPages.meta(id), nav: InfoPages.nav()[id] })", pid)
                    blocks = [breadcrumb([(d["homeLabel"], pre + "/"), (m["nav"], pre + path)]),
                              {"@context": "https://schema.org", "@type": "AboutPage" if pid == "about" else "WebPage", "name": m["title"],
                               "url": SITE + pre + path, "description": m["meta"], "inLanguage": lang["hreflang"], "about": {"@id": ORG_ID}}]
                    if pid == "about":
                        blocks.append(source_code())
                    write(f"{pre.lstrip('/')}{'/' if pre else ''}{pid}/index.html", body(), *head(m["title"], m["meta"], pre + path, blocks,
                          alternates=alts(path, codes), locale=lang["locale"]), lang)
                    pages.append((pre + path, 0.6, alts(path, codes)))
                    info += 1
                print(f"  {code}: {1 + len(d['tools']) + info} pages")

            # guides (English)
            gi = "/guides/"
            gdesc = "Step-by-step guides: edit text in a PDF, PDF to Word or Excel, delete pages, sign, merge, and compress PDFs, images and videos — free and private."
            load(gi)
            write("guides/index.html", body(), *head("PDF Guides – How to Edit, Convert & Sign PDFs | " + NAME, gdesc, gi, [
                breadcrumb([("Home", "/"), ("Guides", gi)]),
                {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
                    {"@type": "ListItem", "position": i + 1, "url": SITE + gi + g["slug"] + "/", "name": g["title"]} for i, g in enumerate(common["guides"])]},
            ]), en)
            pages.append((gi, 0.7, None))
            for g in common["guides"]:
                path = gi + g["slug"] + "/"
                load(path)
                write(f"guides/{g['slug']}/index.html", body(), *head(g["title"] + " | " + NAME if len(g["title"]) <= 65 - len(" | " + NAME) else g["title"], g["meta"], path, [
                    {"@context": "https://schema.org", "@type": "Article", "headline": g["title"], "description": g["meta"],
                     "mainEntityOfPage": SITE + path, "image": SITE + "/og-image.png", "inLanguage": "en", "wordCount": g["words"],
                     "datePublished": g["date"], "dateModified": g["date"],
                     "author": {"@type": "Organization", "name": NAME, "url": SITE + "/"},
                     "publisher": {"@type": "Organization", "name": NAME, "logo": {"@type": "ImageObject", "url": SITE + "/icons/icon-512.png"}}},
                    breadcrumb([("Home", "/"), ("Guides", gi), (g["title"], path)]),
                ], og_type="article"), en)
                pages.append((path, 0.8, None))

            # legal (English)
            for l in common["legal"]:
                path = f"/legal/{l['slug']}/"
                load(path)
                write(f"legal/{l['slug']}/index.html", body(), *head(f"{l['title']} | {NAME}", legal_desc(l), path, [
                    breadcrumb([("Home", "/"), (l["title"], path)])]), en)
                pages.append((path, 0.3, None))

            # 404
            load("/this-page-does-not-exist/")
            write("404.html", body(), *head(f"Page not found | {NAME}", "This page does not exist.", "/404", noindex=True), en)
            data = common

            # icons + social image
            icons = ROOT / "icons"
            icons.mkdir(exist_ok=True)
            mark = data["mark"].replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
            (ROOT / "favicon.svg").write_text(mark, encoding="utf-8")
            font = '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800&display=swap" rel="stylesheet">'

            def shot(markup, w, h, out, transparent=True):
                ip = b.new_page(viewport={"width": w, "height": h})
                ip.set_content(f"<!doctype html><html><head>{font}<style>html,body{{margin:0;background:transparent}}svg{{display:block}}</style></head><body>{markup}</body></html>")
                ip.wait_for_load_state("networkidle")
                ip.evaluate("document.fonts.ready")
                ip.screenshot(path=str(out), omit_background=transparent)
                ip.close()

            full = (mark.replace('rx="11"', 'rx="0"'))  # full-bleed square for maskable / apple icons
            for size in (192, 512):
                shot(mark.replace("<svg ", f'<svg width="{size}" height="{size}" ', 1), size, size, icons / f"icon-{size}.png")
                pad = full.replace("<svg ", '<svg width="%d" height="%d" ' % (size, size), 1)  # "AI" already sits inside the safe zone
                shot(pad, size, size, icons / f"maskable-{size}.png", transparent=False)
            shot(full.replace("<svg ", '<svg width="180" height="180" ', 1), 180, 180, icons / "apple-touch-icon.png", transparent=False)

            og = f"""<div style="width:1200px;height:630px;box-sizing:border-box;padding:80px 90px;color:#fff;font-family:'Plus Jakarta Sans',Arial,sans-serif;
                background:radial-gradient(700px 380px at 12% 0%,rgba(235,16,0,.6),transparent 60%),radial-gradient(600px 380px at 100% 100%,rgba(255,90,40,.45),transparent 60%),#0f0f12">
              <div style="display:flex;align-items:center;gap:22px">{mark.replace('<svg ', '<svg width="96" height="96" ', 1)}
                <div style="font-size:62px;font-weight:800;letter-spacing:-2px">PDF <span style="font-style:italic;color:#ff5a36">Guru</span></div></div>
              <div style="font-size:66px;font-weight:800;line-height:1.08;letter-spacing:-2.5px;margin-top:70px;max-width:960px">Edit, convert &amp; sign PDFs — free, in your browser</div>
              <div style="font-size:28px;color:#d4d4d8;margin-top:28px">PDF to Word · Excel · PowerPoint · Merge · Compress · Sign</div></div>"""
            shot(og, 1200, 630, ROOT / "og-image.png", transparent=False)
            b.close()
            if errors:
                print("JS errors during build:", errors)
    finally:
        srv.shutdown()

    # duplicate titles / descriptions in one language make pages compete with each other
    dups = [(k, v) for k, v in seen.items() if len(v) > 1 and not any(f == "404.html" for f in v)]
    if dups:
        for (code, kind, text), files in dups:
            print(f"  duplicate {kind} [{code}]: {strip_tags(text)[:80]}  ->  {', '.join(files)}")
        sys.exit("Build failed: duplicate titles or descriptions (see above).")

    # lastmod = the day a page's content last changed (not the build day); kept in scripts/lastmod.json
    lm_file = ROOT / "scripts" / "lastmod.json"
    lm = json.loads(lm_file.read_text(encoding="utf-8")) if lm_file.exists() else {}
    changed = []
    for f, h in content.items():
        if lm.get(f, {}).get("h") != h:
            lm[f] = {"h": h, "d": TODAY}
            if f != "404.html":
                changed.append(SITE + "/" + (f[:-len("index.html")] if f.endswith("index.html") else f))
    lm = {f: v for f, v in lm.items() if f in content}
    lm_file.write_text(json.dumps(lm, indent=0, sort_keys=True), encoding="utf-8")
    (ROOT / "scripts" / "changed-urls.txt").write_text("\n".join(sorted(changed)) + ("\n" if changed else ""), encoding="utf-8")

    def lastmod(p):
        return lm.get(p.lstrip("/") + "index.html", {}).get("d", TODAY)

    # sitemap index + one sitemap per language (to follow indexing language by language in Search Console)
    codes = [l["code"] for l in langs]
    def lang_of(p):
        m = re.match(r"^/([a-z]{2})/", p)
        return m.group(1) if m and m.group(1) in codes else "en"

    def entry(p, pr, al):
        links = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{hl}" href="{h}"/>' for hl, h in (al or []))
        return f"  <url>\n    <loc>{SITE}{p}</loc><lastmod>{lastmod(p)}</lastmod><priority>{pr}</priority>{links}\n  </url>"
    sm_dir = ROOT / "sitemaps"
    sm_dir.mkdir(exist_ok=True)
    for old in sm_dir.glob("*.xml"):
        old.unlink()
    index = []
    for code in codes:
        group = [x for x in pages if lang_of(x[0]) == code]
        if not group:
            continue
        urls = "\n".join(entry(*x) for x in group)
        (sm_dir / f"{code}.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{urls}\n</urlset>\n', encoding="utf-8")
        index.append(f"  <sitemap><loc>{SITE}/sitemaps/{code}.xml</loc><lastmod>{max(lastmod(x[0]) for x in group)}</lastmod></sitemap>")
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(index) + "\n</sitemapindex>\n", encoding="utf-8")

    # robots.txt: everyone allowed; AI search crawlers named explicitly (blocking them would remove the site from their answers)
    ai_bots = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "ClaudeBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Bingbot", "Google-Extended"]
    (ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\nDisallow: /scripts/\nDisallow: /marketing/\n\n"
                                     + "".join(f"User-agent: {b}\nAllow: /\nDisallow: /scripts/\nDisallow: /marketing/\n\n" for b in ai_bots)
                                     + f"Sitemap: {SITE}/sitemap.xml\n", encoding="utf-8")

    # IndexNow (Bing, Yandex, Seznam…; Bing feeds ChatGPT search and Copilot): key file at the root, see scripts/indexnow.py
    key_file = ROOT / "scripts" / "indexnow-key.txt"
    if not key_file.exists():
        import secrets
        key_file.write_text(secrets.token_hex(16), encoding="utf-8")
    key = key_file.read_text(encoding="utf-8").strip()
    for old in ROOT.glob("*.txt"):
        if re.fullmatch(r"[0-9a-f]{32}\.txt", old.name) and old.stem != key:
            old.unlink()
    (ROOT / f"{key}.txt").write_text(key, encoding="utf-8")

    # llms.txt / llms-full.txt: a plain summary of the site for AI assistants
    def plain(x):
        return html.unescape(strip_tags(x))
    tool_lines = "\n".join(f"- [{t['name']}]({SITE}/{t['id']}/): {plain(t['seo']['meta'])}" for t in en_tools)
    guide_lines = "\n".join(f"- [{g['title']}]({SITE}/guides/{g['slug']}/): {plain(g['meta'])}" for g in common["guides"])
    lang_lines = ", ".join(f"[{l['name']}]({SITE}{'' if l['code'] == 'en' else '/' + l['code']}/)" for l in langs)
    facts = f"""# {NAME}

> Free, open-source (AGPL) PDF tools that run 100% in the browser. Files are processed on the user's device and never uploaded. No sign-up, no paid plans. {len(en_tools)} tools, {len(langs)} languages.

## Key facts
- Website: {SITE}/
- Price: free, no subscription, no account ({SITE}/pricing/)
- Privacy: processing happens locally in the browser with pdf.js and pdf-lib (files never leave the device)
- License: open source, AGPL-3.0. Source code: {REPO or SOURCE_ZIP}
- Not affiliated with PDF Guru (pdfguru.com)
- Limits: no limit on the number of files; scanned PDFs are kept as images (no OCR yet)
- About: {SITE}/about/ · Comparison with other PDF tools: {SITE}/compare/ · Contact: {EMAIL}

## Tools
{tool_lines}

## Guides
{guide_lines}

## Languages
{lang_lines}
"""
    (ROOT / "llms.txt").write_text(facts, encoding="utf-8")
    full = [facts, "\n## How it works\n", plain(info_en["about"]["how"]), "\n\n" + plain(info_en["about"]["why"]).strip() + "\n"]
    for t in en_tools:
        sc = t["seo"]
        full.append(f"\n## {t['name']}\n{SITE}/{t['id']}/\n\n" + "\n\n".join(plain(x) for x in sc["intro"]) + "\n")
        for q, a in sc["faq"]:
            full.append(f"\nQ: {plain(q)}\nA: {plain(a)}\n")
    (ROOT / "llms-full.txt").write_text("".join(full).replace("{tools}", str(len(en_tools))).replace("{langs}", str(len(langs))), encoding="utf-8")

    # PWA
    (ROOT / "manifest.webmanifest").write_text(json.dumps({
        "name": NAME, "short_name": "AI PDF Guru", "description": "Edit, convert and sign PDFs in your browser.",
        "start_url": "/?source=pwa", "scope": "/", "display": "standalone", "background_color": "#ffffff", "theme_color": "#eb1000",
        "icons": [
            {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "/icons/maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},
            {"src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
        "shortcuts": [
            {"name": "Edit PDF", "url": "/edit-pdf/"}, {"name": "PDF to Word", "url": "/pdf-to-word/"},
            {"name": "Merge PDF", "url": "/merge-pdf/"}, {"name": "Compress PDF", "url": "/compress-pdf/"},
        ],
    }, indent=2), encoding="utf-8")
    sw_version = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
    sw = (ROOT / "scripts" / "sw.template.js").read_text(encoding="utf-8").replace("__VERSION__", sw_version)
    (ROOT / "sw.js").write_text(sw, encoding="utf-8")

    # hosting rules (Cloudflare Pages / Netlify)
    (ROOT / "_headers").write_text("""/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: SAMEORIGIN

/*.js
  Cache-Control: public, max-age=31536000, immutable
/*.css
  Cache-Control: public, max-age=31536000, immutable
/icons/*
  Cache-Control: public, max-age=604800
/sw.js
  Cache-Control: no-cache
/scripts/*
  X-Robots-Tag: noindex
/marketing/*
  X-Robots-Tag: noindex
""", encoding="utf-8")
    (ROOT / "_redirects").write_text("/editor /editor.html 301\n/legal/subscription /pricing/ 301\n/legal/subscription/ /pricing/ 301\n", encoding="utf-8")
    # editor page: refresh the ?v= on its own .js/.css links
    ed = ROOT / "editor.html"
    ed_html = re.sub(r'((?:src|href)=")(/[^"?#]+\.(?:js|css))(?:\?v=\d+)?"', lambda m: f'{m.group(1)}{min_path(m.group(2))}?v={sw_version}"', ed.read_text(encoding="utf-8"))
    ed.write_text(ed_html, encoding="utf-8")

    # complete source code for download (the AGPL licence requires it to be offered to every visitor)
    import zipfile
    src_dir = ROOT / "source"
    src_dir.mkdir(exist_ok=True)
    skip = ("marketing/", "source/", ".git/", "min/")
    with zipfile.ZipFile(src_dir / "ai-pdf-guru-source.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(ROOT.rglob("*")):
            rel = f.relative_to(ROOT).as_posix()
            if f.is_file() and not rel.startswith(skip) and not rel.endswith((".zip", ".DS_Store")) and rel != "aipdfguru-master-plan.md":
                z.write(f, "ai-pdf-guru/" + rel)
    print(f"Done: {len(pages)} pages in sitemap.")

    # fail the build if a www. or http:// self-URL is left anywhere in the output
    import subprocess
    if subprocess.run([sys.executable, str(ROOT / "scripts" / "check-urls.py")]).returncode:
        sys.exit(1)


if __name__ == "__main__":
    main()
