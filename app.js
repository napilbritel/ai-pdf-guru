/* AI PDF Guru — Editor (pdf.js renders, pdf-lib writes; everything runs locally) */
(() => {
  'use strict';

  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const { PDFDocument, StandardFonts, rgb, degrees, LineCapStyle, PDFHexString } = PDFLib;

  // ------------------------------------------------------------------ constants
  const LINE_H = 1.2;
  const A4 = [595.28, 841.89];
  // font key -> CSS family, baseline offset (em, for line-height 1.2) and pdf-lib standard fonts
  const FONTS = {
    helv: { label: 'Helvetica / Arial', css: 'Arial, Helvetica, sans-serif', base: 0.947,
      std: ['Helvetica', 'HelveticaBold', 'HelveticaOblique', 'HelveticaBoldOblique'] },
    times: { label: 'Times', css: '"Times New Roman", Times, serif', base: 0.938,
      std: ['TimesRoman', 'TimesRomanBold', 'TimesRomanItalic', 'TimesRomanBoldItalic'] },
    courier: { label: 'Courier', css: '"Courier New", Courier, monospace', base: 0.866,
      std: ['Courier', 'CourierBold', 'CourierOblique', 'CourierBoldOblique'] },
  };
  const COLORS = ['#000000', '#4b5563', '#ffffff', '#e11d48', '#f97316', '#facc15', '#16a34a', '#2563eb', '#7c3aed'];
  const HL_COLORS = ['#ffd400', '#7ee081', '#6ec6ff', '#ff8fb1', '#ffb35c'];
  const ICON = {
    rotl: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/></svg>',
    rotr: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2M20 4v5h-5"/></svg>',
    dup: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 4z"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  };

  // ------------------------------------------------------------------ state
  const S = {
    sources: [],     // { name, bytes, doc }
    pages: [],       // { id, src, index, w, h, baseRot, rot, ann: [] }
    scale: 1, fitWidth: true,
    tool: 'select',
    sel: null,       // { pid, aid }
    editing: null,   // { pid, aid }
    cur: 0,
    checked: new Set(),
    defaults: {
      text: { font: 'helv', size: 14, color: '#000000', bold: false, italic: false, opacity: 1 },
      stroke: { color: '#e11d48', width: 2, opacity: 1 },
      highlight: { color: '#ffd400', opacity: 0.4 },
      note: { color: '#ffd400' },
    },
  };
  let nextId = 1;
  const uid = () => nextId++;
  const history = [];
  let histIdx = -1;

  // ------------------------------------------------------------------ dom
  const $ = (id) => document.getElementById(id);
  const docEl = $('doc'), pagesEl = $('pages'), thumbsEl = $('thumbs'), rpanel = $('rpanel');
  const pageEls = new Map(); // pid -> { el, canvas, overlay, tlayer, key }

  // ------------------------------------------------------------------ helpers
  const toast = (msg, ms = 2800) => { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms); };
  const busy = (on, text = 'Working…') => { $('busy').hidden = !on; $('busyText').textContent = text; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const readDataURL = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
  const hexRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const pdfColor = (hex) => rgb(...hexRgb(hex));
  const norm = (a) => ((a % 360) + 360) % 360;
  const totalRot = (p) => norm(p.baseRot + p.rot);
  const dispSize = (p) => (totalRot(p) % 180 === 0 ? [p.w, p.h] : [p.h, p.w]);
  const pageById = (pid) => S.pages.find((p) => p.id === pid);
  const annOf = (ref) => ref && pageById(ref.pid)?.ann.find((a) => a.id === ref.aid);
  const baseName = () => (S.sources[0]?.name || 'document').replace(/\.pdf$/i, '');
  const fontCss = (a) => `${a.italic ? 'italic ' : ''}${a.bold ? '700 ' : '400 '}${a.size}px ${FONTS[a.font || 'helv'].css}`;
  const mctx = document.createElement('canvas').getContext('2d');
  const measure = (a, text = a.text) => { mctx.font = fontCss(a); return Math.max(0, ...text.split('\n').map((l) => mctx.measureText(l).width)); };

  /** Map a point in the *unrotated* page (top-left origin) to display coords for rotation r (clockwise). */
  function rotPoint(r, W, H, x, y) {
    if (r === 90) return [H - y, x];
    if (r === 180) return [W - x, H - y];
    if (r === 270) return [y, W - x];
    return [x, y];
  }
  function rotRect(r, W, H, x, y, w, h) {
    const [ax, ay] = rotPoint(r, W, H, x, y), [bx, by] = rotPoint(r, W, H, x + w, y + h);
    return { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay) };
  }

  // ------------------------------------------------------------------ history
  function snapshot() {
    history.splice(histIdx + 1);
    history.push(JSON.stringify(S.pages));
    if (history.length > 80) history.shift();
    histIdx = history.length - 1;
    updateUndo();
  }
  function restore(i) {
    histIdx = i;
    S.pages = JSON.parse(history[i]);
    S.sel = S.editing = null;
    const ids = new Set(S.pages.map((p) => p.id));
    [...S.checked].forEach((id) => !ids.has(id) && S.checked.delete(id));
    rebuild();
    updateUndo();
  }
  const undo = () => { finishEditing(); if (histIdx > 0) restore(histIdx - 1); };
  const redo = () => { finishEditing(); if (histIdx < history.length - 1) restore(histIdx + 1); };
  function updateUndo() { $('btnUndo').disabled = histIdx <= 0; $('btnRedo').disabled = histIdx >= history.length - 1; }

  // ------------------------------------------------------------------ loading
  async function addFiles(files) {
    files = [...files];
    if (!files.length) return;
    busy(true, 'Opening…');
    const added = [];
    try {
      for (const f of files) {
        if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) added.push(...(await loadPdf(f)));
        else if (f.type.startsWith('image/')) added.push(await imageAsPage(f));
        else toast(`Skipped unsupported file: ${f.name}`);
      }
    } catch (err) { console.error(err); toast('Could not open file: ' + (err.message || err), 5000); }
    finally { busy(false); }
    if (!added.length) return;
    const at = S.pages.length ? S.cur + 1 : 0;
    S.pages.splice(at, 0, ...added);
    snapshot();
    rebuild(true);
    if (at) scrollToPage(at);
  }

  async function loadPdf(file) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const doc = await pdfjsLib.getDocument({ data: bytes.slice() }).promise;
    const src = S.sources.push({ name: file.name, bytes, doc }) - 1;
    const out = [];
    for (let i = 0; i < doc.numPages; i++) {
      const pg = await doc.getPage(i + 1);
      const [x0, y0, x1, y1] = pg.view;
      out.push({ id: uid(), src, index: i, w: x1 - x0, h: y1 - y0, baseRot: pg.rotate || 0, rot: 0, ann: [] });
    }
    return out;
  }

  async function normalizeImage(file) {
    let url = await readDataURL(file);
    const img = await loadImage(url);
    if (!/^data:image\/(png|jpe?g)/.test(url)) {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0); url = c.toDataURL('image/png');
    }
    return { url, w: img.naturalWidth, h: img.naturalHeight };
  }
  async function imageAsPage(file) {
    const { url, w, h } = await normalizeImage(file);
    const [pw, ph] = w > h ? [A4[1], A4[0]] : A4;
    const s = Math.min(pw / w, ph / h), W = w * s, H = h * s;
    return { id: uid(), src: -1, index: 0, w: W, h: H, baseRot: 0, rot: 0, ann: [{ id: uid(), type: 'image', x: 0, y: 0, w: W, h: H, src: url, opacity: 1 }] };
  }
  function blankPage() {
    const ref = S.pages[S.cur];
    const [w, h] = ref ? dispSize(ref) : A4;
    return { id: uid(), src: -1, index: 0, w, h, baseRot: 0, rot: 0, ann: [] };
  }

  // ------------------------------------------------------------------ page rendering (continuous scroll)
  const pdfPageCache = new Map();
  const getPdfPage = (src, index) => {
    const k = src + ':' + index;
    if (!pdfPageCache.has(k)) pdfPageCache.set(k, S.sources[src].doc.getPage(index + 1));
    return pdfPageCache.get(k);
  };

  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const pid = +e.target.dataset.pid;
      if (e.isIntersecting) { visible.add(pid); renderCanvas(pid); } else visible.delete(pid);
    }
  }, { root: pagesEl, rootMargin: '800px 0px' });

  function computeFit() {
    if (!S.fitWidth || !S.pages.length) return;
    // fit the typical (median) page width so one landscape page doesn't shrink everything
    const ws = S.pages.map((p) => dispSize(p)[0]).sort((a, b) => a - b);
    const w = ws[Math.floor(ws.length / 2)];
    S.scale = Math.max(0.25, Math.min(1.6, (pagesEl.clientWidth - 64) / w));
  }

  /** Full rebuild of page DOM (after structural changes). */
  function rebuild(resetFit = false) {
    const has = S.pages.length > 0;
    $('empty').hidden = has; $('navbar').hidden = !has;
    $('fileName').textContent = has ? (S.sources[0]?.name || 'Untitled.pdf') : 'No document';
    if (resetFit) S.fitWidth = true;
    computeFit();
    io.disconnect(); visible.clear(); pageEls.clear();
    pagesEl.innerHTML = '';
    S.pages.forEach((p) => {
      const el = document.createElement('div');
      el.className = 'page'; el.dataset.pid = p.id;
      el.innerHTML = '<canvas></canvas><div class="overlay"></div><div class="tlayer"></div>';
      pagesEl.appendChild(el);
      pageEls.set(p.id, { el, canvas: el.querySelector('canvas'), tlayer: el.querySelector('.tlayer'), overlay: el.querySelector('.overlay'), key: null });
      sizePage(p);
      renderOverlay(p.id);
      io.observe(el);
    });
    S.cur = Math.min(S.cur, Math.max(0, S.pages.length - 1));
    renderThumbs();
    updateNav();
    renderPanel();
  }
  function sizePage(p) {
    const pe = pageEls.get(p.id); if (!pe) return;
    const [dw, dh] = dispSize(p);
    pe.el.style.width = dw * S.scale + 'px';
    pe.el.style.height = dh * S.scale + 'px';
  }

  async function renderCanvas(pid) {
    const p = pageById(pid), pe = pageEls.get(pid);
    if (!p || !pe) return;
    const dpr = window.devicePixelRatio || 1;
    const key = `${S.scale}:${totalRot(p)}:${dpr}`;
    if (pe.key === key) return;
    pe.key = key;
    const [dw, dh] = dispSize(p);
    const c = pe.canvas;
    if (p.src < 0) { c.width = c.height = 1; renderTextLayer(pid); return; }
    const pg = await getPdfPage(p.src, p.index);
    if (pe.key !== key) return;
    const tmp = document.createElement('canvas');
    tmp.width = Math.round(dw * S.scale * dpr); tmp.height = Math.round(dh * S.scale * dpr);
    const ctx = tmp.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, tmp.width, tmp.height);
    try {
      pe.task?.cancel();
      pe.task = pg.render({ canvasContext: ctx, viewport: pg.getViewport({ scale: S.scale * dpr, rotation: totalRot(p) }) });
      await pe.task.promise;
    } catch (e) { if (e?.name !== 'RenderingCancelledException') console.error(e); return; }
    if (pe.key !== key) return;
    c.width = tmp.width; c.height = tmp.height;
    c.getContext('2d').drawImage(tmp, 0, 0);
    renderTextLayer(pid);
  }

  function setZoom(scale, keepFit = false) {
    const prevTop = pagesEl.scrollTop / Math.max(1, pagesEl.scrollHeight);
    S.fitWidth = keepFit;
    S.scale = Math.max(0.25, Math.min(4, scale));
    S.pages.forEach((p) => { sizePage(p); renderOverlay(p.id); const pe = pageEls.get(p.id); if (pe) pe.key = null; });
    pagesEl.scrollTop = prevTop * pagesEl.scrollHeight;
    visible.forEach(renderCanvas);
    updateNav();
  }

  // ------------------------------------------------------------------ edit existing text
  const runCache = new Map(); // "src:index" -> Promise<runs[]>
  function getRuns(p) {
    const key = p.src + ':' + p.index;
    if (!runCache.has(key)) runCache.set(key, extractRuns(p));
    return runCache.get(key);
  }
  /** Group pdf.js text items into editable lines, in unrotated page space (top-left origin, points). */
  async function extractRuns(p) {
    const pg = await getPdfPage(p.src, p.index);
    const vp = pg.getViewport({ scale: 1, rotation: 0 });
    const tc = await pg.getTextContent();
    // fonts are available after a render; make sure one happened
    try { await pg.render({ canvasContext: document.createElement('canvas').getContext('2d'), viewport: pg.getViewport({ scale: 0.05, rotation: 0 }) }).promise; } catch {}

    // 1) normalise pdf.js items, then cut each item at column gaps (2+ spaces / tabs)
    const pieces = [];
    for (const it of tc.items) {
      if (!it.str) { if (it.hasEOL) pieces.push({ eol: true }); continue; }
      const t = pdfjsLib.Util.transform(vp.transform, it.transform);
      const size = Math.hypot(t[2], t[3]);
      if (size < 2 || Math.abs(t[1]) > Math.abs(t[0]) * 0.02 || t[0] <= 0) { pieces.push({ eol: true }); continue; }
      let fontKey = 'helv', bold = false, italic = false, fname = '';
      const style = tc.styles[it.fontName] || {};
      try { const fo = pg.commonObjs.get(it.fontName); fname = fo?.name || ''; bold = !!fo?.bold; italic = !!fo?.italic; } catch {}
      const fam = (fname + ' ' + (style.fontFamily || '')).toLowerCase();
      if (/courier|mono/.test(fam)) fontKey = 'courier';
      else if (/times|serif|roman|georgia|garamond|cambria|book/.test(fam) && !/sans/.test(fam)) fontKey = 'times';
      if (/bold|black|heavy|semibold/.test(fam)) bold = true;
      if (/italic|oblique/.test(fam)) italic = true;
      const meta = { size, base: t[5], fontName: it.fontName, font: fontKey, bold, italic };
      const x0 = t[4], W = it.width * (vp.scale || 1);
      if (!it.str.trim()) { // whitespace-only item: a wide one is a column gap, a narrow one is just a word space
        if (W > size * 0.6) pieces.push({ eol: true });
        if (it.hasEOL) pieces.push({ eol: true });
        continue;
      }
      const parts = it.str.split(/(\s{2,}|\t+)/);
      if (parts.length === 1) pieces.push({ ...meta, x: x0, w: W, text: it.str });
      else {
        const fmt = { font: fontKey, bold, italic, size: 100 };
        const k = W / Math.max(1e-6, measure(fmt, it.str));
        let pos = 0;
        for (const part of parts) {
          const pw = measure(fmt, part) * k;
          if (part.trim()) pieces.push({ ...meta, x: x0 + pos, w: pw, text: part });
          pos += pw;
        }
      }
      if (it.hasEOL) pieces.push({ eol: true });
    }

    // 2) merge neighbours that are really the same word group (same font, same baseline, normal spacing)
    const runs = [];
    let cur = null;
    for (const pc of pieces) {
      if (pc.eol) { cur = null; continue; }
      const end = cur ? cur.x + cur.w : 0, gap = cur ? pc.x - end : 0;
      if (cur && cur.fontName === pc.fontName && Math.abs(cur.size - pc.size) < pc.size * 0.1 &&
          Math.abs(cur.base - pc.base) < pc.size * 0.2 && gap > -pc.size * 0.3 && gap < pc.size * 0.45) {
        cur.text += (gap > pc.size * 0.15 && !cur.text.endsWith(' ') && !pc.text.startsWith(' ') ? ' ' : '') + pc.text;
        cur.w = Math.max(cur.w, pc.x + pc.w - cur.x);
      } else {
        cur = { ...pc, id: runs.length };
        runs.push(cur);
      }
    }
    // trim surrounding spaces and keep geometry consistent
    return runs.filter((r) => r.text.trim()).map((r) => {
      const fmt = { font: r.font, bold: r.bold, italic: r.italic, size: 100 };
      const k = r.w / Math.max(1e-6, measure(fmt, r.text));
      const lead = r.text.length - r.text.trimStart().length;
      const dx = measure(fmt, r.text.slice(0, lead)) * k;
      const text = r.text.trim();
      return { id: r.id, x: r.x + dx, base: r.base, w: measure(fmt, text) * k, size: r.size, text, font: r.font, bold: r.bold, italic: r.italic };
    });
  }

  /** x position (unrotated) of character index i inside a run, by proportional measurement. */
  function runOffset(R, i) {
    const fmt = { font: R.font, bold: R.bold, italic: R.italic, size: 100 };
    const k = R.w / Math.max(1e-6, measure(fmt, R.text));
    return R.x + measure(fmt, R.text.slice(0, i)) * k;
  }

  /** Derive display position, cover box and visible text of a replaced-text annotation from its run. */
  function layoutRun(p, a) {
    const r = totalRot(p), R = a.run;
    const keep = a.editingFull ? 0 : a.keep || 0;
    const ox = keep ? runOffset(R, keep) : R.x;
    const top = R.base - R.size * 0.86, h = R.size * 1.14;
    a.coverU = { x: ox - 0.6, y: top, w: R.x + R.w + 1 - (ox - 0.6), h };
    a.cover = rotRect(r, p.w, p.h, a.coverU.x, a.coverU.y, a.coverU.w, a.coverU.h);
    [a.x, a.y] = rotPoint(r, p.w, p.h, ox, R.base - FONTS[a.font || 'helv'].base * a.size);
    a.rot = norm(-r);
    a.text = a.editingFull ? a.full : a.full.slice(keep);
  }

  /** After editing: keep the untouched beginning of the line in its original font, redraw only from the changed word on. */
  function settleRun(p, a) {
    const orig = a.run.text, neu = a.full;
    let i = 0;
    while (i < orig.length && i < neu.length && orig[i] === neu[i]) i++;
    if (i === orig.length && i === neu.length) return false; // unchanged -> drop annotation
    let keep = i;
    while (keep > 0 && !/\s/.test(orig[keep - 1])) keep--;
    a.keep = keep;
    a.editingFull = false;
    layoutRun(p, a);
    return true;
  }

  async function renderTextLayer(pid) {
    const p = pageById(pid), pe = pageEls.get(pid);
    if (!p || !pe) return;
    pe.tlayer.innerHTML = '';
    if (S.tool !== 'edittext' || p.src < 0) return;
    const runs = await getRuns(p);
    if (S.tool !== 'edittext') return;
    const r = totalRot(p), s = S.scale;
    const replaced = new Set(p.ann.filter((a) => a.runId != null).map((a) => a.runId));
    const frag = document.createDocumentFragment();
    for (const run of runs) {
      if (replaced.has(run.id)) continue;
      const box = rotRect(r, p.w, p.h, run.x - 1, run.base - run.size * 0.82, run.w + 2, run.size * 1.08);
      const d = document.createElement('div');
      d.className = 'trun'; d.dataset.run = run.id; d.title = 'Click to edit text';
      Object.assign(d.style, { left: box.x * s + 'px', top: box.y * s + 'px', width: box.w * s + 'px', height: box.h * s + 'px' });
      frag.appendChild(d);
    }
    pe.tlayer.appendChild(frag);
  }

  /** Pick the text colour by sampling the darkest pixels inside the run on the rendered canvas. */
  function sampleColor(pid, box) {
    const pe = pageEls.get(pid); const c = pe?.canvas;
    if (!c || c.width < 2) return '#000000';
    const k = c.width / parseFloat(pe.el.style.width) * S.scale;
    const x = Math.max(0, Math.floor(box.x * k)), y = Math.max(0, Math.floor(box.y * k));
    const w = Math.min(c.width - x, Math.ceil(box.w * k)), h = Math.min(c.height - y, Math.ceil(box.h * k));
    if (w < 1 || h < 1) return '#000000';
    const d = c.getContext('2d').getImageData(x, y, w, h).data;
    let best = 765, col = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) {
      const sum = d[i] + d[i + 1] + d[i + 2];
      if (sum < best) { best = sum; col = [d[i], d[i + 1], d[i + 2]]; }
    }
    if (best > 600) return '#000000';
    return '#' + col.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  /** Lightest pixel around the run = paper colour behind the text. */
  function sampleBackground(pid, box) {
    const pe = pageEls.get(pid); const c = pe?.canvas;
    if (!c || c.width < 2) return '#ffffff';
    const k = c.width / parseFloat(pe.el.style.width) * S.scale;
    const x = Math.max(0, Math.floor(box.x * k)), y = Math.max(0, Math.floor(box.y * k));
    const w = Math.min(c.width - x, Math.ceil(box.w * k)), h = Math.min(c.height - y, Math.ceil(box.h * k));
    if (w < 1 || h < 1) return '#ffffff';
    const d = c.getContext('2d').getImageData(x, y, w, h).data;
    const counts = new Map();
    for (let i = 0; i < d.length; i += 4) { const key = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3); counts.set(key, (counts.get(key) || 0) + 1); }
    let best = 0, bk = 0x7fff; counts.forEach((n, key) => { if (n > best) { best = n; bk = key; } });
    const ch = [(bk >> 10) & 31, (bk >> 5) & 31, bk & 31].map((v) => Math.min(255, v * 8 + 4));
    return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  async function editRun(pid, runId, caretPt) {
    const p = pageById(pid);
    const run = (await getRuns(p)).find((r) => r.id === runId);
    if (!run) return;
    const r = totalRot(p);
    const probe = rotRect(r, p.w, p.h, run.x, run.base - run.size * 0.8, run.w, run.size);
    const a = {
      id: uid(), type: 'text', text: run.text, full: run.text, run: { ...run }, keep: 0, editingFull: true,
      size: +run.size.toFixed(2), font: run.font, bold: run.bold, italic: run.italic,
      color: sampleColor(pid, probe), bg: sampleBackground(pid, probe), opacity: 1, runId,
    };
    layoutRun(p, a);
    p.ann.push(a);
    startEdit(pid, a, caretPt);
    renderTextLayer(pid);
  }

  /** Put an existing text annotation into edit mode (replaced runs show their full line again). */
  function startEdit(pid, a, caretPt) {
    const p = pageById(pid);
    if (a.run && !a.editingFull) { a.editingFull = true; layoutRun(p, a); }
    S.sel = { pid, aid: a.id };
    S.editing = { pid, aid: a.id, caretEnd: true, caretPt };
    renderOverlay(pid);
    renderPanel();
  }

  // ------------------------------------------------------------------ annotation DOM
  function renderOverlay(pid) {
    const p = pageById(pid), pe = pageEls.get(pid);
    if (!p || !pe) return;
    const ov = pe.overlay, s = S.scale;
    ov.className = 'overlay t-' + S.tool;
    ov.innerHTML = '';
    let editEl = null;
    for (const a of p.ann) {
      if (a.cover) {
        const c = document.createElement('div');
        c.className = 'ann-cover';
        if (a.bg) c.style.background = a.bg;
        Object.assign(c.style, { left: a.cover.x * s + 'px', top: a.cover.y * s + 'px', width: a.cover.w * s + 'px', height: a.cover.h * s + 'px' });
        ov.appendChild(c);
      }
      const el = document.createElement('div');
      const selected = S.sel && S.sel.pid === pid && S.sel.aid === a.id;
      el.className = `ann ann-${a.type}${selected ? ' selected' : ''}`;
      el.dataset.aid = a.id;
      el.style.opacity = a.opacity ?? 1;
      if (a.type === 'text') {
        el.textContent = a.text;
        Object.assign(el.style, {
          left: a.x * s + 'px', top: a.y * s + 'px', font: fontCss({ ...a, size: a.size * s }), lineHeight: LINE_H,
          color: a.color, transform: a.rot ? `rotate(${-a.rot}deg)` : '',
        });
        if (S.editing && S.editing.pid === pid && S.editing.aid === a.id) {
          el.contentEditable = 'true';
          el.spellcheck = false;
          el.addEventListener('input', () => { a.text = el.innerText.replace(/\n$/, ''); });
          el.addEventListener('blur', () => setTimeout(finishEditing, 0));
          editEl = el;
        }
      } else if (a.type === 'draw' || a.type === 'line') {
        const pts = a.type === 'line' ? [[a.x1, a.y1], [a.x2, a.y2]] : a.points;
        const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
        const pad = a.width * 2 + 8;
        const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
        const w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad;
        Object.assign(el.style, { left: x0 * s + 'px', top: y0 * s + 'px', width: w * s + 'px', height: h * s + 'px' });
        const P = (q) => `${(q[0] - x0) * s} ${(q[1] - y0) * s}`;
        let d = pts.map((q, i) => (i ? 'L' : 'M') + P(q)).join(' ');
        if (a.type === 'line' && a.arrow) {
          const [ax, ay] = [a.x2, a.y2], ang = Math.atan2(a.y2 - a.y1, a.x2 - a.x1), L = 6 + a.width * 3;
          const h1 = [ax - L * Math.cos(ang - 0.45), ay - L * Math.sin(ang - 0.45)], h2 = [ax - L * Math.cos(ang + 0.45), ay - L * Math.sin(ang + 0.45)];
          d += ` M${P(h1)} L${P([ax, ay])} L${P(h2)}`;
        }
        el.innerHTML = `<svg width="${w * s}" height="${h * s}" style="left:0;top:0"><path d="${d}" fill="none" stroke="${a.color}" stroke-width="${a.width * s}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      } else if (a.type === 'note') {
        Object.assign(el.style, { left: a.x * s + 'px', top: a.y * s + 'px', background: a.color });
        el.innerHTML = ICON.note;
        el.title = a.text || 'Comment';
      } else {
        Object.assign(el.style, { left: a.x * s + 'px', top: a.y * s + 'px', width: a.w * s + 'px', height: a.h * s + 'px' });
        const bw = Math.max(1, a.width * s);
        if (a.type === 'rect') { el.style.border = `${bw}px solid ${a.color}`; if (a.fill) el.style.background = a.fill; }
        if (a.type === 'ellipse') { el.style.border = `${bw}px solid ${a.color}`; el.style.borderRadius = '50%'; if (a.fill) el.style.background = a.fill; }
        if (a.type === 'highlight') { el.style.background = a.color; el.style.mixBlendMode = 'multiply'; }
        if (a.type === 'whiteout') el.style.background = '#fff';
        if (a.type === 'image') {
          const img = document.createElement('img'); img.src = a.src;
          const r = a.imgRot || 0;
          if (r) {
            const sw = (r % 180 ? a.h : a.w) * s, sh = (r % 180 ? a.w : a.h) * s;
            Object.assign(img.style, { position: 'absolute', width: sw + 'px', height: sh + 'px', left: '50%', top: '50%', transform: `translate(-50%,-50%) rotate(${r}deg)` });
          }
          el.appendChild(img);
        }
        if (selected) { const h = document.createElement('div'); h.className = 'handle'; el.appendChild(h); }
      }
      ov.appendChild(el);
    }
    if (editEl) {
      editEl.focus();
      let range = null;
      const cp = S.editing.caretPt;
      if (cp) {
        if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(cp[0], cp[1]);
        else if (document.caretPositionFromPoint) { const pos = document.caretPositionFromPoint(cp[0], cp[1]); if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); } }
        if (range && !editEl.contains(range.startContainer)) range = null;
        S.editing.caretPt = null;
      }
      if (!range) { range = document.createRange(); range.selectNodeContents(editEl); if (S.editing.caretEnd) range.collapse(false); }
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    }
  }
  const renderAllOverlays = () => S.pages.forEach((p) => renderOverlay(p.id));

  function select(ref) {
    const prev = S.sel;
    S.sel = ref;
    if (prev && (!ref || prev.pid !== ref.pid)) renderOverlay(prev.pid);
    if (ref) renderOverlay(ref.pid);
    renderPanel();
  }

  function finishEditing() {
    if (!S.editing) return;
    const { pid, aid } = S.editing;
    S.editing = null;
    const p = pageById(pid), a = p?.ann.find((x) => x.id === aid);
    if (a?.run) {
      a.full = a.text;
      if (!settleRun(p, a)) p.ann = p.ann.filter((x) => x !== a); // nothing changed: keep the original
    } else if (a && !a.text.trim()) p.ann = p.ann.filter((x) => x !== a);
    snapshot();
    renderOverlay(pid);
    renderTextLayer(pid);
    markThumb(pid);
  }

  function deleteSelected() {
    const a = annOf(S.sel); if (!a) return;
    const p = pageById(S.sel.pid);
    p.ann = p.ann.filter((x) => x !== a);
    const pid = S.sel.pid;
    S.sel = null;
    snapshot(); renderOverlay(pid); renderTextLayer(pid); renderPanel(); markThumb(pid);
  }

  // ------------------------------------------------------------------ pointer interaction
  let drag = null;
  const ptIn = (pageEl, e) => { const r = pageEl.getBoundingClientRect(); return [(e.clientX - r.left) / S.scale, (e.clientY - r.top) / S.scale]; };
  const strokeDefaults = () => ({ ...S.defaults.stroke });

  pagesEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const pageEl = e.target.closest('.page');
    if (!pageEl) { finishEditing(); if (S.sel) select(null); return; }
    const pid = +pageEl.dataset.pid, p = pageById(pid);
    const annEl = e.target.closest('.ann');
    if (annEl && annEl.isContentEditable) return;
    const wasEditing = !!S.editing;
    if (S.editing) finishEditing();
    const [x, y] = ptIn(pageEl, e);
    const a = annEl && p.ann.find((q) => q.id === +annEl.dataset.aid);

    // Edit-text mode: click a text run to edit it, or an existing text box
    if (S.tool === 'edittext') {
      const run = e.target.closest('.trun');
      if (run) { e.preventDefault(); editRun(pid, +run.dataset.run, [e.clientX, e.clientY]); return; }
      if (a?.type === 'text') { e.preventDefault(); startEdit(pid, a, a.run ? null : [e.clientX, e.clientY]); return; }
      if (a) { select({ pid, aid: a.id }); beginMove(e, pageEl, pid, a, x, y); return; }
      select(null); return;
    }
    if (S.tool === 'select' || (a && (S.tool === 'text' || a.type === 'note'))) {
      if (!a) { select(null); return; }
      if (!S.sel || S.sel.aid !== a.id) select({ pid, aid: a.id });
      if (e.target.classList.contains('handle')) beginDrag(e, pageEl, { kind: 'resize', pid, a, x, y, orig: JSON.parse(JSON.stringify(a)) });
      else beginMove(e, pageEl, pid, a, x, y);
      return;
    }
    if (S.tool === 'text') {
      if (wasEditing) return;
      const d = S.defaults.text;
      const t = { id: uid(), type: 'text', x, y: y - d.size * 0.6, text: '', ...d, rot: 0 };
      p.ann.push(t);
      S.sel = { pid, aid: t.id }; S.editing = { pid, aid: t.id };
      e.preventDefault();
      renderOverlay(pid); renderPanel();
      return;
    }
    if (S.tool === 'note') {
      const n = { id: uid(), type: 'note', x: x - 4, y: y - 20, text: '', color: S.defaults.note.color, opacity: 1 };
      p.ann.push(n); snapshot(); markThumb(pid);
      select({ pid, aid: n.id });
      setTool('select', true);
      setTimeout(() => rpanel.querySelector('.rp-note')?.focus(), 30);
      return;
    }
    if (S.tool === 'draw') {
      const n = { id: uid(), type: 'draw', points: [[x, y]], ...strokeDefaults() };
      p.ann.push(n);
      beginDrag(e, pageEl, { kind: 'draw', pid, a: n });
      return;
    }
    if (S.tool === 'line') {
      const n = { id: uid(), type: 'line', x1: x, y1: y, x2: x, y2: y, arrow: S.defaults.stroke.arrow ?? true, ...strokeDefaults() };
      p.ann.push(n);
      beginDrag(e, pageEl, { kind: 'line', pid, a: n });
      return;
    }
    if (['rect', 'ellipse', 'highlight', 'whiteout'].includes(S.tool)) {
      const base = S.tool === 'highlight' ? { ...S.defaults.highlight } : S.tool === 'whiteout' ? { color: '#ffffff', opacity: 1 } : strokeDefaults();
      const n = { id: uid(), type: S.tool, x, y, w: 0, h: 0, width: 2, ...base };
      p.ann.push(n);
      beginDrag(e, pageEl, { kind: 'box', pid, a: n, x, y });
    }
  });

  function beginMove(e, pageEl, pid, a, x, y) { if (a.run) return; beginDrag(e, pageEl, { kind: 'move', pid, a, x, y, orig: JSON.parse(JSON.stringify(a)) }); }
  function beginDrag(e, pageEl, d) {
    drag = { ...d, pageEl, moved: false };
    pageEl.setPointerCapture(e.pointerId);
    e.preventDefault();
  }

  pagesEl.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const [x, y] = ptIn(drag.pageEl, e);
    const { a, orig } = drag;
    if (drag.kind === 'move') {
      const dx = x - drag.x, dy = y - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) * S.scale < 3) return;
      drag.moved = true;
      if (a.type === 'draw') a.points = orig.points.map(([px, py]) => [px + dx, py + dy]);
      else if (a.type === 'line') Object.assign(a, { x1: orig.x1 + dx, y1: orig.y1 + dy, x2: orig.x2 + dx, y2: orig.y2 + dy });
      else { a.x = orig.x + dx; a.y = orig.y + dy; if (orig.cover) a.cover = orig.cover; }
    } else if (drag.kind === 'resize') {
      drag.moved = true;
      let w = Math.max(5, orig.w + (x - drag.x)), h = Math.max(5, orig.h + (y - drag.y));
      if (a.type === 'image' && !e.shiftKey) h = w * (orig.h / orig.w);
      a.w = w; a.h = h;
    } else if (drag.kind === 'draw') {
      const last = a.points[a.points.length - 1];
      if (Math.hypot(x - last[0], y - last[1]) * S.scale > 1.5) a.points.push([x, y]);
    } else if (drag.kind === 'line') {
      a.x2 = x; a.y2 = y;
      if (e.shiftKey) { // snap to 45°
        const ang = Math.round(Math.atan2(y - a.y1, x - a.x1) / (Math.PI / 4)) * (Math.PI / 4), L = Math.hypot(x - a.x1, y - a.y1);
        a.x2 = a.x1 + L * Math.cos(ang); a.y2 = a.y1 + L * Math.sin(ang);
      }
    } else if (drag.kind === 'box') {
      a.x = Math.min(x, drag.x); a.y = Math.min(y, drag.y); a.w = Math.abs(x - drag.x); a.h = Math.abs(y - drag.y);
    }
    renderOverlay(drag.pid);
  });

  const endDrag = () => {
    if (!drag) return;
    const { kind, a, pid, moved } = drag;
    drag = null;
    const p = pageById(pid);
    if (kind === 'box' && (a.w < 3 || a.h < 3)) { p.ann = p.ann.filter((x) => x !== a); renderOverlay(pid); return; }
    if (kind === 'line' && Math.hypot(a.x2 - a.x1, a.y2 - a.y1) < 3) { p.ann = p.ann.filter((x) => x !== a); renderOverlay(pid); return; }
    if ((kind === 'move' || kind === 'resize') && !moved) return;
    snapshot(); renderOverlay(pid); markThumb(pid);
    if (kind !== 'move' && kind !== 'resize' && kind !== 'draw') { S.sel = { pid, aid: a.id }; renderOverlay(pid); renderPanel(); }
  };
  pagesEl.addEventListener('pointerup', endDrag);
  pagesEl.addEventListener('pointercancel', endDrag);

  pagesEl.addEventListener('dblclick', (e) => {
    const pageEl = e.target.closest('.page'), annEl = e.target.closest('.ann');
    if (!pageEl || !annEl) return;
    const pid = +pageEl.dataset.pid, a = pageById(pid).ann.find((q) => q.id === +annEl.dataset.aid);
    if (a?.type === 'text') startEdit(pid, a, a.run ? null : [e.clientX, e.clientY]);
  });

  // ------------------------------------------------------------------ tools
  function setTool(t, keepSel = false) {
    finishEditing();
    S.tool = t;
    document.querySelectorAll('#toolbar .tb[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === t));
    if (!keepSel && t !== 'select') S.sel = null;
    renderAllOverlays();
    pageEls.forEach((_, pid) => renderTextLayer(pid));
    renderPanel();
    if (t === 'edittext' && S.pages.length && !S.pages.some((p) => p.src >= 0)) toast('Edit text works on pages from a PDF file.');
  }
  document.querySelectorAll('#toolbar .tb[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));

  function addImageAnn(url, w, h) {
    const p = S.pages[S.cur]; if (!p) return toast('Open a PDF first.');
    const [dw, dh] = dispSize(p);
    const s = Math.min((dw * 0.4) / w, (dh * 0.4) / h, 1);
    const a = { id: uid(), type: 'image', x: (dw - w * s) / 2, y: (dh - h * s) / 2, w: w * s, h: h * s, src: url, opacity: 1 };
    p.ann.push(a);
    snapshot();
    setTool('select');
    select({ pid: p.id, aid: a.id });
    markThumb(p.id);
    toast('Drag to position · use the corner handle to resize');
  }
  $('imageInput').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const { url, w, h } = await normalizeImage(f);
    addImageAnn(url, w * 0.75, h * 0.75);
  });

  // ------------------------------------------------------------------ properties panel
  function swatchRow(label, key, colors, value) {
    return `<div class="rp-row"><label>${label}</label><div class="swatches">${colors.map((c) =>
      `<button class="sw${c.toLowerCase() === (value || '').toLowerCase() ? ' on' : ''}" data-k="${key}" data-v="${c}" style="background:${c}" title="${c}"></button>`).join('')}
      <input type="color" data-k="${key}" value="${value}"></div></div>`;
  }
  const opacityRow = (v) => `<div class="rp-row"><label>Opacity</label><input type="range" min="0.1" max="1" step="0.05" data-k="opacity" value="${v ?? 1}"><span>${Math.round((v ?? 1) * 100)}%</span></div>`;

  function renderPanel() {
    const a = annOf(S.sel);
    const tool = S.tool;
    let html = '';
    let target; // object the controls edit
    const kind = a ? a.type : tool;

    if (['text', 'edittext'].includes(kind) && (a || tool === 'text')) {
      target = a || S.defaults.text;
      html += `<p class="rp-title">${a ? (a.runId != null ? 'Edit text' : 'Text box') : 'Add text'}</p>
        <p class="rp-sub">${a ? 'Changes apply to the selected text.' : 'Click anywhere on a page to type.'}</p>
        <div class="rp-sec"><h4>Format</h4>
        <div class="rp-row"><label>Font</label><select data-k="font">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}" ${target.font === k ? 'selected' : ''}>${f.label}</option>`).join('')}</select></div>
        <div class="rp-row"><label>Size</label><input type="number" min="4" max="300" step="0.5" data-k="size" value="${+(+target.size).toFixed(1)}">
          <div class="seg"><button data-toggle="bold" class="${target.bold ? 'on' : ''}"><b>B</b></button><button data-toggle="italic" class="${target.italic ? 'on' : ''}"><i>I</i></button></div></div>
        ${swatchRow('Color', 'color', COLORS, target.color)}
        ${opacityRow(target.opacity)}</div>`;
    } else if (kind === 'edittext') {
      html += `<p class="rp-title">Edit PDF text</p><p class="rp-sub">Click any line of text with a dashed outline to change it.</p>
        <div class="tip">💡 Only the words you change are rewritten — the rest of the line keeps its original font. When you download, the old text is removed from the file and replaced with yours. Delete all the text to remove a line.</div>`;
    } else if (['draw', 'rect', 'ellipse', 'line'].includes(kind)) {
      target = a || S.defaults.stroke;
      const names = { draw: 'Freehand', rect: 'Rectangle', ellipse: 'Ellipse', line: 'Line / arrow' };
      html += `<p class="rp-title">${names[kind]}</p><p class="rp-sub">${a ? 'Selected shape' : 'Drag on the page to draw.' + (kind === 'line' ? ' Hold Shift to snap.' : '')}</p>
        <div class="rp-sec"><h4>Stroke</h4>${swatchRow('Color', 'color', COLORS, target.color)}
        <div class="rp-row"><label>Width</label><input type="range" min="0.5" max="20" step="0.5" data-k="width" value="${target.width}"><span>${target.width}pt</span></div>
        ${opacityRow(target.opacity)}
        ${kind === 'line' ? `<div class="rp-row"><label>Arrow</label><div class="seg"><button data-set="arrow" data-v="1" class="${(target.arrow ?? true) ? 'on' : ''}">On</button><button data-set="arrow" data-v="0" class="${(target.arrow ?? true) ? '' : 'on'}">Off</button></div></div>` : ''}
        ${['rect', 'ellipse'].includes(kind) && a ? `<div class="rp-row"><label>Fill</label><div class="swatches"><button class="sw${!a.fill ? ' on' : ''}" data-k="fill" data-v="" title="None" style="background:linear-gradient(135deg,#fff 45%,#e11d48 50%,#fff 55%)"></button>${COLORS.slice(0, 8).map((c) => `<button class="sw${a.fill === c ? ' on' : ''}" data-k="fill" data-v="${c}" style="background:${c}"></button>`).join('')}</div></div>` : ''}
        </div>`;
    } else if (kind === 'highlight') {
      target = a || S.defaults.highlight;
      html += `<p class="rp-title">Highlight</p><p class="rp-sub">${a ? 'Selected highlight' : 'Drag over text to highlight it.'}</p>
        <div class="rp-sec"><h4>Style</h4>${swatchRow('Color', 'color', HL_COLORS, target.color)}${opacityRow(target.opacity)}</div>`;
    } else if (kind === 'note') {
      target = a || S.defaults.note;
      html += `<p class="rp-title">Comment</p><p class="rp-sub">${a ? 'Saved as a real PDF comment.' : 'Click on a page to add a sticky note.'}</p>
        ${a ? `<textarea class="rp-note" placeholder="Write a comment…">${esc(a.text)}</textarea>` : ''}
        <div class="rp-sec"><h4>Color</h4>${swatchRow('Color', 'color', HL_COLORS, target.color)}</div>`;
    } else if (kind === 'whiteout') {
      html += `<p class="rp-title">White-out</p><p class="rp-sub">Drag a box to cover content with white.</p>
        <div class="tip">Tip: cover text with white-out, then use <b>Add text</b> to write over it — or use <b>Edit text</b> to change it directly.</div>`;
    } else if (kind === 'image') {
      target = a;
      html += `<p class="rp-title">Image</p><p class="rp-sub">Drag to move. Drag the corner to resize (Shift = free).</p><div class="rp-sec"><h4>Style</h4>${opacityRow(a.opacity)}</div>`;
    } else {
      // document / page panel
      const p = S.pages[S.cur];
      html += p ? `<p class="rp-title">Page ${S.cur + 1} of ${S.pages.length}</p><p class="rp-sub">${Math.round(dispSize(p)[0])} × ${Math.round(dispSize(p)[1])} pt</p>
        <div class="rp-sec"><h4>Page</h4><div class="rp-btns">
          <button class="rp-btn" data-page="rotl">${ICON.rotl}Rotate left</button>
          <button class="rp-btn" data-page="rotr">${ICON.rotr}Rotate right</button>
          <button class="rp-btn" data-page="dup">${ICON.dup}Duplicate</button>
          <button class="rp-btn" data-page="blank">${ICON.plus}Blank after</button>
          <button class="rp-btn" data-page="extract">${ICON.down}Extract</button>
          <button class="rp-btn danger" data-page="del">${ICON.trash}Delete</button>
        </div></div>
        <div class="rp-sec"><h4>Tools</h4><div class="tip"><b>Edit text</b> changes existing text. <b>Add text</b>, shapes, highlight and comments add new content. <b>Sign</b> places your signature.</div></div>`
        : `<p class="rp-title">No document</p><p class="rp-sub">Open a PDF to start.</p>`;
    }
    if (a) html += `<div class="rp-sec"><div class="rp-btns"><button class="rp-btn" data-act="dupAnn">${ICON.dup}Duplicate</button><button class="rp-btn danger" data-act="delAnn">${ICON.trash}Delete</button></div></div>`;
    rpanel.innerHTML = html;
    rpanel._target = target;
  }

  const applyProp = (k, v, commit) => {
    const t = rpanel._target; if (!t) return;
    t[k] = v;
    if (k === 'color' && S.tool === 'whiteout') return;
    const a = annOf(S.sel);
    if (a === t) { if (a.run) layoutRun(pageById(S.sel.pid), a); renderOverlay(S.sel.pid); if (commit) snapshot(); }
  };
  rpanel.addEventListener('input', (e) => {
    const k = e.target.dataset.k;
    if (e.target.classList.contains('rp-note')) { const a = annOf(S.sel); if (a) { a.text = e.target.value; } return; }
    if (!k) return;
    let v = e.target.value;
    if (['size', 'width', 'opacity'].includes(k)) v = +v;
    if (k === 'size' && !(v > 0)) return;
    applyProp(k, v, false);
    const span = e.target.nextElementSibling;
    if (span?.tagName === 'SPAN') span.textContent = k === 'opacity' ? Math.round(v * 100) + '%' : v + 'pt';
  });
  rpanel.addEventListener('change', (e) => {
    if (e.target.classList.contains('rp-note')) { snapshot(); renderOverlay(S.sel.pid); return; }
    if (e.target.dataset.k && annOf(S.sel)) snapshot();
    if (e.target.dataset.k === 'color' || e.target.dataset.k === 'font') renderPanel();
  });
  rpanel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { applyProp(b.dataset.k, b.dataset.v, true); renderPanel(); return; }
    if (b.dataset.toggle) { const t = rpanel._target; applyProp(b.dataset.toggle, !t[b.dataset.toggle], true); renderPanel(); return; }
    if (b.dataset.set) { applyProp(b.dataset.set, b.dataset.v === '1', true); renderPanel(); return; }
    if (b.dataset.act === 'delAnn') return deleteSelected();
    if (b.dataset.act === 'dupAnn') {
      const a = annOf(S.sel), p = pageById(S.sel.pid);
      const c = JSON.parse(JSON.stringify(a)); c.id = uid(); ['runId', 'cover', 'run', 'full', 'keep', 'editingFull'].forEach((k) => delete c[k]);
      if (c.points) c.points = c.points.map(([x, y]) => [x + 12, y + 12]);
      else if (c.type === 'line') { c.x1 += 12; c.y1 += 12; c.x2 += 12; c.y2 += 12; }
      else { c.x += 12; c.y += 12; }
      p.ann.push(c); snapshot(); select({ pid: p.id, aid: c.id });
      return;
    }
    if (b.dataset.page) pageAction(b.dataset.page, S.cur);
  });

  // ------------------------------------------------------------------ page operations
  function rotateAnnotations(p, by) {
    const [W, H] = totalRot(p) % 180 === 0 ? [p.h, p.w] : [p.w, p.h]; // dims before rotation
    const f = by === 90 ? (x, y) => [H - y, x] : (x, y) => [y, W - x];
    const box = (o) => { const c = [f(o.x, o.y), f(o.x + o.w, o.y + o.h)]; return { x: Math.min(c[0][0], c[1][0]), y: Math.min(c[0][1], c[1][1]), w: o.h, h: o.w }; };
    p.ann.forEach((a) => {
      if (a.run) { layoutRun(p, a); return; }
      if (a.cover) a.cover = box(a.cover);
      if (a.type === 'draw') { a.points = a.points.map(([x, y]) => f(x, y)); return; }
      if (a.type === 'line') { [a.x1, a.y1] = f(a.x1, a.y1); [a.x2, a.y2] = f(a.x2, a.y2); return; }
      if (a.type === 'text' || a.type === 'note') {
        [a.x, a.y] = f(a.x, a.y);
        if (a.type === 'text') a.rot = norm((a.rot || 0) + (by === 90 ? -90 : 90));
        else if (by === 90) a.x -= 24; else a.y -= 24;
        return;
      }
      Object.assign(a, box(a));
      if (a.type === 'image') a.imgRot = norm((a.imgRot || 0) + by);
    });
  }

  function pageAction(act, i) {
    finishEditing();
    const p = S.pages[i]; if (!p) return;
    if (act === 'rotl' || act === 'rotr') { const by = act === 'rotr' ? 90 : 270; p.rot = norm(p.rot + by); rotateAnnotations(p, by); }
    else if (act === 'dup') { const c = JSON.parse(JSON.stringify(p)); c.id = uid(); c.ann.forEach((a) => (a.id = uid())); S.pages.splice(i + 1, 0, c); }
    else if (act === 'blank') { S.cur = i; S.pages.splice(i + 1, 0, blankPage()); }
    else if (act === 'del') { return deletePages([p.id]); }
    else if (act === 'extract') { return exportPages([p], `${baseName()}-page-${i + 1}.pdf`); }
    snapshot();
    const keep = pagesEl.scrollTop;
    rebuild();
    pagesEl.scrollTop = keep;
  }

  function deletePages(ids) {
    if (!ids.length) return;
    if (ids.length >= S.pages.length) return toast('A document needs at least one page.');
    S.pages = S.pages.filter((p) => !ids.includes(p.id));
    ids.forEach((id) => S.checked.delete(id));
    S.sel = null;
    snapshot();
    const keep = pagesEl.scrollTop;
    rebuild();
    pagesEl.scrollTop = keep;
  }

  // ------------------------------------------------------------------ thumbnails
  const thumbCache = new Map();
  let thumbQueue = Promise.resolve();
  function makeThumb(p) {
    const key = `${p.src}:${p.index}:${totalRot(p)}`;
    if (thumbCache.has(key)) return thumbCache.get(key);
    const prom = (thumbQueue = thumbQueue.then(async () => {
      const [dw, dh] = dispSize(p);
      const s = 220 / Math.max(dw, dh);
      const c = document.createElement('canvas');
      c.width = Math.round(dw * s); c.height = Math.round(dh * s);
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      if (p.src >= 0) { const pg = await getPdfPage(p.src, p.index); await pg.render({ canvasContext: ctx, viewport: pg.getViewport({ scale: s, rotation: totalRot(p) }) }).promise; }
      return c.toDataURL('image/jpeg', 0.8);
    }).catch(() => ''));
    thumbCache.set(key, prom);
    return prom;
  }

  let dragFrom = null;
  function renderThumbs() {
    thumbsEl.innerHTML = '';
    $('pageCount').textContent = S.pages.length ? `${S.pages.length}` : '';
    $('checkAll').checked = S.pages.length > 0 && S.checked.size === S.pages.length;
    S.pages.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'thumb' + (i === S.cur ? ' current' : '');
      el.draggable = true; el.dataset.i = i;
      el.innerHTML = `<input type="checkbox" class="chk" ${S.checked.has(p.id) ? 'checked' : ''} title="Select page">
        <div class="img"><span class="ph"></span></div><div class="n">${i + 1}</div>
        <div class="acts"><button data-act="rotr" title="Rotate">${ICON.rotr}</button><button data-act="dup" title="Duplicate">${ICON.dup}</button><button data-act="del" title="Delete">${ICON.trash}</button></div>`;
      const ph = el.querySelector('.ph');
      const set = (src) => { if (!src || !ph.isConnected) return; const img = new Image(); img.src = src; img.draggable = false; if (imgRot) img.style.transform = `rotate(${imgRot}deg)`; ph.replaceWith(img); };
      const imgPage = p.src < 0 && p.ann[0]?.type === 'image' ? p.ann[0] : null;
      const imgRot = imgPage?.imgRot || 0;
      if (imgPage) set(imgPage.src); else makeThumb(p).then(set);
      thumbsEl.appendChild(el);
    });
  }
  function markThumb() { /* thumbnails show page content only */ }
  function highlightThumb() {
    [...thumbsEl.children].forEach((el, i) => el.classList.toggle('current', i === S.cur));
    thumbsEl.children[S.cur]?.scrollIntoView({ block: 'nearest' });
  }

  thumbsEl.addEventListener('click', (e) => {
    const el = e.target.closest('.thumb'); if (!el) return;
    const i = +el.dataset.i, p = S.pages[i];
    if (e.target.classList.contains('chk')) {
      e.target.checked ? S.checked.add(p.id) : S.checked.delete(p.id);
      $('checkAll').checked = S.checked.size === S.pages.length;
      return;
    }
    const act = e.target.closest('button')?.dataset.act;
    if (act) return pageAction(act, i);
    scrollToPage(i);
  });
  thumbsEl.addEventListener('dragstart', (e) => { const el = e.target.closest('.thumb'); if (!el) return; dragFrom = +el.dataset.i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'page'); });
  thumbsEl.addEventListener('dragover', (e) => { if (dragFrom === null) return; e.preventDefault(); [...thumbsEl.children].forEach((c) => c.classList.remove('drag-over')); e.target.closest('.thumb')?.classList.add('drag-over'); });
  thumbsEl.addEventListener('drop', (e) => {
    if (dragFrom === null) return;
    e.preventDefault(); e.stopPropagation();
    const el = e.target.closest('.thumb');
    let to = el ? +el.dataset.i : S.pages.length - 1;
    if (to !== dragFrom) {
      const [m] = S.pages.splice(dragFrom, 1);
      if (to > dragFrom) to--;
      S.pages.splice(el ? to : S.pages.length, 0, m);
      snapshot(); rebuild(); scrollToPage(S.pages.indexOf(m));
    }
    dragFrom = null;
  });
  thumbsEl.addEventListener('dragend', () => { dragFrom = null; [...thumbsEl.children].forEach((c) => c.classList.remove('drag-over')); });
  $('checkAll').addEventListener('change', (e) => { S.checked = new Set(e.target.checked ? S.pages.map((p) => p.id) : []); renderThumbs(); });
  $('railThumbs').addEventListener('click', (e) => { $('lpanel').classList.toggle('hidden'); e.currentTarget.classList.toggle('active'); setTimeout(() => { if (S.fitWidth) { computeFit(); setZoom(S.scale, true); } }, 0); });

  // ------------------------------------------------------------------ navigation
  function scrollToPage(i) {
    const p = S.pages[i]; if (!p) return;
    const pe = pageEls.get(p.id);
    pagesEl.scrollTo({ top: pe.el.offsetTop - 70, behavior: 'smooth' });
    S.cur = i; updateNav();
  }
  function updateNav() {
    $('pageInput').value = S.pages.length ? S.cur + 1 : 0;
    $('pageTotal').textContent = '/ ' + S.pages.length;
    $('zoomVal').textContent = Math.round(S.scale * 100) + '%';
    highlightThumb();
  }
  let scrollRaf = 0;
  pagesEl.addEventListener('scroll', () => {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = requestAnimationFrame(() => {
      const mid = pagesEl.getBoundingClientRect().top + pagesEl.clientHeight * 0.4;
      let best = S.cur, bestD = Infinity;
      S.pages.forEach((p, i) => {
        const r = pageEls.get(p.id)?.el.getBoundingClientRect(); if (!r) return;
        const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best !== S.cur) { S.cur = best; updateNav(); if (!S.sel && S.tool === 'select') renderPanel(); }
    });
  });
  $('pageInput').addEventListener('change', (e) => { const n = parseInt(e.target.value, 10); if (n >= 1 && n <= S.pages.length) scrollToPage(n - 1); else updateNav(); });
  $('zoomIn').addEventListener('click', () => setZoom(S.scale * 1.2));
  $('zoomOut').addEventListener('click', () => setZoom(S.scale / 1.2));
  $('zoomVal').addEventListener('click', () => { S.fitWidth = true; computeFit(); setZoom(S.scale, true); });
  let resizeT;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (S.fitWidth) { computeFit(); setZoom(S.scale, true); } }, 150); });
  pagesEl.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); setZoom(S.scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); }, { passive: false });

  // ------------------------------------------------------------------ signature
  const pad = $('signPad'), pctx = pad.getContext('2d');
  let padDrawing = false, padDirty = false, signMode = 'draw';
  const padPt = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
  const clearPad = () => { pctx.clearRect(0, 0, pad.width, pad.height); padDirty = false; $('signText').value = ''; $('signPreview').textContent = ''; };
  function openSign() { if (!S.pages.length) return toast('Open a PDF first.'); clearPad(); $('signModal').hidden = false; }
  $('btnSign').addEventListener('click', openSign);
  document.querySelectorAll('.stab').forEach((b) => b.addEventListener('click', () => {
    signMode = b.dataset.m;
    document.querySelectorAll('.stab').forEach((x) => x.classList.toggle('active', x === b));
    $('signDraw').hidden = signMode !== 'draw'; $('signType').hidden = signMode !== 'type';
    if (signMode === 'type') $('signText').focus();
  }));
  $('signText').addEventListener('input', (e) => { $('signPreview').textContent = e.target.value; $('signPreview').style.color = $('signColor').value; });
  $('signColor').addEventListener('input', (e) => ($('signPreview').style.color = e.target.value));
  pad.addEventListener('pointerdown', (e) => {
    padDrawing = true; padDirty = true; pad.setPointerCapture(e.pointerId);
    const [x, y] = padPt(e);
    Object.assign(pctx, { strokeStyle: $('signColor').value, lineWidth: 3.2, lineCap: 'round', lineJoin: 'round' });
    pctx.beginPath(); pctx.moveTo(x, y); pctx.lineTo(x + 0.1, y); pctx.stroke();
  });
  pad.addEventListener('pointermove', (e) => { if (!padDrawing) return; const [x, y] = padPt(e); pctx.lineTo(x, y); pctx.stroke(); });
  pad.addEventListener('pointerup', () => (padDrawing = false));
  $('signClear').addEventListener('click', clearPad);
  $('signCancel').addEventListener('click', () => ($('signModal').hidden = true));
  $('signOk').addEventListener('click', () => {
    let src = pad;
    if (signMode === 'type') {
      const text = $('signText').value.trim(); if (!text) return toast('Type your name first.');
      const c = document.createElement('canvas'), ctx = c.getContext('2d'), font = getComputedStyle($('signPreview')).fontFamily;
      ctx.font = `120px ${font}`; c.width = Math.ceil(ctx.measureText(text).width) + 40; c.height = 190;
      ctx.font = `120px ${font}`; ctx.fillStyle = $('signColor').value; ctx.fillText(text, 20, 140);
      src = c;
    } else if (!padDirty) return toast('Draw your signature first.');
    const sctx = src.getContext('2d');
    const { data, width, height } = sctx.getImageData(0, 0, src.width, src.height);
    let x0 = width, y0 = height, x1 = 0, y1 = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < x0) return toast('Nothing to place.');
    const w = x1 - x0 + 8, h = y1 - y0 + 8;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(src, x0 - 4, y0 - 4, w, h, 0, 0, w, h);
    $('signModal').hidden = true;
    const k = 140 / Math.max(w, h * 2.5);
    addImageAnn(c.toDataURL('image/png'), w * k, h * k);
  });

  // ------------------------------------------------------------------ bulk tools
  function addWatermark() {
    if (!S.pages.length) return toast('Open a PDF first.');
    const text = prompt('Watermark text:', 'CONFIDENTIAL'); if (!text) return;
    S.pages.forEach((p) => {
      const [W, H] = dispSize(p);
      const rot = Math.round(Math.atan2(H, W) * 180 / Math.PI), th = rot * Math.PI / 180;
      const probe = { font: 'helv', bold: true, size: 100 };
      const em = measure(probe, text) / 100;
      const size = Math.min(80, (Math.hypot(W, H) * 0.65) / Math.max(em, 0.5));
      const a = { id: uid(), type: 'text', text, size, font: 'helv', bold: true, italic: false, color: '#9ca3af', opacity: 0.3, rot };
      const hw = (em * size) / 2, hh = (LINE_H * size) / 2;
      a.x = W / 2 - (hw * Math.cos(th) + hh * Math.sin(th));
      a.y = H / 2 - (-hw * Math.sin(th) + hh * Math.cos(th));
      p.ann.push(a);
    });
    snapshot(); renderAllOverlays();
    toast('Watermark added — select it on any page to edit or delete.');
  }
  function addPageNumbers() {
    if (!S.pages.length) return toast('Open a PDF first.');
    const fmt = prompt('Page number format ({n} = page, {total} = total):', '{n} / {total}'); if (!fmt) return;
    const N = S.pages.length;
    S.pages.forEach((p, i) => {
      const [W, H] = dispSize(p);
      const a = { id: uid(), type: 'text', text: fmt.replace(/\{n\}/g, i + 1).replace(/\{total\}/g, N), size: 10, font: 'helv', bold: false, italic: false, color: '#333333', opacity: 1, rot: 0 };
      a.x = W / 2 - measure(a) / 2; a.y = H - 30;
      p.ann.push(a);
    });
    snapshot(); renderAllOverlays();
    toast('Page numbers added. Add them after you finish reordering pages.');
  }

  // ------------------------------------------------------------------ export
  const dataUrlBytes = (url) => { const bin = atob(url.split(',')[1]); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };

  function rasterizeText(a) {
    const k = 4, lines = a.text.split('\n');
    const w = Math.max(1, measure(a)) + 2, h = lines.length * LINE_H * a.size;
    const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const ctx = c.getContext('2d'); ctx.font = fontCss({ ...a, size: a.size * k }); ctx.fillStyle = a.color;
    const base = FONTS[a.font || 'helv'].base;
    lines.forEach((l, i) => ctx.fillText(l, 0, (base + i * LINE_H) * a.size * k));
    return { url: c.toDataURL('image/png'), w, h };
  }

  async function buildPdf(pages) {
    const out = await PDFDocument.create();
    const fontCache = new Map();
    const getFont = async (a) => {
      const f = FONTS[a.font || 'helv'], name = f.std[(a.bold ? 1 : 0) + (a.italic ? 2 : 0)];
      if (!fontCache.has(name)) fontCache.set(name, await out.embedFont(StandardFonts[name]));
      return fontCache.get(name);
    };
    const { bytesFor, removed } = await removeReplacedText(pages);
    const libDocs = new Map();
    const getLib = async (src) => { if (!libDocs.has(src)) libDocs.set(src, await PDFDocument.load(bytesFor(src), { ignoreEncryption: true })); return libDocs.get(src); };
    const imgCache = new Map();
    const embedImg = async (url) => {
      if (!imgCache.has(url)) { const b = dataUrlBytes(url); imgCache.set(url, url.startsWith('data:image/png') ? await out.embedPng(b) : await out.embedJpg(b)); }
      return imgCache.get(url);
    };

    // untouched pages are copied verbatim (keeps links, forms, selectable text); batch per source
    const used = new Set(), plain = new Map();
    const mode = pages.map((p) => {
      const key = p.src + ':' + p.index;
      if (p.src >= 0 && !p.ann.length && !used.has(key)) {
        used.add(key);
        if (!plain.has(p.src)) plain.set(p.src, []);
        plain.get(p.src).push(p);
        return 'copy';
      }
      return 'draw';
    });
    const copied = new Map();
    for (const [src, list] of plain) {
      const res = await out.copyPages(await getLib(src), list.map((p) => p.index));
      list.forEach((p, i) => copied.set(p.id, res[i]));
    }

    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      if (mode[i] === 'copy') { const pg = copied.get(p.id); pg.setRotation(degrees(totalRot(p))); out.addPage(pg); continue; }
      const [W, H] = dispSize(p);
      const page = out.addPage([W, H]);
      if (p.src >= 0) {
        const sp = (await getLib(p.src)).getPage(p.index);
        const cb = sp.getCropBox();
        const emb = await out.embedPage(sp, { left: cb.x, bottom: cb.y, right: cb.x + cb.width, top: cb.y + cb.height });
        const r = totalRot(p), w = p.w, h = p.h;
        const place = { 0: { x: 0, y: 0 }, 90: { x: 0, y: w }, 180: { x: w, y: h }, 270: { x: h, y: 0 } }[r];
        page.drawPage(emb, { ...place, width: w, height: h, rotate: degrees(-r) });
      }
      // covers first, so replaced text never hides other annotations
      if (!removed.has(p.id)) for (const a of p.ann) if (a.cover) page.drawRectangle({ x: a.cover.x, y: H - a.cover.y - a.cover.h, width: a.cover.w, height: a.cover.h, color: pdfColor(a.bg || '#ffffff') });
      for (const a of p.ann) await drawAnn(out, page, a, H, getFont, embedImg);
    }
    return out.save();
  }

  // ---- true text removal (MuPDF WebAssembly, loaded only when needed) ----
  let mupdfPromise = null;
  const loadMupdf = () => (mupdfPromise ||= import('https://cdn.jsdelivr.net/npm/mupdf@1.28.1/dist/mupdf.js'));

  /**
   * For every source page whose text was edited, delete the original glyphs inside the edited
   * boxes (like Acrobat/PSPDFKit content editing) instead of hiding them under a white box.
   * Returns patched bytes per source and the set of page ids that were cleaned.
   */
  async function removeReplacedText(pages) {
    const removed = new Set(), patched = new Map();
    const refCount = new Map();
    S.pages.forEach((p) => { const k = p.src + ':' + p.index; refCount.set(k, (refCount.get(k) || 0) + 1); });
    const jobs = new Map(); // src -> [{ page, boxes }]
    for (const p of pages) {
      const boxes = p.ann.filter((a) => a.run && a.coverU).map((a) => a.coverU);
      if (p.src < 0 || !boxes.length || refCount.get(p.src + ':' + p.index) > 1) continue; // duplicated pages keep the cover fallback
      if (!jobs.has(p.src)) jobs.set(p.src, []);
      jobs.get(p.src).push({ p, boxes });
    }
    if (jobs.size) {
      try {
        busy(true, 'Removing original text…');
        const mupdf = await loadMupdf();
        for (const [src, list] of jobs) {
          const doc = mupdf.Document.openDocument(S.sources[src].bytes, 'application/pdf').asPDF();
          for (const { p, boxes } of list) {
            const view = (await getPdfPage(src, p.index)).view; // [x0, y0, x1, y1] in PDF user space
            const page = doc.loadPage(p.index);
            const m = page.getTransform(); // PDF user space -> MuPDF page space
            const tf = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
            for (const b of boxes) {
              // unrotated top-left coords -> PDF user space -> MuPDF space
              const c1 = tf(view[0] + b.x, view[3] - b.y), c2 = tf(view[0] + b.x + b.w, view[3] - b.y - b.h);
              const annot = page.createAnnotation('Redact');
              annot.setRect([Math.min(c1[0], c2[0]), Math.min(c1[1], c2[1]), Math.max(c1[0], c2[0]), Math.max(c1[1], c2[1])]);
            }
            page.applyRedactions(false, mupdf.PDFPage.REDACT_IMAGE_NONE, mupdf.PDFPage.REDACT_LINE_ART_NONE, mupdf.PDFPage.REDACT_TEXT_REMOVE);
            removed.add(p.id);
          }
          patched.set(src, doc.saveToBuffer('compress').asUint8Array().slice());
          doc.destroy?.();
        }
      } catch (err) {
        console.warn('Text removal unavailable, using cover boxes instead:', err);
        removed.clear(); patched.clear();
        toast('Could not load the text engine (offline?) — edited text is covered instead of removed.', 5000);
      } finally { busy(true, 'Saving PDF…'); }
    }
    return { bytesFor: (src) => patched.get(src) || S.sources[src].bytes, removed };
  }

  async function drawAnn(out, page, a, H, getFont, embedImg) {
    const opacity = a.opacity ?? 1;
    if (a.type === 'text') {
      if (!a.text) return;
      const th = ((a.rot || 0) * Math.PI) / 180, sin = Math.sin(th), cos = Math.cos(th);
      const lines = a.text.split('\n'), font = await getFont(a), base = FONTS[a.font || 'helv'].base;
      let ok = true;
      try { lines.forEach((l) => font.encodeText(l)); } catch { ok = false; }
      if (ok) {
        lines.forEach((l, i) => {
          const d = (base + i * LINE_H) * a.size;
          page.drawText(l, { x: a.x + d * sin, y: H - a.y - d * cos, size: a.size, font, color: pdfColor(a.color), opacity, rotate: degrees(a.rot || 0) });
        });
      } else {
        const { url, w, h } = rasterizeText(a);
        page.drawImage(await embedImg(url), { x: a.x + h * sin, y: H - a.y - h * cos, width: w, height: h, opacity, rotate: degrees(a.rot || 0) });
      }
    } else if (a.type === 'draw' || a.type === 'line') {
      let pts = a.type === 'line' ? [[a.x1, a.y1], [a.x2, a.y2]] : a.points;
      if (pts.length === 1) pts = [pts[0], [pts[0][0] + 0.1, pts[0][1]]];
      let d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join(' ');
      if (a.type === 'line' && a.arrow) {
        const ang = Math.atan2(a.y2 - a.y1, a.x2 - a.x1), L = 6 + a.width * 3;
        const h1 = [a.x2 - L * Math.cos(ang - 0.45), a.y2 - L * Math.sin(ang - 0.45)], h2 = [a.x2 - L * Math.cos(ang + 0.45), a.y2 - L * Math.sin(ang + 0.45)];
        d += ` M${h1[0].toFixed(2)} ${h1[1].toFixed(2)} L${a.x2.toFixed(2)} ${a.y2.toFixed(2)} L${h2[0].toFixed(2)} ${h2[1].toFixed(2)}`;
      }
      page.drawSvgPath(d, { x: 0, y: H, borderColor: pdfColor(a.color), borderWidth: a.width, borderOpacity: opacity, borderLineCap: LineCapStyle.Round });
    } else if (a.type === 'rect') {
      const bw = a.width;
      page.drawRectangle({ x: a.x + bw / 2, y: H - a.y - a.h + bw / 2, width: Math.max(0, a.w - bw), height: Math.max(0, a.h - bw),
        borderColor: pdfColor(a.color), borderWidth: bw, borderOpacity: opacity, ...(a.fill ? { color: pdfColor(a.fill), opacity } : {}) });
    } else if (a.type === 'ellipse') {
      const bw = a.width;
      page.drawEllipse({ x: a.x + a.w / 2, y: H - a.y - a.h / 2, xScale: Math.max(0, a.w / 2 - bw / 2), yScale: Math.max(0, a.h / 2 - bw / 2),
        borderColor: pdfColor(a.color), borderWidth: bw, borderOpacity: opacity, ...(a.fill ? { color: pdfColor(a.fill), opacity } : {}) });
    } else if (a.type === 'highlight') {
      page.drawRectangle({ x: a.x, y: H - a.y - a.h, width: a.w, height: a.h, color: pdfColor(a.color), opacity, ...(PDFLib.BlendMode ? { blendMode: PDFLib.BlendMode.Multiply } : {}) });
    } else if (a.type === 'whiteout') {
      page.drawRectangle({ x: a.x, y: H - a.y - a.h, width: a.w, height: a.h, color: rgb(1, 1, 1) });
    } else if (a.type === 'image') {
      const img = await embedImg(a.src), r = a.imgRot || 0;
      const iw = r % 180 ? a.h : a.w, ih = r % 180 ? a.w : a.h, bx = a.x, by = H - a.y - a.h;
      const pl = { 0: [bx, by], 90: [bx, by + a.h], 180: [bx + a.w, by + a.h], 270: [bx + a.w, by] }[r];
      page.drawImage(img, { x: pl[0], y: pl[1], width: iw, height: ih, opacity, rotate: degrees(-r) });
    } else if (a.type === 'note') {
      const ctxp = out.context;
      const annot = ctxp.obj({
        Type: 'Annot', Subtype: 'Text', Rect: [a.x, H - a.y - 24, a.x + 24, H - a.y],
        Contents: PDFHexString.fromText(a.text || ''), T: PDFHexString.fromText('Comment'),
        Name: 'Comment', C: hexRgb(a.color), F: 4, Open: false,
      });
      page.node.addAnnot(ctxp.register(annot));
    }
  }

  async function withBusy(text, fn) {
    finishEditing(); busy(true, text);
    try { return await fn(); } catch (err) { console.error(err); toast('Error: ' + (err.message || err), 6000); } finally { busy(false); }
  }
  function download(bytes, name) {
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function exportPages(pages, name) {
    const bytes = await withBusy('Saving PDF…', () => buildPdf(pages));
    if (bytes) { download(bytes, name); toast('Downloaded ✓'); }
  }

  // ------------------------------------------------------------------ commands
  const CMDS = {
    export: () => (S.pages.length ? exportPages(S.pages, `${baseName()}-edited.pdf`) : toast('Open a PDF first.')),
    close: () => {
      if (S.pages.length && histIdx > 0 && !confirm('Close the document? Unsaved changes will be lost.')) return;
      S.sources = []; S.pages = []; S.sel = S.editing = null; S.checked.clear(); S.cur = 0;
      pdfPageCache.clear(); thumbCache.clear(); runCache.clear(); history.length = 0; histIdx = -1; updateUndo(); rebuild();
    },
    watermark: addWatermark,
    pagenums: addPageNumbers,
    blank: () => pageAction('blank', S.cur),
    extract: () => { const pg = S.pages.filter((p) => S.checked.has(p.id)); pg.length ? exportPages(pg, `${baseName()}-extract.pdf`) : toast('Tick page checkboxes in the Pages panel first.'); },
    deleteChecked: () => (S.checked.size ? deletePages([...S.checked]) : toast('Tick page checkboxes in the Pages panel first.')),
    split: async () => {
      if (!S.pages.length) return;
      await withBusy('Splitting…', async () => {
        for (let i = 0; i < S.pages.length; i++) { download(await buildPdf([S.pages[i]]), `${baseName()}-page-${i + 1}.pdf`); await new Promise((r) => setTimeout(r, 250)); }
      });
    },
  };
  document.querySelectorAll('[data-cmd]').forEach((b) => b.addEventListener('click', () => { CMDS[b.dataset.cmd](); document.activeElement.blur(); }));
  $('btnUndo').addEventListener('click', undo);
  $('btnRedo').addEventListener('click', redo);

  document.addEventListener('keydown', (e) => {
    const typing = !!S.editing || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    if (mod && k === 's') { e.preventDefault(); CMDS.export(); return; }
    if (mod && (k === '=' || k === '+')) { e.preventDefault(); setZoom(S.scale * 1.2); return; }
    if (mod && k === '-') { e.preventDefault(); setZoom(S.scale / 1.2); return; }
    if (typing) { if (e.key === 'Escape') { document.activeElement.blur(); finishEditing(); } return; }
    if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && k === 'y') { e.preventDefault(); redo(); return; }
    const a = annOf(S.sel);
    if ((e.key === 'Delete' || e.key === 'Backspace') && a) { e.preventDefault(); deleteSelected(); return; }
    if (a && e.key.startsWith('Arrow')) {
      const st = e.shiftKey ? 10 : 1;
      const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
      if (a.points) a.points = a.points.map(([x, y]) => [x + dx, y + dy]);
      else if (a.type === 'line') { a.x1 += dx; a.x2 += dx; a.y1 += dy; a.y2 += dy; }
      else { a.x += dx; a.y += dy; }
      renderOverlay(S.sel.pid); clearTimeout(drag?.t); clearTimeout(window._arrowSnap); window._arrowSnap = setTimeout(snapshot, 400);
      e.preventDefault(); return;
    }
    if (e.key === 'Escape') { if (S.sel) select(null); else setTool('select'); return; }
    if (mod) return;
    const map = { v: 'select', e: 'edittext', t: 'text', n: 'note', h: 'highlight', d: 'draw', r: 'rect', o: 'ellipse', l: 'line', w: 'whiteout' };
    if (map[k]) setTool(map[k]);
  });

  // ------------------------------------------------------------------ file inputs & drag-drop
  ['fileInput', 'fileInput2'].forEach((id) => $(id).addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; }));
  const isFileDrag = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  ['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => { if (!isFileDrag(e)) return; e.preventDefault(); docEl.classList.add('dragging'); }));
  ['dragleave', 'drop'].forEach((ev) => document.addEventListener(ev, (e) => {
    if (!isFileDrag(e)) return; e.preventDefault();
    if (ev === 'drop' || e.target === document.documentElement) docEl.classList.remove('dragging');
    if (ev === 'drop') addFiles(e.dataTransfer.files);
  }));
  window.addEventListener('beforeunload', (e) => { if (histIdx > 0) { e.preventDefault(); e.returnValue = ''; } });

  // ------------------------------------------------------------------ start
  updateUndo();
  rebuild();
  setTool('select');
  const mode = new URLSearchParams(location.search).get('tool');
  if (window.Handoff) Handoff.take().then(async (files) => {
    if (!files.length) return;
    await addFiles(files);
    if (mode === 'sign') openSign();
    else if (mode === 'annotate') setTool('highlight');
    else if (mode === 'edit') setTool('edittext');
  });
})();
