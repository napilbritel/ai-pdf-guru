# AI PDF Guru

**41 free PDF, image and video tools that run entirely in your browser. Your files are never uploaded.**

[Website](https://aipdfguru.com) · [All tools](https://aipdfguru.com/#tools) · [Guides](https://aipdfguru.com/guides/) · 23 languages · AGPL-3.0

![AI PDF Guru home page](docs/screenshots/01-home.png)

## Why

Most free PDF websites upload your documents to their servers. AI PDF Guru does all the work on your own device, with pdf.js, pdf-lib, MuPDF (WebAssembly) and Tesseract (WebAssembly). You can check it yourself: open the browser's Network tab while you use a tool, and no file is sent.

- No account, no watermark, no file size limit set by a server
- Safe for contracts, payslips, ID documents and medical files
- Works on phones, and offline once loaded (PWA)

## Tools

| Group | Tools |
|---|---|
| Edit & sign | Edit PDF text in place, Sign, Annotate, Watermark, Page numbers |
| Organize | Merge, Split, Organize, Extract pages, Delete pages, Rotate, Crop |
| Optimize | Compress PDF, Compress image, Compress video, Compress Word/Excel/PowerPoint, Grayscale PDF |
| Convert from PDF | Word, Excel, PowerPoint, JPG, PNG, HTML, EPUB, Text, **OCR** (23 languages) |
| Convert to PDF | Word, Excel, PowerPoint, JPG, PNG, HTML, EPUB |
| Protect & redact | Password-protect (AES-256), Unlock, **Redact** (content really removed), Flatten |
| Image & video | Convert image (JPG/PNG/WebP), Resize image, Video to MP3/WAV, Video to GIF |

| Redact: text under the box is deleted from the file | OCR: make scanned PDFs searchable |
|---|---|
| ![Redact PDF](docs/screenshots/03-redact-pdf.png) | ![OCR PDF](docs/screenshots/04-ocr-pdf.png) |

## Self-hosting

The site is static: any web server works (Apache, Nginx, GitHub Pages, Netlify, Cloudflare Pages). Build the pages (see below), then upload the folder. `.htaccess` contains the Apache rules (HTTPS, no `www`, caching).

## Contributing

Bug reports are welcome, especially PDFs where text editing or conversion does not look right. Please attach a sample file only if it contains no private data.

## License

AGPL-3.0. Fonts: Plus Jakarta Sans (SIL Open Font License). Libraries keep their own licenses (pdf.js Apache-2.0, pdf-lib MIT, MuPDF AGPL, Tesseract.js Apache-2.0, gifenc MIT, lamejs LGPL).

---

# Developer notes

## Project layout

| File | Role |
|---|---|
| `template.html` | Page shell (header, footer, scripts). **Edit this, not the generated `index.html`.** |
| `tools.js` | Home page, tool pages, router (real URLs such as `/pdf-to-word/`) |
| `seo-content.js` | Page titles, meta descriptions, help text and FAQ for every tool |
| `convert.js` | Word / Excel / PowerPoint / HTML / EPUB conversions |
| `extra.js` | Protect, unlock, redact, flatten, grayscale, OCR, image and video tools (loaded only on those pages) |
| `legal.js` | Legal pages and company details (`COMPANY`) |
| `editor.html`, `app.js`, `styles.css` | The PDF editor |
| `site.css`, `logo.js`, `cookie-banner.js`, `handoff.js`, `pwa.js` | Shared styles and helpers |
| `guides.js` | How-to articles under `/guides/` (English) |
| `pages.js` | `/about/`, `/pricing/` (all languages), `/compare/` (en, fr, es, pt, de, ar) and the footer notice “not affiliated with PDF Guru”. Translations: `I18n.pages(...)` at the end of each `i18n/<code>.js` |
| `i18n.js`, `i18n/<code>.js` | Languages: list of languages and one translation file per language |
| `min/`, `fonts/` | Minified JS/CSS (made by the build) and the self-hosted font |
| `scripts/build.py` | Generates the static pages, sitemaps, `llms.txt`, robots.txt, icons, manifest and service worker. Put the official social profile URLs in `SOCIAL` and the GitHub URL in `REPO`. |
| `scripts/check-urls.py` | Fails the build if a `www.` or `http://` self-URL is left |
| `scripts/indexnow.py` | Tells Bing (IndexNow) which pages changed; run it after each upload |
| `scripts/lastmod.json` | Date each page last changed (used for the sitemap `lastmod`); keep it between builds |

## Build

The build renders every page in a headless browser so search engines get complete HTML.

```bash
pip install playwright
python -m playwright install chromium
python3 scripts/build.py
```

It writes `index.html`, one folder per tool (`pdf-to-word/index.html` …), `about/`, `pricing/`, `compare/`, `legal/*/index.html`, `404.html`, `sitemap.xml` (an index) + `sitemaps/<lang>.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, the IndexNow key file, `manifest.webmanifest`, `sw.js`, `favicon.svg`, `icons/`, `og-image.png`, `_headers` and `_redirects`.

**Run the build again after every change** to `tools.js`, `seo-content.js`, `legal.js` or `template.html`.

### Speed

- The build minifies our JavaScript and CSS into `min/` with esbuild (through `npx`, so Node.js is needed; without it the readable files are used) and puts `site.css` inline in every page.
- Every `.js`/`.css` link gets `?v=<build>`, so the long cache in `.htaccess` / `_headers` is safe.
- pdf.js, pdf-lib and JSZip load only when a file is chosen; `convert.js` only on conversion tools.
- The font (Plus Jakarta Sans, SIL Open Font License) is self-hosted in `fonts/`. Arabic pages use Tahoma/Arial instead, because the font has no Arabic letters.
- Pages arrive already rendered; `paintApp()` in `tools.js` reuses that HTML instead of drawing it again.

## Languages

The site is available in 23 languages. English is at the root (`/pdf-to-word/`); every other language has its own prefix (`/fr/pdf-to-word/`, `/ar/pdf-to-word/` …). Each page lists all its translations with `hreflang` tags, and the sitemap includes them too, so Google shows each visitor the page in their language. The footer has a language menu.

Translated: home page, tool pages (titles, descriptions, help text, FAQ), menus, footer and cookie notice. The legal pages, the guides and the editor are in English for now.

- Translations are in `i18n/<code>.js`, keyed by the English text.
- Longer help sections (when to use, limits, comparison, tips, extra FAQ): English in `seo-content.js` (`MORE`), other languages at the end of each `i18n/<code>.js` (`I18n.extend`).
- Check them after any change: `node scripts/check-i18n.js` (missing texts, title and description length).
- To add a language: copy `i18n/fr.js` to `i18n/<code>.js`, translate it, add the language to `LANGS` and `READY` in `i18n.js`, run the check, then the build.
- After changing English text in `tools.js` or `seo-content.js`, update `scripts/i18n-keys.json` and the translations, or the check will report the missing keys.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy (Hostinger or any Apache / LiteSpeed host)

`.htaccess` gives the same behaviour as `_headers` / `_redirects`: HTTPS, `www` → `aipdfguru.com`, 404 page, cache and security headers, `/editor` shortcut, and `scripts/` and `marketing/` blocked.

1. Make the upload ZIP (without build tools and notes):
   `zip -qr ../aipdfguru-hostinger.zip . -x 'scripts/*' 'marketing/*' '*.DS_Store' '_headers' '_redirects' '*.zip' 'aipdfguru-master-plan.md'`
2. hPanel → Websites → Manage → File Manager → `public_html`: delete the default `index.php` / `default.php`, upload the ZIP, then **Extract** it there (so `index.html` is directly inside `public_html`) and delete the ZIP.
3. hPanel → Security → SSL: install the free certificate for `aipdfguru.com` and `www`.
4. After the upload: `python3 scripts/indexnow.py` (first time: `--all`) to tell Bing about the changed pages.

### Check the redirects after each deploy

The only canonical address is `https://aipdfguru.com` (no `www`, always HTTPS, folder URLs without `index.html`). Each variant must answer with **one** `301` straight to it:

```bash
curl -sI https://www.aipdfguru.com/fr/merge-pdf/ | grep -iE '^(HTTP|location)'   # 301 → https://aipdfguru.com/fr/merge-pdf/
curl -sI http://aipdfguru.com/ | grep -iE '^(HTTP|location)'                     # 301 → https://aipdfguru.com/
curl -sI http://www.aipdfguru.com/ | grep -iE '^(HTTP|location)'                 # 301 → https://aipdfguru.com/
curl -sI https://aipdfguru.com/fr/index.html | grep -iE '^(HTTP|location)'       # 301 → https://aipdfguru.com/fr/
curl -sI https://aipdfguru.com/fr/merge-pdf/ | grep -iE '^HTTP'                  # 200
```

`python3 scripts/check-urls.py` (run automatically at the end of the build) fails if a `www.` or `http://` self-URL is left in the pages, sitemap, robots.txt or manifest.

## Deploy (Cloudflare Pages, free)

1. Push this folder to a GitHub repository.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, pick the repository.
3. Build command: leave empty. Output directory: `/`.
4. Add the custom domain `aipdfguru.com` (and `www`) in the project's **Custom domains** tab.

`_headers` and `_redirects` are read automatically by Cloudflare Pages and Netlify.

After the site is live:

1. Add the site in [Google Search Console](https://search.google.com/search-console) and submit `https://aipdfguru.com/sitemap.xml`.
2. Do the same in [Bing Webmaster Tools](https://www.bing.com/webmasters).

## Licence

AGPL-3.0 (see `LICENSE`). The editor uses [MuPDF](https://mupdf.com), which is AGPL-licensed, so the complete source code of the version running on the website must stay publicly available. Put the repository URL in `COMPANY.sourceUrl` in `legal.js`.

Third-party libraries loaded from CDNs: pdf.js (Apache-2.0), pdf-lib (MIT), JSZip (MIT/GPLv3), MuPDF (AGPL-3.0), SheetJS Community Edition (Apache-2.0), mammoth (BSD-2-Clause), html2canvas (MIT), PptxGenJS (MIT).
