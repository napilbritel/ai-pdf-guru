/* AI PDF Guru — home page + single-purpose tool pages (all processing is client-side). */
(() => {
  'use strict';
  // PDF libraries are loaded only when a file is chosen, so pages open fast
  const BUILD = document.querySelector('meta[name="build"]')?.content || '';
  const MIN = (document.currentScript?.src || '').includes('/min/') ? '/min' : '';
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  const scripts = {};
  const loadScript = (src) => (scripts[src] ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = resolve;
    s.onerror = () => { delete scripts[src]; s.remove(); reject(new Error('Could not load a required component. Check your connection and try again.')); };
    document.head.appendChild(s);
  }));
  let PDFDocument, StandardFonts, rgb, degrees;
  const loadLibs = async () => {
    await Promise.all([
      loadScript(CDN + 'pdf.js/3.11.174/pdf.min.js'),
      loadScript(CDN + 'pdf-lib/1.17.1/pdf-lib.min.js'),
      loadScript(CDN + 'jszip/3.10.1/jszip.min.js'),
    ]);
    pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.js/3.11.174/pdf.worker.min.js';
    ({ PDFDocument, StandardFonts, rgb, degrees } = PDFLib);
  };
  const loadConvert = () => loadScript(MIN + '/convert.js' + (BUILD ? '?v=' + BUILD : ''));
  const loadExtra = () => loadScript(MIN + '/extra.js' + (BUILD ? '?v=' + BUILD : ''));
  const T = I18n.T;

  // ------------------------------------------------------------------ catalog
  const CATS = {
    edit: { name: 'Edit & Sign', color: 'var(--c-edit)' },
    organize: { name: 'Organize', color: 'var(--c-organize)' },
    optimize: { name: 'Optimize', color: 'var(--c-optimize)' },
    convertFrom: { name: 'Convert from PDF', color: 'var(--c-convert)' },
    convertTo: { name: 'Convert to PDF', color: 'var(--c-convert)' },
    security: { name: 'Protect & redact', color: 'var(--c-secure)' },
    media: { name: 'Image & video', color: 'var(--c-media)' },
  };
  const TOOLS = [
    { id: 'edit-pdf', cat: 'edit', icon: '✏️', name: 'Edit PDF', desc: 'Add text, images, shapes and drawings to any PDF.', editor: 'edit' },
    { id: 'sign-pdf', cat: 'edit', icon: '✍️', name: 'Sign PDF', desc: 'Draw your signature and place it anywhere on the page.', editor: 'sign' },
    { id: 'annotate-pdf', cat: 'edit', icon: '🖍️', name: 'Annotate PDF', desc: 'Highlight, underline, box and comment on documents.', editor: 'annotate' },
    { id: 'add-watermark', cat: 'edit', icon: '💧', name: 'Add Watermark', desc: 'Stamp text like “CONFIDENTIAL” across every page.', accept: 'pdf' },
    { id: 'add-page-numbers', cat: 'edit', icon: '#️⃣', name: 'Add Page Numbers', desc: 'Number your pages with the position and style you want.', accept: 'pdf' },

    { id: 'merge-pdf', cat: 'organize', icon: '🧩', name: 'Merge PDF', desc: 'Combine several PDFs into one file, in the order you choose.', accept: 'pdf', multi: true },
    { id: 'split-pdf', cat: 'organize', icon: '✂️', name: 'Split PDF', desc: 'Cut a PDF into single pages or custom page ranges.', accept: 'pdf' },
    { id: 'organize-pdf', cat: 'organize', icon: '🗂️', name: 'Organize PDF', desc: 'Drag pages to reorder, rotate, duplicate or remove them.', editor: 'organize' },
    { id: 'extract-pdf-pages', cat: 'organize', icon: '📑', name: 'Extract Pages', desc: 'Pick the pages you need and save them as a new PDF.', accept: 'pdf' },
    { id: 'delete-pdf-pages', cat: 'organize', icon: '🗑️', name: 'Delete Pages', desc: 'Remove unwanted pages from your document.', accept: 'pdf' },
    { id: 'rotate-pdf', cat: 'organize', icon: '🔄', name: 'Rotate PDF', desc: 'Turn individual pages or the whole document.', accept: 'pdf' },

    { id: 'compress-pdf', cat: 'optimize', icon: '🗜️', name: 'Compress PDF', desc: 'Make PDF files smaller so they are easy to email and upload.', accept: 'pdf' },
    { id: 'crop-pdf', cat: 'optimize', icon: '📐', name: 'Crop PDF', desc: 'Trim the margins of every page.', accept: 'pdf' },
    { id: 'compress-image', cat: 'optimize', icon: '🖼️', name: 'Compress Image', desc: 'Make JPG, PNG and WebP images smaller without visible quality loss.', accept: 'image', multi: true },
    { id: 'compress-video', cat: 'optimize', icon: '🎬', name: 'Compress Video', desc: 'Reduce the size of MP4, MOV and WebM videos to share or upload them.', accept: 'video' },
    { id: 'compress-office', cat: 'optimize', icon: '🗜️', name: 'Compress Word & PowerPoint', desc: 'Shrink DOCX, PPTX and XLSX files by optimising the pictures inside.', accept: 'office' },

    { id: 'pdf-to-word', cat: 'convertFrom', icon: '📘', name: 'PDF to Word', desc: 'Turn a PDF into an editable Word document (.docx).', accept: 'pdf' },
    { id: 'pdf-to-jpg', cat: 'convertFrom', icon: '🖼️', name: 'PDF to JPG', desc: 'Turn every page into a high-quality JPG image.', accept: 'pdf', format: 'jpeg' },
    { id: 'pdf-to-png', cat: 'convertFrom', icon: '🏞️', name: 'PDF to PNG', desc: 'Export pages as lossless PNG images.', accept: 'pdf', format: 'png' },
    { id: 'pdf-to-excel', cat: 'convertFrom', icon: '📗', name: 'PDF to Excel', desc: 'Pull tables out of a PDF into an Excel spreadsheet (.xlsx).', accept: 'pdf' },
    { id: 'pdf-to-pptx', cat: 'convertFrom', icon: '📙', name: 'PDF to PowerPoint', desc: 'Turn every page into a PowerPoint slide (.pptx).', accept: 'pdf' },
    { id: 'pdf-to-html', cat: 'convertFrom', icon: '🌐', name: 'PDF to HTML', desc: 'Publish a PDF as a web page with selectable text.', accept: 'pdf' },
    { id: 'pdf-to-epub', cat: 'convertFrom', icon: '📚', name: 'PDF to EPUB', desc: 'Make an e-book that reflows on phones and e-readers.', accept: 'pdf' },
    { id: 'ocr-pdf', cat: 'convertFrom', icon: '🔎', name: 'OCR PDF', desc: 'Recognise the text of scanned PDFs and make it searchable.', accept: 'pdf', extra: true },
    { id: 'pdf-to-text', cat: 'convertFrom', icon: '📝', name: 'PDF to Text', desc: 'Extract all the text from a PDF into a .txt file.', accept: 'pdf' },

    { id: 'word-to-pdf', cat: 'convertTo', icon: '📘', name: 'Word to PDF', desc: 'Convert .docx documents to PDF.', accept: 'docx' },
    { id: 'jpg-to-pdf', cat: 'convertTo', icon: '📷', name: 'JPG to PDF', desc: 'Convert photos and scans into a single PDF.', accept: 'image', multi: true },
    { id: 'png-to-pdf', cat: 'convertTo', icon: '🧾', name: 'PNG to PDF', desc: 'Turn PNG, WebP or GIF images into a PDF document.', accept: 'image', multi: true },
    { id: 'excel-to-pdf', cat: 'convertTo', icon: '📗', name: 'Excel to PDF', desc: 'Turn spreadsheets (.xlsx, .xls, .csv) into PDF.', accept: 'xlsx' },
    { id: 'pptx-to-pdf', cat: 'convertTo', icon: '📙', name: 'PowerPoint to PDF', desc: 'Convert .pptx slides to a PDF document.', accept: 'pptx' },
    { id: 'html-to-pdf', cat: 'convertTo', icon: '🌐', name: 'HTML to PDF', desc: 'Save an HTML file as a PDF document.', accept: 'html' },
    { id: 'epub-to-pdf', cat: 'convertTo', icon: '📚', name: 'EPUB to PDF', desc: 'Convert e-books to printable PDF pages.', accept: 'epub' },

    { id: 'protect-pdf', cat: 'security', icon: '🔒', name: 'Protect PDF', desc: 'Add a password so only the right people can open the PDF.', accept: 'pdf', extra: true },
    { id: 'unlock-pdf', cat: 'security', icon: '🔓', name: 'Unlock PDF', desc: 'Remove the password and restrictions from a PDF you can open.', accept: 'pdf', extra: true },
    { id: 'redact-pdf', cat: 'security', icon: '⬛', name: 'Redact PDF', desc: 'Black out private text and images so they are really removed.', accept: 'pdf', extra: true },
    { id: 'flatten-pdf', cat: 'security', icon: '🧱', name: 'Flatten PDF', desc: 'Lock form answers and comments into the page.', accept: 'pdf', extra: true },
    { id: 'grayscale-pdf', cat: 'optimize', icon: '🌓', name: 'Grayscale PDF', desc: 'Turn a colour PDF into black and white for printing.', accept: 'pdf', extra: true },

    { id: 'convert-image', cat: 'media', icon: '🔁', name: 'Convert Image', desc: 'Change images to JPG, PNG or WebP, many at once.', accept: 'image', multi: true, extra: true },
    { id: 'resize-image', cat: 'media', icon: '↔️', name: 'Resize Image', desc: 'Change the width and height of photos in pixels or percent.', accept: 'image', multi: true, extra: true },
    { id: 'video-to-mp3', cat: 'media', icon: '🎵', name: 'Video to MP3', desc: 'Extract the sound of a video as an MP3 or WAV file.', accept: 'video', extra: true },
    { id: 'video-to-gif', cat: 'media', icon: '🎞️', name: 'Video to GIF', desc: 'Turn a short part of a video into an animated GIF.', accept: 'video', extra: true },
  ];
  // file types each tool accepts
  const TYPES = {
    pdf: { accept: 'application/pdf,.pdf', ext: /\.pdf$/i, label: 'PDF' },
    image: { accept: 'image/*', ext: /\.(jpe?g|png|gif|webp|bmp)$/i, label: 'images' },
    docx: { accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: /\.docx$/i, label: 'Word file' },
    xlsx: { accept: '.xlsx,.xls,.ods,.csv', ext: /\.(xlsx|xlsm|xls|ods|csv)$/i, label: 'spreadsheet' },
    pptx: { accept: '.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation', ext: /\.pptx$/i, label: 'PowerPoint file' },
    html: { accept: '.html,.htm,text/html', ext: /\.html?$/i, label: 'HTML file' },
    epub: { accept: '.epub,application/epub+zip', ext: /\.epub$/i, label: 'EPUB e-book' },
    video: { accept: 'video/*,.mp4,.mov,.m4v,.webm,.mkv', ext: /\.(mp4|mov|m4v|webm|mkv|ogv)$/i, label: 'video' },
    office: { accept: '.docx,.pptx,.xlsx', ext: /\.(docx|pptx|xlsx)$/i, label: 'Word, PowerPoint or Excel file' },
  };
  // names and descriptions in the page language
  Object.entries(CATS).forEach(([k, c]) => { c.name = I18n.cat(k) || c.name; });
  TOOLS.forEach((t) => { const x = I18n.tool(t.id); if (x) { t.name = x.name || t.name; t.desc = x.desc || t.desc; } });
  const byId = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

  // ------------------------------------------------------------------ helpers
  const app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtSize = (b) => (b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB');
  const stem = (name) => name.replace(/\.[^.]+$/, '');
  const toast = (msg, ms = 3000) => {
    const t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms);
  };
  const readBytes = async (file) => new Uint8Array(await file.arrayBuffer());
  const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
  const isImg = (f) => f.type.startsWith('image/');
  const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const canvasBlob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));
  const pdfBlob = (bytes) => new Blob([bytes], { type: 'application/pdf' });
  const loadLib = async (file) => PDFDocument.load(await readBytes(file), { ignoreEncryption: true });
  const loadJs = async (file) => pdfjsLib.getDocument({ data: await readBytes(file) }).promise;

  async function renderPageToCanvas(doc, n, scale, extraRot = 0) {
    const page = await doc.getPage(n);
    const vp = page.getViewport({ scale, rotation: (page.rotate + extraRot) % 360 });
    const c = document.createElement('canvas');
    c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return c;
  }
  async function thumbFor(doc, n, max = 160) {
    const page = await doc.getPage(n);
    const v = page.getViewport({ scale: 1 });
    return renderPageToCanvas(doc, n, (max * 1.5) / Math.max(v.width, v.height));
  }

  /** Parse "1-3, 5, 8-" into arrays of 0-based page indices. */
  function parseRanges(str, total) {
    const out = [];
    for (const part of str.split(',').map((s) => s.trim()).filter(Boolean)) {
      const m = part.match(/^(\d*)\s*-\s*(\d*)$/) || part.match(/^(\d+)$/);
      if (!m) throw new Error(`“${part}” is not a valid range`);
      let a, b;
      if (m.length === 2) a = b = +m[1];
      else { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : total; }
      if (a < 1 || b > total || a > b) throw new Error(`Range “${part}” is outside 1–${total}`);
      out.push(Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i));
    }
    if (!out.length) throw new Error('Enter at least one page range');
    return out;
  }

  // Map a point given in *visual* coordinates (as the page is displayed, origin bottom-left)
  // to the page's unrotated user space.
  function visualFrame(page) {
    const { x: ox, y: oy, width: w, height: h } = page.getMediaBox();
    const r = ((page.getRotation().angle % 360) + 360) % 360;
    const vw = r % 180 ? h : w, vh = r % 180 ? w : h;
    const map = (vx, vy) => {
      const [x, y] = { 0: [vx, vy], 90: [w - vy, vx], 180: [w - vx, h - vy], 270: [vy, h - vx] }[r];
      return [x + ox, y + oy];
    };
    return { vw, vh, r, map };
  }

  /** Draw text upright as displayed; falls back to a rendered image for non-Latin scripts (e.g. Arabic). */
  async function drawVisualText(doc, page, font, text, { vx, vy, size, color = '#000000', opacity = 1, angle = 0 }) {
    const f = visualFrame(page);
    const [x, y] = f.map(vx, vy);
    const rot = degrees(angle + f.r);
    const n = parseInt(color.slice(1), 16);
    const col = rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    try {
      font.encodeText(text);
      page.drawText(text, { x, y, size, font, color: col, opacity, rotate: rot });
    } catch {
      const k = 4, c = document.createElement('canvas'), ctx = c.getContext('2d');
      ctx.font = `${size * k}px Arial, sans-serif`;
      const w = ctx.measureText(text).width;
      c.width = Math.ceil(w) + 4; c.height = Math.ceil(size * k * 1.3);
      ctx.font = `${size * k}px Arial, sans-serif`; ctx.fillStyle = color;
      ctx.fillText(text, 2, size * k);
      const png = await doc.embedPng(await (await canvasBlob(c, 'image/png')).arrayBuffer());
      // image bottom sits ~0.3em below the baseline
      const d = 0.3 * size, a = ((angle + f.r) * Math.PI) / 180;
      page.drawImage(png, { x: x + d * Math.sin(a), y: y - d * Math.cos(a), width: c.width / k, height: c.height / k, opacity, rotate: rot });
    }
  }
  function textWidth(font, text, size) {
    try { return font.widthOfTextAtSize(text, size); }
    catch { const ctx = document.createElement('canvas').getContext('2d'); ctx.font = `${size}px Arial`; return ctx.measureText(text).width; }
  }

  async function zipBlobs(items) {
    const zip = new JSZip();
    items.forEach(({ name, blob }) => zip.file(name, blob));
    return zip.generateAsync({ type: 'blob' });
  }

  // ------------------------------------------------------------------ tool implementations
  // Each tool: { view(ctx) -> renders into ctx.main / ctx.side ; run(ctx) -> {blob, name, note?} }
  const pageGridTool = (mode) => ({
    async view(ctx) {
      const doc = ctx.js = await loadJs(ctx.files[0]);
      ctx.pages = Array.from({ length: doc.numPages }, () => ({ sel: false, rot: 0 }));
      const tools = mode === 'rotate'
        ? `<button class="btn btn-ghost" data-g="rl">⟲ Rotate all left</button><button class="btn btn-ghost" data-g="rr">⟳ Rotate all right</button><button class="btn btn-ghost" data-g="reset">Reset</button>`
        : `<button class="btn btn-ghost" data-g="all">Select all</button><button class="btn btn-ghost" data-g="none">Clear</button><button class="btn btn-ghost" data-g="odd">Odd pages</button><button class="btn btn-ghost" data-g="even">Even pages</button>`;
      ctx.main.innerHTML = `<div class="grid-tools">${tools}</div><div class="page-grid"></div>`;
      const grid = ctx.main.querySelector('.page-grid');
      const cells = ctx.pages.map((p, i) => {
        const el = document.createElement('div');
        el.className = 'pg' + (mode === 'delete' ? ' del' : '');
        el.innerHTML = `<span class="badge">${mode === 'delete' ? '✕' : '✓'}</span><div class="pg-img"></div><div class="n">Page ${i + 1}</div>`;
        el.onclick = () => {
          if (mode === 'rotate') { p.rot = (p.rot + 90) % 360; } else p.sel = !p.sel;
          sync();
        };
        grid.appendChild(el);
        return el;
      });
      const sync = () => {
        cells.forEach((el, i) => {
          const p = ctx.pages[i];
          el.classList.toggle('sel', mode === 'rotate' ? p.rot !== 0 : p.sel);
          const img = el.querySelector('canvas'); if (img) img.style.transform = `rotate(${p.rot}deg)`;
        });
        ctx.update?.();
      };
      ctx.main.querySelector('.grid-tools').onclick = (e) => {
        const g = e.target.dataset.g; if (!g) return;
        ctx.pages.forEach((p, i) => {
          if (g === 'all') p.sel = true; if (g === 'none') p.sel = false;
          if (g === 'odd') p.sel = i % 2 === 0; if (g === 'even') p.sel = i % 2 === 1;
          if (g === 'rl') p.rot = (p.rot + 270) % 360; if (g === 'rr') p.rot = (p.rot + 90) % 360; if (g === 'reset') p.rot = 0;
        });
        sync();
      };
      // lazy thumbnails
      (async () => { for (let i = 0; i < cells.length; i++) { if (!cells[i].isConnected) return; cells[i].querySelector('.pg-img').appendChild(await thumbFor(doc, i + 1)); } sync(); })();
    },
  });

  const IMPL = {
    'merge-pdf': {
      side: () => `<p class="hint">Use the arrows to set the order. Files are merged top to bottom.</p>`,
      view: fileListView,
      async run(ctx, progress) {
        if (ctx.files.length < 2) throw new Error('Add at least two PDF files to merge.');
        const out = await PDFDocument.create();
        for (let i = 0; i < ctx.files.length; i++) {
          const src = await loadLib(ctx.files[i]);
          (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
          progress((i + 1) / ctx.files.length);
        }
        return { blob: pdfBlob(await out.save()), name: 'merged.pdf' };
      },
    },

    'split-pdf': {
      side: () => `
        <div class="field"><span class="label">Split mode</span>
          <label class="choice"><input type="radio" name="mode" value="all" checked><span><b>Every page</b><small>One PDF per page</small></span></label>
          <label class="choice"><input type="radio" name="mode" value="ranges"><span><b>Custom ranges</b><small>e.g. 1-3, 4-6, 7-</small></span></label>
          <label class="choice"><input type="radio" name="mode" value="every"><span><b>Every N pages</b><small>Fixed-size chunks</small></span></label>
        </div>
        <div class="field" data-show="ranges" hidden><label>Ranges</label><input type="text" id="ranges" placeholder="1-3, 4-6, 7-"></div>
        <div class="field" data-show="every" hidden><label>Pages per file</label><input type="number" id="everyN" value="2" min="1"></div>`,
      view: previewView,
      bind(ctx) {
        ctx.side.querySelectorAll('input[name=mode]').forEach((r) => (r.onchange = () => {
          ctx.side.querySelectorAll('[data-show]').forEach((el) => (el.hidden = el.dataset.show !== r.value));
        }));
      },
      async run(ctx, progress) {
        const src = await loadLib(ctx.files[0]);
        const total = src.getPageCount();
        const mode = ctx.side.querySelector('input[name=mode]:checked').value;
        let groups;
        if (mode === 'all') groups = src.getPageIndices().map((i) => [i]);
        else if (mode === 'ranges') groups = parseRanges(ctx.side.querySelector('#ranges').value, total);
        else {
          const n = Math.max(1, +ctx.side.querySelector('#everyN').value || 1);
          groups = []; for (let i = 0; i < total; i += n) groups.push(src.getPageIndices().slice(i, i + n));
        }
        const base = stem(ctx.files[0].name), items = [];
        for (let g = 0; g < groups.length; g++) {
          const out = await PDFDocument.create();
          (await out.copyPages(src, groups[g])).forEach((p) => out.addPage(p));
          const label = groups[g].length === 1 ? groups[g][0] + 1 : `${groups[g][0] + 1}-${groups[g].at(-1) + 1}`;
          items.push({ name: `${base}-${label}.pdf`, blob: pdfBlob(await out.save()) });
          progress((g + 1) / groups.length);
        }
        if (items.length === 1) return items[0];
        return { blob: await zipBlobs(items), name: `${base}-split.zip`, note: `${items.length} PDF files in a ZIP archive` };
      },
    },

    'extract-pdf-pages': {
      ...pageGridTool('extract'),
      side: () => `<p class="hint">Click the pages you want to keep.</p><div class="field"><label class="choice"><input type="checkbox" id="separate"><span><b>Save each page as a separate file</b></span></label></div>`,
      label: (ctx) => { const n = ctx.pages?.filter((p) => p.sel).length || 0; return n ? `Extract ${n} page${n > 1 ? 's' : ''}` : 'Select pages'; },
      async run(ctx) {
        const idx = ctx.pages.map((p, i) => (p.sel ? i : -1)).filter((i) => i >= 0);
        if (!idx.length) throw new Error('Select at least one page.');
        const src = await loadLib(ctx.files[0]), base = stem(ctx.files[0].name);
        if (ctx.side.querySelector('#separate').checked && idx.length > 1) {
          const items = [];
          for (const i of idx) { const o = await PDFDocument.create(); o.addPage((await o.copyPages(src, [i]))[0]); items.push({ name: `${base}-page-${i + 1}.pdf`, blob: pdfBlob(await o.save()) }); }
          return { blob: await zipBlobs(items), name: `${base}-pages.zip` };
        }
        const out = await PDFDocument.create();
        (await out.copyPages(src, idx)).forEach((p) => out.addPage(p));
        return { blob: pdfBlob(await out.save()), name: `${base}-extracted.pdf` };
      },
    },

    'delete-pdf-pages': {
      ...pageGridTool('delete'),
      side: () => `<p class="hint">Click the pages you want to remove. They will be marked in red.</p>`,
      label: (ctx) => { const n = ctx.pages?.filter((p) => p.sel).length || 0; return n ? `Delete ${n} page${n > 1 ? 's' : ''}` : 'Select pages'; },
      async run(ctx) {
        const keep = ctx.pages.map((p, i) => (p.sel ? -1 : i)).filter((i) => i >= 0);
        if (keep.length === ctx.pages.length) throw new Error('Select at least one page to delete.');
        if (!keep.length) throw new Error('You cannot delete every page.');
        const src = await loadLib(ctx.files[0]), out = await PDFDocument.create();
        (await out.copyPages(src, keep)).forEach((p) => out.addPage(p));
        return { blob: pdfBlob(await out.save()), name: `${stem(ctx.files[0].name)}-edited.pdf` };
      },
    },

    'rotate-pdf': {
      ...pageGridTool('rotate'),
      side: () => `<p class="hint">Click a page to rotate it 90° clockwise, or use the buttons to rotate all pages.</p>`,
      async run(ctx) {
        if (!ctx.pages.some((p) => p.rot)) throw new Error('Rotate at least one page first.');
        const doc = await loadLib(ctx.files[0]);
        doc.getPages().forEach((p, i) => p.setRotation(degrees((p.getRotation().angle + ctx.pages[i].rot) % 360)));
        return { blob: pdfBlob(await doc.save()), name: `${stem(ctx.files[0].name)}-rotated.pdf` };
      },
    },

    'compress-image': {
      side: () => `
        <div class="field"><span class="label">Quality</span>
          <label class="choice"><input type="radio" name="iq" value="0.85"><span><b>High</b><small>Looks the same, smaller file</small></span></label>
          <label class="choice"><input type="radio" name="iq" value="0.72" checked><span><b>Recommended</b><small>Best balance of size and quality</small></span></label>
          <label class="choice"><input type="radio" name="iq" value="0.55"><span><b>Smallest</b><small>For web pages and messages</small></span></label>
        </div>
        <div class="field"><label>Maximum size</label><select id="imax"><option value="0">Keep original size</option><option value="2560">2560 px</option><option value="1920" selected>1920 px (Full HD)</option><option value="1280">1280 px</option><option value="800">800 px</option></select></div>
        <div class="field"><label>Format</label><select id="ifmt"><option value="auto" selected>Automatic (JPG, or WebP for transparent images)</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>`,
      view: fileListView,
      async run(ctx, progress) {
        const q = +ctx.side.querySelector('input[name=iq]:checked').value, max = +ctx.side.querySelector('#imax').value, fmt = ctx.side.querySelector('#ifmt').value;
        const items = [], used = new Set(); let before = 0, after = 0;
        for (let i = 0; i < ctx.files.length; i++) {
          const f = ctx.files[i]; before += f.size;
          const url = URL.createObjectURL(f); let img;
          try { img = await loadImage(url); } catch { throw new Error(`Could not open ${f.name}.`); } finally { URL.revokeObjectURL(url); }
          let w = img.naturalWidth, h = img.naturalHeight;
          if (max && Math.max(w, h) > max) { const k = max / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
          let type = fmt;
          if (fmt === 'auto') type = f.type !== 'image/jpeg' && hasAlpha(g, w, h) ? 'image/webp' : 'image/jpeg';
          if (type === 'image/jpeg') { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
          let blob = await canvasBlob(c, type, q);
          if (!blob || blob.type !== type) blob = await canvasBlob(c, 'image/png'); // this browser cannot write WebP
          c.width = c.height = 0;
          let name;
          if (blob.size >= f.size && w === img.naturalWidth) { blob = f; name = f.name; }
          else name = `${stem(f.name)}-compressed.${{ 'image/jpeg': 'jpg', 'image/webp': 'webp' }[blob.type] || 'png'}`;
          while (used.has(name)) name = name.replace(/(\.[^.]+)$/, '-1$1');
          used.add(name); after += blob.size; items.push({ name, blob });
          progress((i + 1) / ctx.files.length);
        }
        const note = `${fmtSize(before)} → ${fmtSize(after)} (−${Math.max(0, Math.round((1 - after / before) * 100))}%)`;
        if (items.length === 1) return { ...items[0], note };
        return { blob: await zipBlobs(items), name: 'compressed-images.zip', note: `${items.length} images · ${note}` };
      },
    },
    'compress-video': {
      side: () => `
        <div class="field"><span class="label">Quality</span>
          <label class="choice"><input type="radio" name="vq" value="5000000"><span><b>High</b><small>About 5 Mbit/s · for big screens</small></span></label>
          <label class="choice"><input type="radio" name="vq" value="2500000" checked><span><b>Recommended</b><small>About 2.5 Mbit/s · sharp on phones and laptops</small></span></label>
          <label class="choice"><input type="radio" name="vq" value="1000000"><span><b>Smallest</b><small>About 1 Mbit/s · for messages and email</small></span></label>
        </div>
        <div class="field"><label>Resolution</label><select id="vres"><option value="0">Keep original</option><option value="1080">1080p</option><option value="720" selected>720p</option><option value="480">480p</option></select></div>
        <p class="hint">The video is re-encoded in real time: a 2-minute video takes about 2 minutes. Keep this tab open and visible until it is done.</p>`,
      view: videoView,
      async run(ctx, progress) {
        const file = ctx.files[0];
        if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) throw new Error('This browser cannot compress videos. Try the latest Chrome, Edge, Firefox or Safari.');
        const bps = +ctx.side.querySelector('input[name=vq]:checked').value, maxH = +ctx.side.querySelector('#vres').value;
        const v = document.createElement('video');
        v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
        await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('Your browser cannot play this video format. Try MP4 or WebM.')); });
        let w = v.videoWidth, h = v.videoHeight;
        if (maxH && h > maxH) { w = Math.round((w * maxH) / h / 2) * 2; h = maxH; }
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d');
        const stream = c.captureStream(30);
        let actx = null;
        try { // sound goes through Web Audio into the recording only (nothing plays out loud)
          actx = new (window.AudioContext || window.webkitAudioContext)();
          const dst = actx.createMediaStreamDestination();
          actx.createMediaElementSource(v).connect(dst);
          dst.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
          await actx.resume();
        } catch { v.muted = true; }
        const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
          .find((t) => MediaRecorder.isTypeSupported(t)) || '';
        const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: bps, audioBitsPerSecond: 128000 });
        const chunks = [];
        rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        const stopped = new Promise((res) => { rec.onstop = res; });
        let done = false;
        const frame = () => {
          if (done) return;
          g.drawImage(v, 0, 0, w, h);
          if (isFinite(v.duration) && v.duration) progress(Math.min(0.99, v.currentTime / v.duration));
          v.requestVideoFrameCallback ? v.requestVideoFrameCallback(frame) : requestAnimationFrame(frame);
        };
        const ended = new Promise((res, rej) => { v.onended = res; v.onerror = () => rej(new Error('The video stopped playing. Try another file or browser.')); });
        rec.start(1000);
        try { await v.play(); } catch { throw new Error('The video could not be played. Click the button again.'); }
        frame();
        try { await ended; } finally { done = true; if (rec.state !== 'inactive') rec.stop(); await stopped; actx?.close(); URL.revokeObjectURL(v.src); }
        const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
        const blob = new Blob(chunks, { type });
        if (blob.size >= file.size) return { blob: file, name: file.name, note: `This video is already well compressed (${fmtSize(file.size)}). Try a lower quality or resolution.` };
        return { blob, name: `${stem(file.name)}-compressed.${type.includes('mp4') ? 'mp4' : 'webm'}`, note: `${fmtSize(file.size)} → ${fmtSize(blob.size)} (−${Math.round((1 - blob.size / file.size) * 100)}%)` };
      },
    },
    'compress-office': {
      side: () => `
        <div class="field"><span class="label">Compression level</span>
          <label class="choice"><input type="radio" name="oq" value="1600,0.78" checked><span><b>Recommended</b><small>Pictures up to 1600 px · good quality</small></span></label>
          <label class="choice"><input type="radio" name="oq" value="1024,0.6"><span><b>Strong</b><small>Pictures up to 1024 px · smallest file</small></span></label>
        </div>
        <p class="hint">Only the pictures inside the file are optimised. Text, tables, slides and layout are not changed.</p>`,
      view: async (ctx) => {
        const f = ctx.files[0];
        ctx.main.innerHTML = `<div class="file-row"><span style="font-size:26px">📎</span><div class="meta"><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></div>
          <button class="icon-btn" data-act="change" title="Choose another file">↺</button></div>`;
        ctx.main.querySelector('[data-act=change]').onclick = () => ctx.restart();
      },
      async run(ctx, progress) {
        const f = ctx.files[0];
        const [max, q] = ctx.side.querySelector('input[name=oq]:checked').value.split(',').map(Number);
        let zip;
        try { zip = await JSZip.loadAsync(await f.arrayBuffer()); } catch { throw new Error('This file could not be opened. Is it a valid .docx, .pptx or .xlsx file?'); }
        const media = Object.values(zip.files).filter((z) => !z.dir && /^(word|ppt|xl)\/media\/[^/]+\.(jpe?g|png)$/i.test(z.name));
        for (let i = 0; i < media.length; i++) {
          const z = media[i], jpg = /\.jpe?g$/i.test(z.name);
          const data = await z.async('uint8array');
          const url = URL.createObjectURL(new Blob([data], { type: jpg ? 'image/jpeg' : 'image/png' }));
          try {
            const img = await loadImage(url);
            let w = img.naturalWidth, h = img.naturalHeight;
            const k = Math.min(1, max / Math.max(w, h));
            if (!jpg && k === 1) continue; // PNG at full size: re-encoding would not help
            w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
            const c = document.createElement('canvas'); c.width = w; c.height = h;
            const g = c.getContext('2d');
            if (jpg) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
            g.drawImage(img, 0, 0, w, h);
            const out = await canvasBlob(c, jpg ? 'image/jpeg' : 'image/png', q);
            c.width = c.height = 0;
            if (out && out.size < data.length) zip.file(z.name, out);
          } catch { /* keep the original picture */ } finally { URL.revokeObjectURL(url); progress((i + 1) / (media.length + 1)); }
        }
        const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 9 }, mimeType: f.type || 'application/octet-stream' });
        if (blob.size >= f.size) return { blob: f, name: f.name, note: `This file is already well optimised (${fmtSize(f.size)}). Most of its size is not pictures.` };
        return { blob, name: `${stem(f.name)}-compressed.${f.name.split('.').pop().toLowerCase()}`, note: `${fmtSize(f.size)} → ${fmtSize(blob.size)} (−${Math.round((1 - blob.size / f.size) * 100)}%)` };
      },
    },
    'compress-pdf': {
      side: () => `
        <div class="field"><span class="label">Compression level</span>
          <label class="choice"><input type="radio" name="lvl" value="basic"><span><b>Basic</b><small>Lossless clean-up · keeps text selectable</small></span></label>
          <label class="choice"><input type="radio" name="lvl" value="medium" checked><span><b>Recommended</b><small>Good quality, much smaller (150 dpi)</small></span></label>
          <label class="choice"><input type="radio" name="lvl" value="strong"><span><b>Strong</b><small>Smallest file, lower quality (96 dpi)</small></span></label>
        </div>
        <p class="hint">Recommended and Strong turn pages into images, so text is no longer selectable.</p>`,
      view: previewView,
      async run(ctx, progress) {
        const file = ctx.files[0], lvl = ctx.side.querySelector('input[name=lvl]:checked').value;
        let bytes;
        if (lvl === 'basic') {
          const doc = await loadLib(file);
          bytes = await doc.save({ useObjectStreams: true });
        } else {
          const [dpi, q] = lvl === 'medium' ? [150, 0.7] : [96, 0.5];
          const js = await loadJs(file), out = await PDFDocument.create();
          for (let i = 1; i <= js.numPages; i++) {
            const page = await js.getPage(i), v = page.getViewport({ scale: 1 });
            const c = await renderPageToCanvas(js, i, dpi / 72);
            const img = await out.embedJpg(await (await canvasBlob(c, 'image/jpeg', q)).arrayBuffer());
            out.addPage([v.width, v.height]).drawImage(img, { x: 0, y: 0, width: v.width, height: v.height });
            c.width = c.height = 0;
            progress(i / js.numPages);
          }
          bytes = await out.save();
        }
        const before = file.size, after = bytes.length;
        if (after >= before) {
          return { blob: file, name: file.name, note: `This file is already well optimized (${fmtSize(before)}). Try a stronger level.` };
        }
        return { blob: pdfBlob(bytes), name: `${stem(file.name)}-compressed.pdf`, note: `${fmtSize(before)} → ${fmtSize(after)} (−${Math.round((1 - after / before) * 100)}%)` };
      },
    },

    'crop-pdf': {
      side: () => `
        <div class="field"><label>Margin to remove (mm)</label>
          <div class="row"><input type="number" id="mt" value="10" min="0" title="Top"><input type="number" id="mr" value="10" min="0" title="Right"><input type="number" id="mb" value="10" min="0" title="Bottom"><input type="number" id="ml" value="10" min="0" title="Left"></div>
          <p class="hint">Top · Right · Bottom · Left, as the page is displayed.</p>
        </div>`,
      view: previewView,
      async run(ctx) {
        const mm = (id) => (Math.max(0, +ctx.side.querySelector('#' + id).value || 0) * 72) / 25.4;
        const [t, r, b, l] = ['mt', 'mr', 'mb', 'ml'].map(mm);
        const doc = await loadLib(ctx.files[0]);
        for (const page of doc.getPages()) {
          const f = visualFrame(page);
          if (l + r >= f.vw - 10 || t + b >= f.vh - 10) throw new Error('Margins are larger than the page.');
          const [x1, y1] = f.map(l, b), [x2, y2] = f.map(f.vw - r, f.vh - t);
          const box = [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)];
          page.setCropBox(...box); page.setMediaBox(...box);
        }
        return { blob: pdfBlob(await doc.save()), name: `${stem(ctx.files[0].name)}-cropped.pdf` };
      },
    },

    'add-watermark': {
      side: () => `
        <div class="field"><label>Watermark text</label><input type="text" id="wmText" value="CONFIDENTIAL"></div>
        <div class="field"><label>Font size</label><input type="number" id="wmSize" value="60" min="6" max="300"></div>
        <div class="field"><label>Position</label><select id="wmPos"><option value="diag">Diagonal, centred</option><option value="center">Centred</option><option value="top">Top</option><option value="bottom">Bottom</option></select></div>
        <div class="field"><label>Opacity</label><select id="wmOp"><option value="0.15">Light</option><option value="0.3" selected>Medium</option><option value="0.6">Strong</option></select></div>
        <div class="field"><label>Color</label><input type="color" id="wmColor" value="#9ca3af"></div>`,
      view: previewView,
      async run(ctx, progress) {
        const q = (id) => ctx.side.querySelector('#' + id).value;
        const text = q('wmText').trim(); if (!text) throw new Error('Enter the watermark text.');
        const size = +q('wmSize') || 60, pos = q('wmPos'), opacity = +q('wmOp'), color = q('wmColor');
        const doc = await loadLib(ctx.files[0]), font = await doc.embedFont(StandardFonts.HelveticaBold);
        const pages = doc.getPages();
        for (let i = 0; i < pages.length; i++) {
          const page = pages[i], { vw, vh } = visualFrame(page);
          const tw = textWidth(font, text, size);
          const angle = pos === 'diag' ? Math.atan2(vh, vw) * 180 / Math.PI : 0;
          const a = angle * Math.PI / 180, hw = tw / 2, hh = size * 0.35;
          const cy = pos === 'top' ? vh - size * 1.2 : pos === 'bottom' ? size * 0.8 : vh / 2;
          const vx = vw / 2 - (hw * Math.cos(a) - hh * Math.sin(a));
          const vy = cy - (hw * Math.sin(a) + hh * Math.cos(a));
          await drawVisualText(doc, page, font, text, { vx, vy, size, color, opacity, angle });
          progress((i + 1) / pages.length);
        }
        return { blob: pdfBlob(await doc.save()), name: `${stem(ctx.files[0].name)}-watermarked.pdf` };
      },
    },

    'add-page-numbers': {
      side: () => `
        <div class="field"><label>Position</label><select id="pnPos">
          <option value="bc">Bottom centre</option><option value="br">Bottom right</option><option value="bl">Bottom left</option>
          <option value="tc">Top centre</option><option value="tr">Top right</option><option value="tl">Top left</option></select></div>
        <div class="field"><label>Format</label><select id="pnFmt">
          <option value="{n}">1</option><option value="{n} / {total}">1 / 10</option><option value="Page {n}">Page 1</option><option value="Page {n} of {total}">Page 1 of 10</option><option value="- {n} -">- 1 -</option></select></div>
        <div class="field"><label>Start at</label><input type="number" id="pnStart" value="1" min="0"></div>
        <div class="field"><label>Skip first page</label><select id="pnSkip"><option value="0">No</option><option value="1">Yes (cover page)</option></select></div>
        <div class="field"><label>Font size</label><input type="number" id="pnSize" value="11" min="6" max="48"></div>`,
      view: previewView,
      async run(ctx) {
        const q = (id) => ctx.side.querySelector('#' + id).value;
        const pos = q('pnPos'), fmt = q('pnFmt'), start = +q('pnStart') || 0, skip = +q('pnSkip'), size = +q('pnSize') || 11;
        const doc = await loadLib(ctx.files[0]), font = await doc.embedFont(StandardFonts.Helvetica);
        const pages = doc.getPages(), total = pages.length - skip + start - 1;
        for (let i = skip; i < pages.length; i++) {
          const page = pages[i];
          const text = fmt.replace('{n}', i - skip + start).replace('{total}', total);
          const { vw, vh } = visualFrame(page), tw = font.widthOfTextAtSize(text, size), m = 28;
          const vx = pos[1] === 'c' ? (vw - tw) / 2 : pos[1] === 'r' ? vw - m - tw : m;
          const vy = pos[0] === 'b' ? m - size * 0.3 : vh - m - size * 0.7;
          await drawVisualText(doc, page, font, text, { vx, vy, size, color: '#333333' });
        }
        return { blob: pdfBlob(await doc.save()), name: `${stem(ctx.files[0].name)}-numbered.pdf` };
      },
    },

    'pdf-to-jpg': pdfToImages('jpeg'),
    'pdf-to-png': pdfToImages('png'),
    'jpg-to-pdf': imagesToPdf(),
    'png-to-pdf': imagesToPdf(),

    'pdf-to-text': {
      side: () => `<p class="hint">Works with PDFs that contain real text. Scanned documents (pictures of text) need OCR.</p>`,
      view: previewView,
      async run(ctx, progress) {
        const js = await loadJs(ctx.files[0]); const parts = [];
        for (let i = 1; i <= js.numPages; i++) {
          const tc = await (await js.getPage(i)).getTextContent();
          let line = '', lastY = null; const lines = [];
          for (const it of tc.items) {
            const y = Math.round(it.transform[5]);
            if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ''; }
            line += it.str + (it.hasEOL ? '' : ''); lastY = y;
            if (it.hasEOL) { lines.push(line); line = ''; lastY = null; }
          }
          if (line) lines.push(line);
          parts.push(`--- Page ${i} ---\n` + lines.join('\n'));
          progress(i / js.numPages);
        }
        const txt = parts.join('\n\n');
        if (!txt.replace(/--- Page \d+ ---/g, '').trim()) throw new Error('No text found — this PDF is probably a scan.');
        return { blob: new Blob([txt], { type: 'text/plain;charset=utf-8' }), name: `${stem(ctx.files[0].name)}.txt` };
      },
    },
  };

  function pdfToImages(fmt) {
    return {
      side: () => `
        <div class="field"><span class="label">Image quality</span>
          <label class="choice"><input type="radio" name="dpi" value="96"><span><b>Screen</b><small>96 dpi · small files</small></span></label>
          <label class="choice"><input type="radio" name="dpi" value="150" checked><span><b>High</b><small>150 dpi · recommended</small></span></label>
          <label class="choice"><input type="radio" name="dpi" value="300"><span><b>Print</b><small>300 dpi · large files</small></span></label>
        </div>`,
      view: previewView,
      async run(ctx, progress) {
        const dpi = +ctx.side.querySelector('input[name=dpi]:checked').value;
        const js = await loadJs(ctx.files[0]), base = stem(ctx.files[0].name), ext = fmt === 'png' ? 'png' : 'jpg', items = [];
        for (let i = 1; i <= js.numPages; i++) {
          const c = await renderPageToCanvas(js, i, dpi / 72);
          items.push({ name: `${base}-page-${i}.${ext}`, blob: await canvasBlob(c, 'image/' + fmt, 0.92) });
          c.width = c.height = 0;
          progress(i / js.numPages);
        }
        if (items.length === 1) return items[0];
        return { blob: await zipBlobs(items), name: `${base}-${ext}.zip`, note: `${items.length} images in a ZIP archive` };
      },
    };
  }

  function imagesToPdf() {
    return {
      side: () => `
        <div class="field"><label>Page size</label><select id="ps"><option value="fit">Same as image</option><option value="a4" selected>A4</option><option value="letter">US Letter</option></select></div>
        <div class="field"><label>Orientation</label><select id="po"><option value="auto">Automatic</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div>
        <div class="field"><label>Margin</label><select id="pm"><option value="0">None</option><option value="20" selected>Small</option><option value="50">Large</option></select></div>`,
      view: fileListView,
      async run(ctx, progress) {
        const q = (id) => ctx.side.querySelector('#' + id).value;
        const ps = q('ps'), po = q('po'), margin = +q('pm');
        const out = await PDFDocument.create();
        for (let i = 0; i < ctx.files.length; i++) {
          const f = ctx.files[i];
          let url = URL.createObjectURL(f), img;
          try { img = await loadImage(url); } finally { URL.revokeObjectURL(url); }
          const iw = img.naturalWidth, ih = img.naturalHeight;
          let embedded;
          if (/jpe?g/.test(f.type)) embedded = await out.embedJpg(await readBytes(f));
          else if (f.type === 'image/png') embedded = await out.embedPng(await readBytes(f));
          else {
            const c = document.createElement('canvas'); c.width = iw; c.height = ih; c.getContext('2d').drawImage(img, 0, 0);
            embedded = await out.embedPng(await (await canvasBlob(c, 'image/png')).arrayBuffer());
          }
          let W, H;
          if (ps === 'fit') { W = iw * 0.75 + margin * 2; H = ih * 0.75 + margin * 2; }
          else {
            [W, H] = ps === 'a4' ? [595.28, 841.89] : [612, 792];
            const land = po === 'landscape' || (po === 'auto' && iw > ih);
            if (land) [W, H] = [H, W];
          }
          const s = Math.min((W - margin * 2) / iw, (H - margin * 2) / ih);
          const dw = iw * s, dh = ih * s;
          out.addPage([W, H]).drawImage(embedded, { x: (W - dw) / 2, y: (H - dh) / 2, width: dw, height: dh });
          progress((i + 1) / ctx.files.length);
        }
        return { blob: pdfBlob(await out.save()), name: ctx.files.length === 1 ? `${stem(ctx.files[0].name)}.pdf` : 'images.pdf' };
      },
    };
  }

  // ------------------------------------------------------------------ shared views
  // true when some pixels are (partly) transparent; checks a sample of pixels to stay fast on big images
  function hasAlpha(g, w, h) {
    const d = g.getImageData(0, 0, w, h).data, step = Math.max(4, Math.floor(d.length / 4 / 200000) * 4);
    for (let i = 3; i < d.length; i += step) if (d[i] < 250) return true;
    return false;
  }

  async function videoView(ctx) {
    const f = ctx.files[0], url = URL.createObjectURL(f);
    ctx.main.innerHTML = `
      <div class="file-row"><span style="font-size:26px">🎬</span><div class="meta"><b>${esc(f.name)}</b><small class="vmeta">${fmtSize(f.size)}</small></div>
      <button class="icon-btn" data-act="change" title="Choose another file">↺</button></div>
      <video src="${url}" controls muted playsinline preload="metadata" style="display:block;width:100%;max-height:360px;margin-top:14px;border-radius:12px;background:#000"></video>`;
    ctx.main.querySelector('[data-act=change]').onclick = () => { URL.revokeObjectURL(url); ctx.restart(); };
    const v = ctx.main.querySelector('video');
    await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('Your browser cannot play this video format. Try MP4 or WebM.')); });
    const t = isFinite(v.duration) ? `${Math.floor(v.duration / 60)}:${String(Math.round(v.duration % 60)).padStart(2, '0')} · ` : '';
    ctx.main.querySelector('.vmeta').textContent = `${v.videoWidth}×${v.videoHeight} · ${t}${fmtSize(f.size)}`;
  }

  async function previewView(ctx) {
    const js = await loadJs(ctx.files[0]);
    const f = ctx.files[0];
    ctx.main.innerHTML = `
      <div class="file-row"><span style="font-size:26px">📄</span><div class="meta"><b>${esc(f.name)}</b><small>${js.numPages} page${js.numPages > 1 ? 's' : ''} · ${fmtSize(f.size)}</small></div>
      <button class="icon-btn" data-act="change" title="Choose another file">↺</button></div>
      <div class="preview-one"></div>`;
    ctx.main.querySelector('.preview-one').appendChild(await thumbFor(js, 1, 420));
    ctx.main.querySelector('[data-act=change]').onclick = () => ctx.restart();
  }

  async function fileListView(ctx) {
    const render = async () => {
      ctx.main.innerHTML = `<div class="file-list"></div>
        <label class="btn btn-ghost add-more">＋ Add more files<input type="file" hidden multiple accept="${ctx.accept}"></label>`;
      const list = ctx.main.querySelector('.file-list');
      ctx.files.forEach((f, i) => {
        const row = document.createElement('div');
        row.className = 'file-row';
        row.innerHTML = `<canvas class="thumb"></canvas><div class="meta"><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></div>
          <button class="icon-btn" data-a="up" ${i ? '' : 'disabled'} title="Move up">↑</button>
          <button class="icon-btn" data-a="down" ${i < ctx.files.length - 1 ? '' : 'disabled'} title="Move down">↓</button>
          <button class="icon-btn" data-a="rm" title="Remove">✕</button>`;
        row.onclick = (e) => {
          const a = e.target.dataset.a; if (!a) return;
          if (a === 'up') [ctx.files[i - 1], ctx.files[i]] = [ctx.files[i], ctx.files[i - 1]];
          if (a === 'down') [ctx.files[i + 1], ctx.files[i]] = [ctx.files[i], ctx.files[i + 1]];
          if (a === 'rm') ctx.files.splice(i, 1);
          if (!ctx.files.length) return ctx.restart();
          render(); ctx.update();
        };
        list.appendChild(row);
        thumbOfFile(f).then((src) => {
          const old = row.querySelector('.thumb'); if (!src || !old) return;
          const img = new Image(); img.className = 'thumb'; img.src = src; old.replaceWith(img);
        });
      });
      ctx.main.querySelector('.add-more input').onchange = (e) => {
        const add = filterFiles([...e.target.files], ctx.accept);
        ctx.files.push(...add); render(); ctx.update();
      };
    };
    await render();
  }

  const thumbCache = new WeakMap();
  function thumbOfFile(f) {
    if (thumbCache.has(f)) return thumbCache.get(f);
    const p = (async () => {
      if (isImg(f)) return URL.createObjectURL(f);
      if (isPdf(f)) { const js = await loadJs(f); return (await thumbFor(js, 1, 60)).toDataURL('image/jpeg', 0.7); }
      return null;
    })().catch(() => null);
    thumbCache.set(f, p);
    return p;
  }

  function filterFiles(files, accept) {
    const type = Object.values(TYPES).find((t) => t.accept === accept);
    const ok = files.filter((f) => (type === TYPES.image ? isImg(f) : type === TYPES.video ? f.type.startsWith('video/') || type.ext.test(f.name)
      : type ? type.ext.test(f.name) || (type === TYPES.pdf && isPdf(f)) : true));
    if (ok.length < files.length) toast(`Skipped ${files.length - ok.length} file(s) of the wrong type.`);
    return ok;
  }

  // ------------------------------------------------------------------ icons
  const P = {
    'edit-pdf': 'M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3zM13.5 6.5l3 3',
    'sign-pdf': 'M3 17c3-6 5-9 6-9s-1 8 1 8 3-4 4-4 1 3 3 3 2-1 3-2M3 21h18',
    'annotate-pdf': 'M14 4l6 6-8 8H6v-6zM3 21h9',
    'add-watermark': 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    'add-page-numbers': 'M5 9h14M5 15h14M10 3L8 21M16 3l-2 18',
    'merge-pdf': 'M8 3h8v6H8zM3 15h7v6H3zM14 15h7v6h-7zM12 9v3M6.5 15v-3h11v3',
    'split-pdf': 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12',
    'organize-pdf': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    'extract-pdf-pages': 'M7 3h7l5 5v13H7zM14 3v5h5M10 14h6M13 11l3 3-3 3',
    'delete-pdf-pages': 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
    'rotate-pdf': 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5',
    'compress-pdf': 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
    'crop-pdf': 'M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2',
    'compress-video': 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
    'protect-pdf': 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
    'unlock-pdf': 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 7.5-2M12 15v2',
    'redact-pdf': 'M4 4h16v16H4zM7 8h10v3H7zM7 14h6',
    'flatten-pdf': 'M12 3l9 5-9 5-9-5zM3 16h18M3 20h18',
    'grayscale-pdf': 'M12 21a9 9 0 1 0 0-18zM12 3a9 9 0 0 1 0 18',
    'ocr-pdf': 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9h8M8 12h8M8 15h5',
    'convert-image': 'M3 5h11v9H3zM10 19h11v-9M17 3l3 3-3 3M7 21l-3-3 3-3',
    'resize-image': 'M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7',
    'video-to-mp3': 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    'video-to-gif': 'M3 5h18v14H3zM7 9v6M11 9h3M11 12h2M11 9v6M17 9v6',
    word: 'M6 3h9l5 5v13H6zM15 3v5h5M8.5 12l1.5 6 2-4.5 2 4.5 1.5-6',
    image: 'M3 5h18v14H3zM8.5 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 19',
    excel: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16',
    pptx: 'M3 4h18M5 4v11h14V4M12 15v4M8 21l4-2 4 2M8.5 11.5l2.5-2.5 2 2 3-3',
    html: 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14',
    epub: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
    text: 'M4 6h16M4 12h16M4 18h10',
    camera: 'M3 8h4l2-3h6l2 3h4v11H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    upload: 'M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
    lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9M12 3C9.5 5.5 8.5 8.5 8.5 12s1 6.5 3.5 9',
    gift: 'M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4',
    check: 'M5 12l5 5L20 7',
    download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    type: 'M4 7V4h16v3M12 4v16M9 20h6',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
    refresh: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
  };
  const ALIAS = { 'pdf-to-word': 'word', 'word-to-pdf': 'word', 'pdf-to-jpg': 'image', 'pdf-to-png': 'image', 'png-to-pdf': 'image', 'jpg-to-pdf': 'camera',
    'pdf-to-excel': 'excel', 'excel-to-pdf': 'excel', 'pdf-to-pptx': 'pptx', 'pptx-to-pdf': 'pptx', 'pdf-to-html': 'html', 'html-to-pdf': 'html',
    'pdf-to-epub': 'epub', 'epub-to-pdf': 'epub', 'pdf-to-text': 'text', 'compress-image': 'image', 'compress-office': 'compress-pdf' };
  const ic = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[name] || P[ALIAS[name]] || P.text}"/></svg>`;

  // Pages arrive already rendered by the build. Re-rendering identical HTML costs a full layout (slow for
  // Arabic, Thai, Hindi…) and can shift the page, so we only replace the content when it really differs.
  const DYNAMIC = '#stageArea, #heroDrop';
  function paintApp(el, html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    I18n.localize(t.content);
    t.content.querySelectorAll(DYNAMIC).forEach((e) => e.replaceChildren());
    const cur = el.cloneNode(true);
    cur.querySelectorAll(DYNAMIC).forEach((e) => e.replaceChildren());
    const next = document.createElement('div');
    next.appendChild(t.content);
    if (cur.innerHTML === next.innerHTML) {
      el.querySelectorAll(DYNAMIC).forEach((e) => e.replaceChildren());
      paintApp.reused = (paintApp.reused || 0) + 1;
      return;
    }
    el.innerHTML = html;
  }
  window.paintApp = paintApp;

  // ------------------------------------------------------------------ drop zone component
  function dropzone({ accept, multi, title, sub }, onFiles) {
    const el = document.createElement('div');
    el.className = 'dropzone';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', title);
    el.innerHTML = `
      <div class="dz-inner">
        <div class="dz-icon">${ic('upload')}</div>
        <p class="dz-title">${title}</p>
        <p class="dz-sub">${sub}</p>
        <span class="btn btn-primary btn-lg">${ic('upload')} ${T(multi ? 'Choose files' : 'Choose file')}</span>
        <div class="dz-note">${ic('lock')} ${T('Processed on your device — nothing is uploaded')}</div>
      </div>
      <input type="file" hidden ${multi ? 'multiple' : ''} accept="${accept}">`;
    const input = el.querySelector('input');
    el.onclick = (e) => { if (e.target !== input) input.click(); };
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } };
    input.onchange = () => input.files.length && onFiles([...input.files]);
    el.ondragover = (e) => { e.preventDefault(); el.classList.add('over'); };
    el.ondragleave = () => el.classList.remove('over');
    el.ondrop = (e) => { e.preventDefault(); el.classList.remove('over'); e.dataTransfer.files.length && onFiles([...e.dataTransfer.files]); };
    return el;
  }

  async function openInEditor(files, mode = 'edit') {
    await Handoff.put(files);
    location.href = '/editor.html?tool=' + mode;
  }

  // ------------------------------------------------------------------ pages
  const toolCard = (t) => `
    <a class="tool-card cat-${t.cat}" href="/${t.id}/">
      <span class="ico">${ic(t.id)}</span>
      <span class="go">${ic('arrow')}</span>
      <div><h3>${t.name}</h3><p>${t.desc}</p></div>
    </a>`;

  function renderHome() {
    document.title = window.SeoContent ? SeoContent.home.title : 'AI PDF Guru';
    const popular = ['edit-pdf', 'sign-pdf', 'pdf-to-word', 'merge-pdf', 'compress-pdf', 'split-pdf', 'pdf-to-jpg', 'word-to-pdf'];
    paintApp(app, `
      <section class="hero">
        <div class="container">
          <span class="badge"><span class="dot"></span> ${T('100% private · runs in your browser')}</span>
          <h1>${T('The smart way to {em} any PDF', { em: `<span class="grad">${T('edit, convert &amp; sign')}</span>` })}</h1>
          <p class="lead">${T('Change text right inside your PDF, sign contracts, merge and compress files, and convert to Word, Excel or PowerPoint — free, with no sign-up.')}</p>
          <div id="heroDrop"></div>
          <div class="trust-row">
            <span>${ic('lock')} ${T('Files never leave your device')}</span>
            <span>${ic('bolt')} ${T('Instant — no uploads')}</span>
            <span>${ic('gift')} ${T('Free, no account')}</span>
            <span>${ic('globe')} ${T('{n} languages', { n: I18n.LANGS.length })}</span>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="container">
          <div class="section-head"><span class="eyebrow">${T('All tools')}</span><h2>${T('Everything you need for PDFs')}</h2><p>${T('{n} tools in one place. Pick one to get started.', { n: TOOLS.length })}</p></div>
          <div class="tabs" id="tabs" role="tablist">
            <button class="tab active" data-cat="popular" role="tab">${T('Popular')}</button>
            <button class="tab" data-cat="all" role="tab">${T('All')}</button>
            ${Object.entries(CATS).map(([k, c]) => `<button class="tab" data-cat="${k}" role="tab">${c.name}</button>`).join('')}
          </div>
          <div class="tool-grid" id="toolGrid">${popular.map((id) => toolCard(byId[id])).join('')}</div>
        </div>
      </section>

      <section class="block alt">
        <div class="container split">
          <div>
            <span class="eyebrow">${T('PDF editor')}</span>
            <h2>${T('Edit the text inside your PDF — like a word processor')}</h2>
            <p class="sub">${T('Click any line to change it. Names, dates, prices and typos are fixed in place, in the same font, size and colour.')}</p>
            <ul class="checks">
              <li>${ic('check')} ${T('Change existing text, or add new text boxes')}</li>
              <li>${ic('check')} ${T('Highlight, draw, add shapes, comments and images')}</li>
              <li>${ic('check')} ${T('Draw or type your signature and place it anywhere')}</li>
              <li>${ic('check')} ${T('Reorder, rotate, duplicate and delete pages')}</li>
            </ul>
            <a class="btn btn-primary btn-lg" href="/editor.html">${ic('edit-pdf')} ${T('Open the editor')}</a>
          </div>
          <div class="mock" aria-hidden="true">
            <div class="mock-bar"><i></i><i></i><i></i>
              <div class="mock-tools"><span class="on">${ic('type')}</span><span>${ic('annotate-pdf')}</span><span>${ic('sign-pdf')}</span><span>${ic('image')}</span></div>
            </div>
            <div class="mock-body">
              <div class="mock-side"><b></b><b></b><b></b></div>
              <div class="mock-page">
                <div class="h"></div><div class="l"></div><div class="l s"></div>
                <div class="edit">Total amount due: 990.00 MAD</div>
                <div class="l"></div><div class="hl"></div><div class="l s"></div>
                <div class="sig">A. Benali</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="container">
          <div class="section-head"><span class="eyebrow">${T('Why AI PDF Guru')}</span><h2>${T('Professional results, without the hassle')}</h2>${window.InfoPages ? `<p class="info-links"><a href="/about/">${InfoPages.nav().about}</a> · <a href="/pricing/">${InfoPages.nav().pricing}</a> · ${InfoPages.compareLink(InfoPages.nav().compare)}</p>` : ''}</div>
          <div class="feature-grid">
            <div class="feature"><div class="f-ico">${ic('shield')}</div><h3>${T('Private by design')}</h3><p>${T('Your documents are opened and processed by your own browser. Nothing is stored on a server.')}</p></div>
            <div class="feature"><div class="f-ico">${ic('type')}</div><h3>${T('Real text editing')}</h3><p>${T('Edited text replaces the original inside the file, so copying or searching the PDF shows the new words only.')}</p></div>
            <div class="feature"><div class="f-ico">${ic('refresh')}</div><h3>${T('Convert both ways')}</h3><p>${T('PDF to and from Word, Excel, PowerPoint, HTML, EPUB and images — tables and formatting included.')}</p></div>
            <div class="feature"><div class="f-ico">${ic('compress-pdf')}</div><h3>${T('Smaller files')}</h3><p>${T('Compress big PDFs so they fit email attachments and upload limits.')}</p></div>
            <div class="feature"><div class="f-ico">${ic('layers')}</div><h3>${T('Organize pages')}</h3><p>${T('Merge, split, extract, rotate and reorder pages with simple drag and drop.')}</p></div>
            <div class="feature"><div class="f-ico">${ic('globe')}</div><h3>${T('Arabic &amp; more')}</h3><p>${T('Type in Arabic, French, English or any language — it appears correctly in the final PDF.')}</p></div>
          </div>
        </div>
      </section>

      <section class="block alt">
        <div class="container">
          <div class="section-head"><span class="eyebrow">${T('How it works')}</span><h2>${T('Done in three steps')}</h2></div>
          <div class="steps">
            <div class="step"><h3>${T('Add your file')}</h3><p>${T('Drop a PDF, Word, Excel, PowerPoint or image file — or pick it from your computer.')}</p></div>
            <div class="step"><h3>${T('Choose what to do')}</h3><p>${T('Edit, sign, organize, compress or convert. Adjust the options if you like.')}</p></div>
            <div class="step"><h3>${T('Download')}</h3><p>${T('Your new file is ready in seconds — no waiting and no watermark.')}</p></div>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="container">
          <div class="section-head"><span class="eyebrow">${T('FAQ')}</span><h2>${T('Frequently asked questions')}</h2></div>
          <div class="faq">
            <details><summary>${T('Is AI PDF Guru free?')}</summary><p>${T('Yes. The tools run in your browser, so there is no account to create and no file limit.')}</p></details>
            <details><summary>${T('Are my files uploaded anywhere?')}</summary><p>${T('No. Your documents are read and processed by your browser on your device. Some converters download a helper library the first time you use them, but your files are never sent anywhere.')}</p></details>
            <details><summary>${T('Can I edit the existing text in a PDF?')}</summary><p>${T('Yes. Open the editor, choose <b>Edit text</b> and click any line. The original words are removed from the file and replaced with yours, using the closest matching font, size and colour.')}</p></details>
            <details><summary>${T('Which file types are supported?')}</summary><p>${T('PDF, Word (.docx), Excel (.xlsx, .xls, .csv), PowerPoint (.pptx), HTML, EPUB, and JPG, PNG, WebP or GIF images.')}</p></details>
            <details><summary>${T('Does it work on my phone?')}</summary><p>${T('Yes — all tools work in modern mobile browsers. The full editor is most comfortable on a larger screen.')}</p></details>
            <details><summary>${T('Can it read scanned documents?')}</summary><p>${T('Scanned pages are kept as images. Text recognition (OCR) is not available yet, so scanned text can\'t be edited or converted to Word text.')}</p></details>
          </div>
        </div>
      </section>

      <section class="block" style="padding-top:0">
        <div class="container">
          <div class="cta-band"><h2>${T('Ready to fix your PDF?')}</h2><p>${T('Open the editor and start working in seconds — no sign-up needed.')}</p><a class="btn btn-primary btn-lg" href="/editor.html">${ic('edit-pdf')} ${T('Start editing — it\'s free')}</a></div>
        </div>
      </section>`);

    app.querySelector('#heroDrop').appendChild(dropzone(
      { accept: 'application/pdf,image/*', multi: true, title: T('Drop your PDF here'), sub: T('or choose a file to open it in the editor') },
      (files) => openInEditor(files),
    ));
    app.querySelector('#tabs').onclick = (e) => {
      const cat = e.target.dataset.cat; if (!cat) return;
      app.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === e.target));
      const list = cat === 'popular' ? popular.map((id) => byId[id]) : TOOLS.filter((t) => cat === 'all' || t.cat === cat);
      app.querySelector('#toolGrid').innerHTML = list.map(toolCard).join('');
      I18n.localize(app);
    };
  }

  function renderTool(tool) {
    const seo = window.SeoContent ? SeoContent.tool(tool) : { title: tool.name, intro: [tool.desc], points: [], faq: [] };
    document.title = seo.title;
    let impl = IMPL[tool.id] || {};
    const type = TYPES[tool.accept] || TYPES.pdf;
    const accept = tool.editor ? 'application/pdf,image/*' : type.accept;
    // related: the opposite conversion first (PDF to Word ↔ Word to PDF), then tools from the same group
    const pair = byId[tool.id.startsWith('pdf-to-') ? tool.id.slice(7) + '-to-pdf' : tool.id.replace(/-to-pdf$/, '').replace(/^/, 'pdf-to-')];
    const related = [...new Set([pair, ...TOOLS.filter((t) => t.cat === tool.cat), byId['edit-pdf']])].filter((t) => t && t.id !== tool.id).slice(0, 4);
    const guides = window.Guides && I18n.lang === 'en' ? Guides.forTool(tool.id) : [];

    paintApp(app, `
      <section class="tool-hero cat-${tool.cat}">
        <div class="container">
          <div class="breadcrumb"><a href="/">${T('Home')}</a> <span>›</span> <span>${CATS[tool.cat].name}</span> <span>›</span> <span>${tool.name}</span></div>
          <div class="ico">${ic(tool.id)}</div>
          <h1>${seo.title.replace(/\s*\|\s*AI PDF Guru\s*$/, '')}</h1>
          <p>${tool.desc}${window.InfoPages ? ' ' + InfoPages.toolAnswer() : ''}</p>
          ${tool.editor ? '' : `<div class="stepper" id="stepper"><span class="st on"><b>1</b>${T('Upload')}</span><span class="bar"></span><span class="st"><b>2</b>${T('Options')}</span><span class="bar"></span><span class="st"><b>3</b>${T('Download')}</span></div>`}
        </div>
      </section>
      <div class="container stage" id="stageArea"></div>
      <div class="container tool-info">
        ${seo.how ? `<h2>${seo.how.title}</h2>
        <div class="how${seo.how.steps.length === 4 ? ' how-4' : ''}">${seo.how.steps.map((x) => `<div>${x}</div>`).join('')}</div>` : `<h2>${T('How to use {name}', { name: tool.name })}</h2>
        <div class="how">
          <div>${T(tool.multi ? 'Click <b>Choose files</b> or drag your files into the box above.' : 'Click <b>Choose file</b> or drag your file into the box above.')}</div>
          <div>${T(tool.editor ? 'The editor opens with your document — make your changes there.' : 'Check the preview and adjust the options if needed.')}</div>
          <div>${T(tool.editor ? 'Click <b>Download</b> when you are done.' : 'Click the red button, then <b>Download</b> your new file.')}</div>
        </div>`}
        <div class="about">
          <h2>${T('{name} online, free and private', { name: tool.name })}</h2>
          ${seo.intro.map((p) => `<p>${p}</p>`).join('')}
          ${seo.points.length ? `<ul class="checks">${seo.points.map((x) => `<li>${ic('check')} <span>${x}</span></li>`).join('')}</ul>` : ''}
          <p class="privacy-link"><a href="/guides/how-ai-pdf-guru-works/">${ic('shield')} ${T('How your files stay private')} →</a></p>
        </div>
        ${seo.more ? `<div class="more">
          <h2>${seo.labels.uses}</h2>
          <ul class="checks">${seo.more.uses.map((x) => `<li>${ic('check')} <span>${x}</span></li>`).join('')}</ul>
          <h2>${seo.labels.ability}</h2>
          <div class="can-grid">
            <div class="can"><h3>${seo.labels.can}</h3><ul>${seo.more.can.map((x) => `<li>${x}</li>`).join('')}</ul></div>
            <div class="cannot"><h3>${seo.labels.cannot}</h3><ul>${seo.more.cannot.map((x) => `<li>${x}</li>`).join('')}</ul></div>
          </div>
          <h2>${seo.labels.compare}</h2>
          ${seo.more.compare.map((x) => `<p>${x}</p>`).join('')}
          <h2>${seo.labels.tips}</h2>
          <ul class="tips">${seo.more.tips.map((x) => `<li>${x}</li>`).join('')}</ul>
          ${seo.more.choose ? `<h2>${seo.labels.choose}</h2>${seo.more.choose.map((x) => `<p>${x}</p>`).join('')}` : ''}
        </div>` : ''}
        ${guides.length ? `<div class="tool-guides"><h2>Guides</h2>${guides.map((g) => `<a href="/guides/${g.slug}/">${g.title} →</a>`).join('')}</div>` : ''}
        ${seo.faq.length ? `<h2>${T('{name} — frequently asked questions', { name: tool.name })}</h2><div class="faq">${seo.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>` : ''}
      </div>
      ${related.length ? `<div class="container related"><h3>${T('Related tools')}</h3><div class="tool-grid">${related.map(toolCard).join('')}</div></div>` : ''}`);

    const stageArea = app.querySelector('#stageArea');
    const setStep = (n) => app.querySelectorAll('#stepper .st').forEach((el, i) => { el.classList.toggle('on', i === n - 1); el.classList.toggle('done', i < n - 1); });
    const ctx = { tool, accept, files: [], restart: start, h: { previewView, fileListView, videoView, loadJs, renderPageToCanvas, canvasBlob, zipBlobs, stem, fmtSize, esc, toast } };

    function start() {
      setStep(1);
      stageArea.innerHTML = '';
      stageArea.appendChild(dropzone(
        { accept, multi: !!tool.multi || !!tool.editor, title: T('Drop your {type} here', { type: T(tool.editor ? 'PDF' : type.label) }), sub: T(tool.multi ? 'You can select several files at once' : 'or click to choose a file') },
        async (files) => {
          if (tool.editor) return openInEditor(files, tool.editor);
          files = filterFiles(files, accept);
          if (!files.length) return;
          ctx.files = tool.multi ? files : [files[0]];
          workspace();
        },
      ));
      stageArea.firstChild.style.margin = '0 auto 60px';
    }

    async function workspace() {
      setStep(2);
      stageArea.innerHTML = `<p style="text-align:center;color:var(--muted);margin:40px 0 80px">${T('Loading…')}</p>`;
      try {
        await loadLibs();
        if (tool.extra) { await loadExtra(); impl = window.WraqaExtra?.impl[tool.id] || {}; }
        else if (!IMPL[tool.id]) { await loadConvert(); impl = window.WraqaConvert?.impl[tool.id] || {}; }
      } catch (err) { console.error(err); toast('⚠️ ' + err.message, 6000); start(); return; }
      stageArea.innerHTML = `
        <div class="workspace">
          <div class="ws-main"><p style="color:var(--muted)">${T('Loading…')}</p></div>
          <aside class="ws-side"><h3>${T('Options')}</h3>${impl.side ? impl.side(ctx) : ''}
            <button class="btn btn-primary btn-lg" id="runBtn">${tool.name}</button>
            <div class="progress" hidden><div></div></div>
          </aside>
        </div>`;
      ctx.main = stageArea.querySelector('.ws-main');
      ctx.side = stageArea.querySelector('.ws-side');
      const runBtn = ctx.side.querySelector('#runBtn');
      ctx.update = () => { runBtn.textContent = impl.label ? impl.label(ctx) : `${tool.name} →`; };
      ctx.update();
      runBtn.disabled = true; // enabled once the file is loaded
      impl.bind?.(ctx);
      try { await impl.view(ctx); }
      catch (err) { console.error(err); ctx.main.innerHTML = `<p>⚠️ ${T('Could not read this file:')} ${esc(err.message || err)}</p>`; runBtn.disabled = true; return; }
      ctx.update();
      runBtn.disabled = false;

      runBtn.onclick = async () => {
        const bar = ctx.side.querySelector('.progress'), fill = bar.firstElementChild;
        runBtn.disabled = true; runBtn.textContent = T('Working…'); bar.hidden = false; fill.style.width = '5%';
        try {
          const res = await impl.run(ctx, (p) => (fill.style.width = Math.max(5, p * 100) + '%'));
          showResult(res);
        } catch (err) {
          console.error(err); toast('⚠️ ' + (err.message || err), 5000);
          runBtn.disabled = false; bar.hidden = true; ctx.update();
        }
      };
    }

    function showResult({ blob, name, note }) {
      setStep(3);
      app.querySelectorAll('#stepper .st').forEach((el) => el.classList.add('done'));
      const url = URL.createObjectURL(blob);
      const isPdfOut = /\.pdf$/i.test(name);
      stageArea.innerHTML = `
        <div class="result">
          <div class="ok">${ic('check')}</div>
          <h2>${T('Your file is ready')}</h2>
          <p>${esc(name)} · ${fmtSize(blob.size)}${note ? `<br>${esc(note)}` : ''}</p>
          <div class="actions">
            <a class="btn btn-primary btn-lg" href="${url}" download="${esc(name)}">${ic('download')} ${T('Download')}</a>
            ${isPdfOut ? `<button class="btn btn-ghost btn-lg" id="toEditor">${ic('edit-pdf')} ${T('Edit in editor')}</button>` : ''}
            <button class="btn btn-ghost btn-lg" id="again">${ic('refresh')} ${T('Start over')}</button>
          </div>
        </div>`;
      stageArea.querySelector('#again').onclick = () => { URL.revokeObjectURL(url); start(); };
      stageArea.querySelector('#toEditor')?.addEventListener('click', () => openInEditor([new File([blob], name, { type: 'application/pdf' })]));
      stageArea.querySelector('a[download]').click();
    }

    start();
  }

  // ------------------------------------------------------------------ chrome: mega menu, footer, router
  function buildChrome() {
    const groups = Object.entries(CATS).map(([k, c]) => ({ k, c, tools: TOOLS.filter((t) => t.cat === k) }));
    document.getElementById('megaPanel').innerHTML = groups.map(({ c, tools }) =>
      `<div><p class="col-head">${c.name}</p>${tools.map((t) => `<a href="/${t.id}/"><span class="mi cat-${t.cat}">${ic(t.id)}</span>${t.name}</a>`).join('')}</div>`).join('');
    document.getElementById('footerGrid').innerHTML = groups.map(({ c, tools }) =>
      `<div><p class="col-head">${c.name}</p>${tools.map((t) => `<a href="/${t.id}/">${t.name}</a>`).join('')}</div>`).join('')
      + (window.Guides && I18n.lang === 'en' ? `<div><p class="col-head">Guides</p>${Guides.LIST.map((g) => `<a href="/guides/${g.slug}/">${g.nav}</a>`).join('')}<a href="/guides/">All guides</a></div>` : '')
      + (window.LegalPages ? `<div><p class="col-head">${T('Legal')}</p>${LegalPages.PAGES.map((p) => `<a href="/legal/${p.slug}/">${T(p.title)}</a>`).join('')}</div>` : '');
    // static texts of the page shell
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T(el.dataset.t); });
    document.querySelectorAll('[data-t-label]').forEach((el) => el.setAttribute('aria-label', T(el.dataset.tLabel)));
    document.querySelectorAll('[data-tool-name]').forEach((el) => { el.textContent = byId[el.dataset.toolName]?.name || el.textContent; });
    if (I18n.lang !== 'en') document.querySelectorAll('[data-en-only]').forEach((el) => el.remove());
    window.InfoPages?.footer();
    langSwitch();
    document.getElementById('year').textContent = new Date().getFullYear();
    const nav = document.getElementById('mainNav');
    const tog = document.getElementById('menuToggle');
    tog.onclick = () => tog.setAttribute('aria-expanded', nav.classList.toggle('open'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); document.activeElement.blur(); } });
  }

  // language menus (header with flags, and footer): links to the same page in every language
  function langSwitch() {
    const p = I18n.path(), pid = p.replace(/^\/|\/$/g, '');
    const localized = p === '/' || !!byId[pid] || !!(window.InfoPages && InfoPages.IDS.includes(pid));
    const flag = (l, lazy) => `<img class="flag" src="/icons/flags/${l.flag}.svg" width="22" height="16" alt=""${lazy ? ' loading="lazy"' : ''}>`;
    const links = (lazy) => I18n.LANGS.map((l) =>
      `<a href="${I18n.href(l.code, localized && (!window.InfoPages || InfoPages.exists(pid, l.code) || !InfoPages.IDS.includes(pid)) ? p : '/')}" hreflang="${l.hreflang}" lang="${l.hreflang}"${l.code === I18n.lang ? ' aria-current="true"' : ''}>${flag(l, lazy)}<span>${l.name}</span></a>`).join('');
    const box = document.getElementById('langSwitch');
    if (box) box.innerHTML = `<details><summary>${ic('globe')} ${I18n.info.name}</summary><div class="lang-list">${links(true)}</div></details>`;
    const pick = document.getElementById('langPick');
    if (!pick) return;
    pick.innerHTML = `<button type="button" class="lp-btn" aria-haspopup="true" aria-expanded="false" aria-label="${T('Language')}: ${I18n.info.name}">${flag(I18n.info)}<span class="lp-code">${I18n.lang.toUpperCase()}</span><span class="caret">▼</span></button>
      <div class="lp-panel" role="menu" aria-label="${T('Language')}">${links(true)}</div>`;
    const btn = pick.querySelector('.lp-btn');
    const setOpen = (on) => { pick.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); };
    btn.onclick = (e) => { e.stopPropagation(); setOpen(!pick.classList.contains('open')); };
    if (!langSwitch.bound) {
      langSwitch.bound = true;
      document.addEventListener('click', (e) => { const el = document.getElementById('langPick'); if (el && !el.contains(e.target)) { el.classList.remove('open'); el.querySelector('.lp-btn')?.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.getElementById('langPick')?.classList.remove('open'); });
    }
  }

  function renderNotFound() {
    document.title = T('Page not found') + ' | AI PDF Guru';
    paintApp(app, `
      <section class="tool-hero"><div class="container">
        <div class="ico cat-edit">${ic('text')}</div>
        <h1>${T('Page not found')}</h1>
        <p>${T("The page you are looking for doesn't exist or has moved. Pick a tool below or go back to the home page.")}</p>
        <p style="margin-top:22px"><a class="btn btn-primary btn-lg" href="/">${T('Go to the home page')}</a></p>
      </div></section>
      <div class="container related" style="margin-top:50px"><h2>${T('Popular tools')}</h2><div class="tool-grid">${['edit-pdf', 'pdf-to-word', 'merge-pdf', 'compress-pdf'].map((id) => toolCard(byId[id])).join('')}</div></div>`);
  }

  function route() {
    // old links (#/pdf-to-word) → real URLs (/pdf-to-word/)
    if (/^#\/./.test(location.hash)) { location.replace('/' + location.hash.slice(2).replace(/\/?$/, '/')); return; }
    const id = I18n.path().replace(/^\/+|\/+$/g, '').replace(/(^|\/)index\.html$/, '');
    const tool = byId[id];
    if (!id) renderHome();
    else if (tool) renderTool(tool);
    else if (window.InfoPages && InfoPages.render(id, app)) { /* about, pricing, compare */ }
    else if (/^legal\/[a-z-]+$/.test(id) && window.LegalPages) LegalPages.render(id.split('/')[1], app);
    else if (id === 'guides' && window.Guides) Guides.renderIndex(app);
    else if (/^guides\/[a-z0-9-]+$/.test(id) && window.Guides && Guides.render(id.split('/')[1], app)) { /* rendered */ }
    else renderNotFound();
    I18n.localize(document);
  }

  window.AppTools = { TOOLS, CATS, card: toolCard };
  buildChrome();
  window.addEventListener('hashchange', route);
  route();
})();
