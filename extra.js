/* AI PDF Guru — security, image, video and OCR tools (all in the browser). Registered into tools.js via window.WraqaExtra. */
window.WraqaExtra = (() => {
  'use strict';

  // ------------------------------------------------------------------ lazy libraries
  const URLS = {
    mupdf: 'https://cdn.jsdelivr.net/npm/mupdf@1.28.1/dist/mupdf.js',
    gifenc: 'https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js',
    lame: 'https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js',
    tesseract: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
  };
  const NET = 'Could not load a required component. Check your connection and try again.';
  const mods = {};
  const esm = (k) => (mods[k] ||= import(URLS[k]).catch((e) => { delete mods[k]; console.error(e); throw new Error(NET); }));
  const script = (k) => (mods[k] ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = URLS[k]; s.async = true; s.onload = res;
    s.onerror = () => { delete mods[k]; s.remove(); rej(new Error(NET)); };
    document.head.appendChild(s);
  }));

  // ------------------------------------------------------------------ helpers
  const $ = (ctx, sel) => ctx.side.querySelector(sel);
  const val = (ctx, sel) => $(ctx, sel).value;
  const bytesOf = async (f) => new Uint8Array(await f.arrayBuffer());
  const pdfBlob = (b) => new Blob([b], { type: 'application/pdf' });
  const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const radio = (name, opts) => opts.map(([v, title, sub], i) =>
    `<label class="choice"><input type="radio" name="${name}" value="${v}" ${i === 0 ? 'checked' : ''}><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span></label>`).join('');
  const checked = (ctx, name) => $(ctx, `input[name=${name}]:checked`).value;
  const privacy = '<p class="hint">🔒 Processed on your device — the file is never uploaded.</p>';

  function fileRow(ctx, icon, extra = '') {
    const f = ctx.files[0];
    ctx.main.innerHTML = `<div class="file-row"><span style="font-size:28px">${icon}</span><div class="meta"><b>${ctx.h.esc(f.name)}</b><small>${ctx.h.fmtSize(f.size)}</small></div>
      <button class="icon-btn" data-act="change" title="Choose another file">↺</button></div>${extra}`;
    ctx.main.querySelector('[data-act=change]').onclick = () => ctx.restart();
  }

  async function openMupdf(file, password) {
    const mupdf = await esm('mupdf');
    let doc;
    try { doc = mupdf.Document.openDocument(await bytesOf(file), 'application/pdf'); } catch { throw new Error('This file could not be opened. Is it a valid PDF?'); }
    if (doc.needsPassword()) {
      if (!password) throw new Error('This PDF is protected with a password. Use Unlock PDF first.');
      if (!doc.authenticatePassword(password)) throw new Error('Wrong password. Check it and try again.');
    }
    return { mupdf, doc: doc.asPDF ? doc.asPDF() : doc };
  }
  const save = (doc, opts) => { const out = doc.saveToBuffer(opts).asUint8Array().slice(); doc.destroy?.(); return out; };

  // ------------------------------------------------------------------ Protect PDF
  const protect = {
    side: () => `
      <div class="field"><label>Password</label><input type="password" id="pw1" autocomplete="new-password" placeholder="At least 4 characters"></div>
      <div class="field"><label>Repeat the password</label><input type="password" id="pw2" autocomplete="new-password"></div>
      <label class="choice"><input type="checkbox" id="pwShow"><span><b>Show password</b></span></label>
      <p class="hint">The PDF is encrypted with AES-256. Without the password nobody can open it — and we cannot recover it for you, so keep it somewhere safe.</p>${privacy}`,
    bind(ctx) { $(ctx, '#pwShow').onchange = (e) => ['#pw1', '#pw2'].forEach((s) => ($(ctx, s).type = e.target.checked ? 'text' : 'password')); },
    view: (ctx) => fileRow(ctx, '📄'),
    async run(ctx) {
      const a = val(ctx, '#pw1'), b = val(ctx, '#pw2');
      if (a.length < 4) throw new Error('Choose a password of at least 4 characters.');
      if (a !== b) throw new Error('The two passwords are not the same.');
      if (/[,]/.test(a)) throw new Error('Please use a password without commas.');
      const { doc } = await openMupdf(ctx.files[0]);
      const out = save(doc, `encrypt=aes-256,user-password=${a},owner-password=${a},permissions=-1,compress`);
      return { blob: pdfBlob(out), name: `${ctx.h.stem(ctx.files[0].name)}-protected.pdf`, note: 'The file now asks for your password when it is opened.' };
    },
  };

  // ------------------------------------------------------------------ Unlock PDF
  const unlock = {
    side: () => `
      <div class="field"><label>Current password</label><input type="password" id="pw" autocomplete="current-password" placeholder="Leave empty if the PDF opens without one"></div>
      <p class="hint">Removes the password and the restrictions on printing, copying and editing. You need to know the password: it cannot be guessed or cracked.</p>${privacy}`,
    view: (ctx) => fileRow(ctx, '🔐'),
    async run(ctx) {
      const { doc } = await openMupdf(ctx.files[0], val(ctx, '#pw'));
      const out = save(doc, 'encrypt=none,compress');
      return { blob: pdfBlob(out), name: `${ctx.h.stem(ctx.files[0].name)}-unlocked.pdf`, note: 'The new copy opens without a password.' };
    },
  };

  // ------------------------------------------------------------------ Flatten PDF
  const flatten = {
    side: () => `
      <label class="choice"><input type="checkbox" id="flForms" checked><span><b>Form fields</b><small>Filled-in values become part of the page</small></span></label>
      <label class="choice"><input type="checkbox" id="flAnnots" checked><span><b>Comments and drawings</b><small>Highlights, notes, stamps and signatures</small></span></label>
      <p class="hint">After flattening, nobody can change the answers of the form or move the annotations. The pages look exactly the same.</p>${privacy}`,
    view: (ctx) => ctx.h.previewView(ctx),
    async run(ctx) {
      const forms = $(ctx, '#flForms').checked, annots = $(ctx, '#flAnnots').checked;
      if (!forms && !annots) throw new Error('Choose at least one thing to flatten.');
      const { doc } = await openMupdf(ctx.files[0]);
      doc.bake(annots, forms);
      return { blob: pdfBlob(save(doc, 'garbage=compact,compress')), name: `${ctx.h.stem(ctx.files[0].name)}-flattened.pdf` };
    },
  };

  // ------------------------------------------------------------------ Grayscale PDF
  const grayscale = {
    side: () => `<div class="field"><span class="label">Quality</span>${radio('gq', [
      ['150', 'Recommended', '150 dpi · good for screen and normal printing'], ['220', 'High', '220 dpi · small text stays sharp'], ['100', 'Compact', '100 dpi · smallest file']])}</div>
      <p class="hint">Pages are converted to black and white images, so the text is no longer selectable. Use it before printing or sending to a black and white printer.</p>${privacy}`,
    view: (ctx) => ctx.h.previewView(ctx),
    async run(ctx, progress) {
      const dpi = +checked(ctx, 'gq');
      const js = await ctx.h.loadJs(ctx.files[0]), out = await PDFLib.PDFDocument.create();
      for (let i = 1; i <= js.numPages; i++) {
        const page = await js.getPage(i), v = page.getViewport({ scale: 1, rotation: page.rotate });
        const c = await ctx.h.renderPageToCanvas(js, i, dpi / 72), g = c.getContext('2d');
        const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
        for (let p = 0; p < d.length; p += 4) { const y = (d[p] * 299 + d[p + 1] * 587 + d[p + 2] * 114) / 1000; d[p] = d[p + 1] = d[p + 2] = y; }
        g.putImageData(im, 0, 0);
        const jpg = await out.embedJpg(await (await ctx.h.canvasBlob(c, 'image/jpeg', 0.8)).arrayBuffer());
        out.addPage([v.width, v.height]).drawImage(jpg, { x: 0, y: 0, width: v.width, height: v.height });
        c.width = c.height = 0;
        progress(i / js.numPages);
      }
      return { blob: pdfBlob(await out.save()), name: `${ctx.h.stem(ctx.files[0].name)}-grayscale.pdf` };
    },
  };

  // ------------------------------------------------------------------ Redact PDF
  const redact = {
    side: () => `
      <div class="field"><label>Find and redact text</label><input type="text" id="rdFind" placeholder="Name, e-mail, account number…"></div>
      <button class="btn btn-ghost" id="rdMark" type="button" style="width:100%">Mark every match</button>
      <p class="hint" id="rdCount">Draw boxes on the page with your mouse or finger, or search for words.</p>
      <button class="btn btn-ghost" id="rdClear" type="button" style="width:100%">Clear all boxes</button>
      <p class="hint">Text, pictures and drawings under the black boxes are permanently removed from the file — not just hidden.</p>${privacy}`,
    async view(ctx) {
      const { mupdf, doc } = await openMupdf(ctx.files[0]);
      const n = doc.countPages(), S = { page: 0, boxes: Array.from({ length: n }, () => []), scale: 1.5 };
      ctx.rd = { mupdf, S, file: ctx.files[0] };
      ctx.main.innerHTML = `
        <div class="grid-tools"><button class="btn btn-ghost" data-n="-1">‹</button><span class="rd-pg" style="align-self:center;font-weight:600"></span><button class="btn btn-ghost" data-n="1">›</button>
          <button class="btn btn-ghost" data-n="undo">Undo box</button></div>
        <div class="rd-wrap" style="position:relative;touch-action:none;user-select:none;max-width:100%;margin:0 auto;box-shadow:0 2px 12px rgba(0,0,0,.12)"><img alt="" draggable="false" style="display:block;width:100%;height:auto;pointer-events:none"></div>`;
      const wrap = ctx.main.querySelector('.rd-wrap'), img = wrap.querySelector('img');
      const count = () => {
        const t = S.boxes.reduce((a, b) => a + b.length, 0);
        ctx.side.querySelector('#rdCount').textContent = t ? `${t} area${t > 1 ? 's' : ''} marked on ${S.boxes.filter((b) => b.length).length} page(s).` : 'Draw boxes on the page with your mouse or finger, or search for words.';
        ctx.update?.();
      };
      const drawBoxes = () => {
        wrap.querySelectorAll('.rd-box').forEach((e) => e.remove());
        const [x0, y0, x1, y1] = S.bounds, W = x1 - x0, H = y1 - y0;
        for (const r of S.boxes[S.page]) {
          const el = document.createElement('div'); el.className = 'rd-box';
          el.style.cssText = `position:absolute;background:rgba(0,0,0,.82);outline:2px solid #eb1000;left:${((r[0] - x0) / W) * 100}%;top:${((r[1] - y0) / H) * 100}%;width:${((r[2] - r[0]) / W) * 100}%;height:${((r[3] - r[1]) / H) * 100}%`;
          wrap.appendChild(el);
        }
        count();
      };
      const show = () => {
        const page = doc.loadPage(S.page);
        S.bounds = page.getBounds();
        const pix = page.toPixmap([S.scale, 0, 0, S.scale, 0, 0], mupdf.ColorSpace.DeviceRGB, false, true);
        const png = pix.asPNG(); pix.destroy?.();
        if (img.src) URL.revokeObjectURL(img.src);
        img.src = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
        ctx.main.querySelector('.rd-pg').textContent = `Page ${S.page + 1} / ${n}`;
        drawBoxes();
      };
      ctx.main.querySelector('.grid-tools').onclick = (e) => {
        const d = e.target.dataset.n; if (!d) return;
        if (d === 'undo') { S.boxes[S.page].pop(); drawBoxes(); return; }
        const p = Math.min(n - 1, Math.max(0, S.page + +d)); if (p !== S.page) { S.page = p; show(); }
      };
      // drawing boxes
      let start = null, ghost = null;
      const pos = (e) => { const b = wrap.getBoundingClientRect(), [x0, y0, x1, y1] = S.bounds; return [x0 + ((e.clientX - b.left) / b.width) * (x1 - x0), y0 + ((e.clientY - b.top) / b.height) * (y1 - y0)]; };
      wrap.onpointerdown = (e) => { start = pos(e); wrap.setPointerCapture(e.pointerId); ghost = document.createElement('div'); ghost.className = 'rd-box'; ghost.style.cssText = 'position:absolute;border:2px dashed #eb1000;background:rgba(235,16,0,.15)'; wrap.appendChild(ghost); };
      wrap.onpointermove = (e) => {
        if (!start) return;
        const p = pos(e), [x0, y0, x1, y1] = S.bounds, W = x1 - x0, H = y1 - y0;
        Object.assign(ghost.style, { left: ((Math.min(start[0], p[0]) - x0) / W) * 100 + '%', top: ((Math.min(start[1], p[1]) - y0) / H) * 100 + '%', width: (Math.abs(p[0] - start[0]) / W) * 100 + '%', height: (Math.abs(p[1] - start[1]) / H) * 100 + '%' });
      };
      wrap.onpointerup = (e) => {
        if (!start) return;
        const p = pos(e), r = [Math.min(start[0], p[0]), Math.min(start[1], p[1]), Math.max(start[0], p[0]), Math.max(start[1], p[1])];
        start = null; ghost?.remove();
        if (r[2] - r[0] > 2 && r[3] - r[1] > 2) S.boxes[S.page].push(r);
        drawBoxes();
      };
      $(ctx, '#rdMark').onclick = () => {
        const q = val(ctx, '#rdFind').trim(); if (!q) return ctx.h.toast('Type the text to find first.');
        let hits = 0;
        for (let i = 0; i < n; i++) {
          const page = doc.loadPage(i);
          for (const hit of page.search(q) || []) {
            for (const qd of hit) {
              const xs = [qd[0], qd[2], qd[4], qd[6]], ys = [qd[1], qd[3], qd[5], qd[7]];
              S.boxes[i].push([Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1]); hits++;
            }
          }
        }
        ctx.h.toast(hits ? `${hits} match${hits > 1 ? 'es' : ''} marked.` : 'No match found. Scanned pages contain no text: draw boxes instead.');
        drawBoxes();
      };
      $(ctx, '#rdClear').onclick = () => { S.boxes.forEach((b) => (b.length = 0)); drawBoxes(); };
      ctx.rd.doc = doc;
      show();
    },
    label: (ctx) => { const t = ctx.rd ? ctx.rd.S.boxes.reduce((a, b) => a + b.length, 0) : 0; return t ? `Redact ${t} area${t > 1 ? 's' : ''}` : 'Redact PDF'; },
    async run(ctx, progress) {
      const { S, mupdf } = ctx.rd;
      if (!S.boxes.some((b) => b.length)) throw new Error('Mark at least one area to redact.');
      const { doc } = await openMupdf(ctx.rd.file); // fresh copy, so the preview document stays usable
      for (let i = 0; i < S.boxes.length; i++) {
        if (!S.boxes[i].length) continue;
        const page = doc.loadPage(i);
        for (const r of S.boxes[i]) { const a = page.createAnnotation('Redact'); a.setRect(r); }
        page.applyRedactions(true, mupdf.PDFPage.REDACT_IMAGE_PIXELS, mupdf.PDFPage.REDACT_LINE_ART_REMOVE_IF_COVERED, mupdf.PDFPage.REDACT_TEXT_REMOVE);
        progress((i + 1) / S.boxes.length);
      }
      return { blob: pdfBlob(save(doc, 'garbage=compact,compress')), name: `${ctx.h.stem(ctx.rd.file.name)}-redacted.pdf`, note: 'Check the result before sharing it.' };
    },
  };

  // ------------------------------------------------------------------ OCR PDF
  const OCR_LANGS = [['eng', 'English'], ['fra', 'Français'], ['spa', 'Español'], ['por', 'Português'], ['deu', 'Deutsch'], ['ita', 'Italiano'], ['nld', 'Nederlands'],
    ['pol', 'Polski'], ['tur', 'Türkçe'], ['rus', 'Русский'], ['ukr', 'Українська'], ['ara', 'العربية'], ['ind', 'Bahasa Indonesia'], ['msa', 'Bahasa Melayu'],
    ['vie', 'Tiếng Việt'], ['tha', 'ไทย'], ['jpn', '日本語'], ['kor', '한국어'], ['chi_sim', '简体中文'], ['hin', 'हिन्दी'], ['swe', 'Svenska'], ['ron', 'Română'], ['ces', 'Čeština']];
  const SITE_TO_OCR = { en: 'eng', fr: 'fra', es: 'spa', pt: 'por', de: 'deu', it: 'ita', nl: 'nld', pl: 'pol', tr: 'tur', ru: 'rus', uk: 'ukr', ar: 'ara', id: 'ind',
    ms: 'msa', vi: 'vie', th: 'tha', ja: 'jpn', ko: 'kor', zh: 'chi_sim', hi: 'hin', sv: 'swe', ro: 'ron', cs: 'ces' };
  const ocr = {
    side: () => {
      const def = SITE_TO_OCR[window.I18n?.lang] || 'eng';
      return `<div class="field"><label>Language of the document</label><select id="ocrLang">${OCR_LANGS.map(([c, n]) => `<option value="${c}" ${c === def ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <label class="choice"><input type="checkbox" id="ocrEng" ${def === 'eng' ? '' : 'checked'}><span><b>Also recognise English</b><small>For documents that mix two languages</small></span></label>
      <div class="field"><span class="label">Result</span>${radio('ocrOut', [['pdf', 'Searchable PDF', 'Same pages, with text you can select, search and copy'], ['txt', 'Text file (.txt)', 'Only the recognised text']])}</div>
      <label class="choice"><input type="checkbox" id="ocrSkip" checked><span><b>Skip pages that already have text</b></span></label>
      <p class="hint">The first run downloads the recognition engine and the language (about 5–15 MB). Each page takes a few seconds.</p>${privacy}`;
    },
    view: (ctx) => ctx.h.previewView(ctx),
    async run(ctx, progress) {
      const lang = val(ctx, '#ocrLang') + ($(ctx, '#ocrEng').checked && val(ctx, '#ocrLang') !== 'eng' ? '+eng' : '');
      const out = checked(ctx, 'ocrOut'), skip = $(ctx, '#ocrSkip').checked;
      progress(0.02);
      await script('tesseract');
      let worker;
      try { worker = await Tesseract.createWorker(lang, 1, { logger: (m) => { if (m.status && m.progress != null && /load|initializ/.test(m.status)) progress(0.02 + m.progress * 0.08); } }); }
      catch (e) { console.error(e); throw new Error(NET); }
      const file = ctx.files[0], js = await ctx.h.loadJs(file);
      const texts = [];
      let lib, done = 0, ocred = 0;
      if (out === 'pdf') lib = await PDFLib.PDFDocument.load(await bytesOf(file), { ignoreEncryption: true });
      try {
        for (let i = 1; i <= js.numPages; i++) {
          const page = await js.getPage(i);
          const tc = await page.getTextContent();
          const existing = tc.items.map((t) => t.str).join(' ').trim();
          if (skip && existing.replace(/\s/g, '').length > 20) { texts.push(existing); }
          else {
            const v = page.getViewport({ scale: 1, rotation: page.rotate });
            const scale = Math.min(300 / 72, 3500 / Math.max(v.width, v.height));
            const c = await ctx.h.renderPageToCanvas(js, i, scale);
            const { data } = await worker.recognize(c, { pdfTitle: 'OCR', pdfTextOnly: true }, { text: true, pdf: out === 'pdf' });
            texts.push(data.text || '');
            c.width = c.height = 0;
            if (out === 'pdf' && data.pdf) {
              const layer = await PDFLib.PDFDocument.load(new Uint8Array(data.pdf));
              const [emb] = await lib.embedPdf(layer, [0]);
              const p = lib.getPage(i - 1);
              const { x: ox, y: oy, width: w, height: h } = p.getMediaBox();
              const r = ((p.getRotation().angle % 360) + 360) % 360;
              const vw = r % 180 ? h : w, vh = r % 180 ? w : h;
              const [x, y] = { 0: [0, 0], 90: [w, 0], 180: [w, h], 270: [0, h] }[r];
              p.drawPage(emb, { x: x + ox, y: y + oy, width: vw, height: vh, rotate: PDFLib.degrees(r) });
            }
            ocred++;
          }
          done++; progress(0.1 + (done / js.numPages) * 0.88);
        }
      } finally { await worker.terminate(); }
      const stem = ctx.h.stem(file.name);
      const note = ocred ? `${ocred} page${ocred > 1 ? 's' : ''} recognised.` : 'All pages already contained text, so nothing had to be recognised.';
      if (out === 'txt') return { blob: new Blob([texts.map((t, i) => `--- Page ${i + 1} ---\n${t.trim()}\n`).join('\n')], { type: 'text/plain;charset=utf-8' }), name: `${stem}.txt`, note };
      return { blob: pdfBlob(await lib.save()), name: `${stem}-ocr.pdf`, note };
    },
  };

  // ------------------------------------------------------------------ images: convert + resize
  const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  async function eachImage(ctx, progress, draw) {
    const items = [], used = new Set();
    for (let i = 0; i < ctx.files.length; i++) {
      const f = ctx.files[i], url = URL.createObjectURL(f);
      let img;
      try { img = await loadImage(url); }
      catch { throw new Error(/hei[cf]/i.test(f.type + f.name) ? `${f.name}: this browser cannot open HEIC photos. Open this page in Safari, or set your iPhone camera to “Most Compatible”.` : `Could not open ${f.name}.`); }
      finally { URL.revokeObjectURL(url); }
      const { blob, name } = await draw(f, img);
      let n = name; while (used.has(n)) n = n.replace(/(\.[^.]+)$/, '-1$1');
      used.add(n); items.push({ name: n, blob });
      progress((i + 1) / ctx.files.length);
    }
    if (items.length === 1) return items[0];
    return { blob: await ctx.h.zipBlobs(items), name: 'images.zip', note: `${items.length} images in a ZIP archive` };
  }
  async function encode(ctx, img, w, h, type, q) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, w, h);
    let blob = await ctx.h.canvasBlob(c, type, q);
    if (!blob || blob.type !== type) { blob = await ctx.h.canvasBlob(c, 'image/png'); type = 'image/png'; }
    c.width = c.height = 0;
    return { blob, ext: EXT[type] };
  }
  const convertImage = {
    side: () => `<div class="field"><span class="label">Convert to</span>${radio('cfmt', [
      ['image/jpeg', 'JPG', 'Opens everywhere · best for photos'], ['image/png', 'PNG', 'Lossless · keeps transparency'], ['image/webp', 'WebP', 'Smallest · for websites']])}</div>
      <div class="field"><label>Quality (JPG and WebP)</label><select id="cq"><option value="0.95">Maximum</option><option value="0.88" selected>High</option><option value="0.75">Medium</option></select></div>
      <p class="hint">Accepts JPG, PNG, WebP, GIF, BMP, AVIF and SVG. HEIC photos from iPhones open in Safari. Transparent areas become white in JPG.</p>${privacy}`,
    view: (ctx) => ctx.h.fileListView(ctx),
    run: (ctx, progress) => {
      const type = checked(ctx, 'cfmt'), q = +val(ctx, '#cq');
      return eachImage(ctx, progress, async (f, img) => {
        const w = img.naturalWidth || 1024, h = img.naturalHeight || 1024;
        const { blob, ext } = await encode(ctx, img, w, h, type, q);
        return { blob, name: `${ctx.h.stem(f.name)}.${ext}` };
      });
    },
  };
  const resizeImage = {
    side: () => `
      <div class="field"><label>Resize by</label><select id="rsMode"><option value="pct">Percentage</option><option value="w" selected>Width in pixels</option><option value="box">Exact width and height</option></select></div>
      <div class="field rs-pct" hidden><label>Size</label><select id="rsPct"><option value="75">75 %</option><option value="50" selected>50 %</option><option value="33">33 %</option><option value="25">25 %</option></select></div>
      <div class="field rs-w"><label>Width (px)</label><input type="number" id="rsW" value="1200" min="1" max="20000"></div>
      <div class="field rs-box" hidden><label>Width × height (px)</label><div class="row"><input type="number" id="rsBW" value="1080" min="1" max="20000"><input type="number" id="rsBH" value="1080" min="1" max="20000"></div>
        <label class="choice"><input type="radio" name="rsFit" value="cover" checked><span><b>Fill and crop</b><small>Exactly this size, edges cut if needed</small></span></label>
        <label class="choice"><input type="radio" name="rsFit" value="contain"><span><b>Fit inside</b><small>Whole picture, may be smaller on one side</small></span></label>
        <label class="choice"><input type="radio" name="rsFit" value="stretch"><span><b>Stretch</b><small>Exactly this size, may look squashed</small></span></label></div>
      <p class="hint">Proportions are kept, except with “Stretch”. The format stays the same (JPG, PNG or WebP).</p>${privacy}`,
    bind(ctx) {
      const sync = () => { const m = val(ctx, '#rsMode'); ['pct', 'w', 'box'].forEach((k) => ($(ctx, '.rs-' + k).hidden = k !== m)); };
      $(ctx, '#rsMode').onchange = sync; sync();
    },
    view: (ctx) => ctx.h.fileListView(ctx),
    run: (ctx, progress) => {
      const mode = val(ctx, '#rsMode'), p = +val(ctx, '#rsPct') / 100, W = +val(ctx, '#rsW'), BW = +val(ctx, '#rsBW'), BH = +val(ctx, '#rsBH'), fit = checked(ctx, 'rsFit');
      if ((mode === 'w' && !(W > 0)) || (mode === 'box' && !(BW > 0 && BH > 0))) throw new Error('Enter a size in pixels.');
      return eachImage(ctx, progress, async (f, img) => {
        const iw = img.naturalWidth || 1024, ih = img.naturalHeight || 1024;
        const type = EXT[f.type] ? f.type : 'image/png';
        let w, h, c = document.createElement('canvas'), g;
        if (mode === 'pct') { w = Math.max(1, Math.round(iw * p)); h = Math.max(1, Math.round(ih * p)); }
        else if (mode === 'w') { w = Math.round(W); h = Math.max(1, Math.round((ih * W) / iw)); }
        else if (fit === 'contain') { const k = Math.min(BW / iw, BH / ih); w = Math.max(1, Math.round(iw * k)); h = Math.max(1, Math.round(ih * k)); }
        else if (fit === 'cover') {
          c.width = BW; c.height = BH; g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
          if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, BW, BH); }
          const k = Math.max(BW / iw, BH / ih), dw = iw * k, dh = ih * k;
          g.drawImage(img, (BW - dw) / 2, (BH - dh) / 2, dw, dh);
          let blob = await ctx.h.canvasBlob(c, type, 0.92); if (!blob || blob.type !== type) blob = await ctx.h.canvasBlob(c, 'image/png');
          c.width = c.height = 0;
          return { blob, name: `${ctx.h.stem(f.name)}-${BW}x${BH}.${EXT[blob.type]}` };
        } else { w = BW; h = BH; }
        const { blob, ext } = await encode(ctx, img, w, h, type, 0.92);
        return { blob, name: `${ctx.h.stem(f.name)}-${w}x${h}.${ext}` };
      });
    },
  };

  // ------------------------------------------------------------------ video: to MP3 / to GIF
  const NO_AUDIO = 'No sound could be read from this file. The video may have no sound track, or your browser cannot read its audio. Try an MP4 file.';
  const videoToMp3 = {
    side: () => `<div class="field"><span class="label">Format</span>${radio('afmt', [['mp3', 'MP3', 'Plays everywhere · small file'], ['wav', 'WAV', 'Uncompressed · for editing']])}</div>
      <div class="field"><label>MP3 quality</label><select id="abr"><option value="128">128 kbit/s · voice, podcasts</option><option value="192" selected>192 kbit/s · music</option><option value="320">320 kbit/s · best</option></select></div>
      <p class="hint">Works with MP4, MOV, WebM and audio files your browser can play. Much faster than real time.</p>${privacy}`,
    view: (ctx) => ctx.h.videoView(ctx),
    async run(ctx, progress) {
      const f = ctx.files[0], fmt = checked(ctx, 'afmt'), kbps = +val(ctx, '#abr');
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      let buf;
      try { const data = await f.arrayBuffer(); buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(data, res, rej); if (p?.then) p.then(res, rej); }); }
      catch { ac.close?.(); throw new Error(NO_AUDIO); }
      ac.close?.();
      progress(0.15);
      const ch = Math.min(2, buf.numberOfChannels), rate = buf.sampleRate, L = buf.getChannelData(0), R = ch > 1 ? buf.getChannelData(1) : null;
      const toI16 = (src, a, b) => { const o = new Int16Array(b - a); for (let i = a; i < b; i++) { const s = Math.max(-1, Math.min(1, src[i])); o[i - a] = s < 0 ? s * 0x8000 : s * 0x7fff; } return o; };
      const stem = ctx.h.stem(f.name);
      if (fmt === 'wav') {
        const n = L.length, bytes = 44 + n * ch * 2, dv = new DataView(new ArrayBuffer(bytes));
        const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
        w(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
        dv.setUint32(24, rate, true); dv.setUint32(28, rate * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * ch * 2, true);
        let o = 44;
        for (let i = 0; i < n; i++) { for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, (c ? R : L)[i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; } if (!(i % 2000000)) progress(0.15 + (i / n) * 0.85); }
        return { blob: new Blob([dv.buffer], { type: 'audio/wav' }), name: `${stem}.wav` };
      }
      await script('lame');
      const enc = new lamejs.Mp3Encoder(ch, rate, kbps), parts = [], step = 1152 * 200;
      for (let i = 0; i < L.length; i += step) {
        const e = Math.min(L.length, i + step);
        const l = toI16(L, i, e), m = ch > 1 ? enc.encodeBuffer(l, toI16(R, i, e)) : enc.encodeBuffer(l);
        if (m.length) parts.push(new Uint8Array(m));
        progress(0.15 + (e / L.length) * 0.85);
        await new Promise((r) => setTimeout(r)); // keep the page responsive
      }
      const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
      return { blob: new Blob(parts, { type: 'audio/mpeg' }), name: `${stem}.mp3`, note: `${Math.round(buf.duration)} s · ${kbps} kbit/s` };
    },
  };

  const videoToGif = {
    side: () => `
      <div class="field"><label>Start at (seconds)</label><input type="number" id="gStart" value="0" min="0" step="0.5"></div>
      <div class="field"><label>Length (seconds)</label><select id="gLen"><option value="3">3 s</option><option value="5" selected>5 s</option><option value="8">8 s</option><option value="10">10 s</option><option value="15">15 s</option></select></div>
      <div class="field"><label>Width</label><select id="gW"><option value="320">320 px · smallest</option><option value="480" selected>480 px · recommended</option><option value="640">640 px · sharper</option></select></div>
      <div class="field"><label>Frames per second</label><select id="gFps"><option value="8">8 · smaller file</option><option value="12" selected>12 · smooth</option><option value="15">15 · smoother</option></select></div>
      <p class="hint">Tip: pause the video at the moment you want, then press “Use current time”. GIFs have no sound and get big quickly: keep them short.</p>
      <button class="btn btn-ghost" id="gNow" type="button" style="width:100%">Use current time</button>${privacy}`,
    bind(ctx) { $(ctx, '#gNow').onclick = () => { const v = ctx.main.querySelector('video'); if (v) $(ctx, '#gStart').value = Math.floor(v.currentTime * 2) / 2; }; },
    view: (ctx) => ctx.h.videoView(ctx),
    async run(ctx, progress) {
      const { GIFEncoder, quantize, applyPalette } = await esm('gifenc');
      const f = ctx.files[0], start = Math.max(0, +val(ctx, '#gStart') || 0), len = +val(ctx, '#gLen'), W = +val(ctx, '#gW'), fps = +val(ctx, '#gFps');
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(f);
      try {
        await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('Your browser cannot play this video format. Try MP4 or WebM.')); });
        if (start >= v.duration) throw new Error(`The video is only ${Math.floor(v.duration)} seconds long. Choose an earlier start.`);
        const end = Math.min(v.duration, start + len);
        const w = Math.min(W, v.videoWidth), h = Math.max(2, Math.round((v.videoHeight * w) / v.videoWidth));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true });
        const gif = GIFEncoder(), delay = Math.round(1000 / fps), frames = Math.max(1, Math.floor((end - start) * fps));
        const seek = (t) => new Promise((res) => { v.onseeked = res; v.currentTime = t; });
        for (let i = 0; i < frames; i++) {
          await seek(start + i / fps);
          g.drawImage(v, 0, 0, w, h);
          const { data } = g.getImageData(0, 0, w, h);
          const palette = quantize(data, 256), index = applyPalette(data, palette);
          gif.writeFrame(index, w, h, { palette, delay });
          progress((i + 1) / frames);
        }
        gif.finish();
        return { blob: new Blob([gif.bytes()], { type: 'image/gif' }), name: `${ctx.h.stem(f.name)}.gif`, note: `${frames} frames · ${w}×${h}` };
      } finally { URL.revokeObjectURL(v.src); }
    },
  };

  const impl = {
    'protect-pdf': protect, 'unlock-pdf': unlock, 'flatten-pdf': flatten, 'grayscale-pdf': grayscale, 'redact-pdf': redact, 'ocr-pdf': ocr,
    'convert-image': convertImage, 'resize-image': resizeImage, 'video-to-mp3': videoToMp3, 'video-to-gif': videoToGif,
  };
  return { impl };
})();
