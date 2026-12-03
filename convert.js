/* AI PDF Guru — file conversions (all in the browser). Registered into tools.js via window.WraqaConvert. */
window.WraqaConvert = (() => {
  'use strict';

  // ------------------------------------------------------------------ lazy libraries
  const LIBS = {
    xlsx: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    pptx: 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
    mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
    h2c: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  };
  const loaded = {};
  const lib = (k) => (loaded[k] ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = LIBS[k]; s.onload = res;
    s.onerror = () => { delete loaded[k]; rej(new Error('Could not load the converter — check your internet connection.')); };
    document.head.appendChild(s);
  }));

  // ------------------------------------------------------------------ small helpers
  const xmlEsc = (s) => String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const isRTL = (s) => /[֐-ࣿ]/.test(s);
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => ((Math.random() * 16) | (c === 'x' ? 0 : 8)).toString(16)));
  const median = (arr) => { if (!arr.length) return 12; const a = [...arr].sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
  const blobToDataURL = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
  const dataUrlToBytes = (u) => { const bin = atob(u.split(',')[1]); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };

  // ------------------------------------------------------------------ PDF text understanding
  /** Text items of a page in display coordinates (points, top-left origin), with font hints. */
  async function pageItems(js, n) {
    const page = await js.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    // a tiny render makes the fonts available for bold/italic detection
    try { const c = document.createElement('canvas'); await page.render({ canvasContext: c.getContext('2d'), viewport: page.getViewport({ scale: 0.05 }) }).promise; } catch {}
    const tc = await page.getTextContent();
    const items = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const t = pdfjsLib.Util.transform(vp.transform, it.transform);
      const size = Math.hypot(t[2], t[3]);
      if (size < 1 || Math.abs(t[1]) > Math.abs(t[0]) * 0.1) continue;
      let name = '', bold = false, italic = false;
      try { const fo = page.commonObjs.get(it.fontName); name = fo?.name || ''; bold = !!fo?.bold; italic = !!fo?.italic; } catch {}
      const fam = (name + ' ' + (tc.styles[it.fontName]?.fontFamily || '')).toLowerCase();
      if (/bold|black|heavy|semibold/.test(fam)) bold = true;
      if (/italic|oblique/.test(fam)) italic = true;
      items.push({ x: t[4], y: t[5], w: it.width, size, str: it.str, bold, italic,
        serif: /times|serif|roman|georgia|garamond|cambria/.test(fam) && !/sans/.test(fam), mono: /courier|mono/.test(fam) });
    }
    return { items, width: vp.width, height: vp.height };
  }

  /** Group items into lines (same baseline), sorted top→bottom and left→right. */
  function toLines(items) {
    const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = [];
    for (const it of sorted) {
      let L = null;
      for (let i = lines.length - 1; i >= Math.max(0, lines.length - 4); i--) {
        if (Math.abs(lines[i].y - it.y) < Math.max(lines[i].size, it.size) * 0.35) { L = lines[i]; break; }
      }
      if (!L) { L = { y: it.y, size: it.size, items: [] }; lines.push(L); }
      L.items.push(it); L.size = Math.max(L.size, it.size);
    }
    lines.forEach((l) => {
      l.items.sort((a, b) => a.x - b.x);
      l.x = l.items[0].x;
      l.right = Math.max(...l.items.map((i) => i.x + i.w));
    });
    return lines.sort((a, b) => a.y - b.y);
  }

  /** Styled segments of a line: neighbouring items with the same style are joined; big gaps become tabs. */
  function lineSegments(line) {
    const segs = [];
    let prev = null;
    for (const it of line.items) {
      let sep = '';
      if (prev) {
        const gap = it.x - (prev.x + prev.w);
        if (gap > it.size * 2) sep = '\t';
        else if (gap > it.size * 0.15 && !prev.str.endsWith(' ') && !it.str.startsWith(' ')) sep = ' ';
      }
      const last = segs[segs.length - 1];
      if (last && last.bold === it.bold && last.italic === it.italic && Math.abs(last.size - it.size) < 0.5) last.text += sep + it.str;
      else { if (last && sep) last.text += sep; segs.push({ text: (last ? '' : '') + it.str, bold: it.bold, italic: it.italic, size: it.size, serif: it.serif, mono: it.mono }); }
      prev = it;
    }
    return segs;
  }
  const lineText = (line) => lineSegments(line).map((s) => s.text).join('');

  /** Lines → paragraphs (reflowable text), with heading detection. */
  function toParagraphs(lines, body) {
    const paras = [];
    let cur = null;
    for (const l of lines) {
      const text = lineText(l).trim();
      if (!text) continue;
      const bullet = /^([•●▪◦\-–*]|\d+[.)])\s/.test(text);
      const heading = l.size >= body * 1.3;
      const tab = text.includes('\t');
      const join = cur && !bullet && !heading && !cur.heading && !tab && !cur.tab &&
        Math.abs(cur.size - l.size) < body * 0.15 && l.y - cur.lastY < l.size * 1.7 && Math.abs(l.x - cur.x) < l.size * 2.5;
      if (join) {
        const segs = lineSegments(l);
        const lastSeg = cur.segs[cur.segs.length - 1];
        if (lastSeg.text.endsWith('-') && !lastSeg.text.endsWith(' -')) lastSeg.text = lastSeg.text.slice(0, -1);
        else lastSeg.text += ' ';
        cur.segs.push(...segs);
        cur.lastY = l.y;
      } else {
        cur = { segs: lineSegments(l), size: l.size, x: l.x, lastY: l.y, heading, bullet, tab, firstY: l.y };
        paras.push(cur);
      }
    }
    paras.forEach((p) => { p.segs.forEach((s) => (s.text = s.text.replace(/ {2,}/g, ' '))); p.text = p.segs.map((s) => s.text).join(''); });
    return paras;
  }

  /** Consecutive tab-separated lines become tables; returns [{type:'p', p} | {type:'table', rows}] */
  function toBlocks(paras) {
    const cellsOf = (p) => {
      const cells = [[]];
      for (const sg of p.segs) {
        sg.text.split('\t').forEach((t, i) => {
          if (i > 0) cells.push([]);
          if (t.trim()) cells[cells.length - 1].push({ ...sg, text: t.trim() });
        });
      }
      return cells;
    };
    const blocks = [];
    for (let i = 0; i < paras.length; i++) {
      const p = paras[i];
      if (p.tab && paras[i + 1]?.tab) {
        const rows = [];
        while (i < paras.length && paras[i].tab) rows.push(cellsOf(paras[i++]));
        i--;
        const n = Math.max(...rows.map((r) => r.length));
        rows.forEach((r) => { while (r.length < n) r.push([]); });
        blocks.push({ type: 'table', rows });
      } else blocks.push({ type: 'p', p });
    }
    return blocks;
  }

  async function analysePdf(js, progress, from = 0, span = 1) {
    const pages = [];
    const sizes = [];
    for (let n = 1; n <= js.numPages; n++) {
      const pg = await pageItems(js, n);
      pg.lines = toLines(pg.items);
      pg.chars = pg.items.reduce((s, i) => s + i.str.length, 0);
      pg.items.forEach((i) => { for (let k = 0; k < Math.min(i.str.length, 50); k++) sizes.push(i.size); });
      pages.push(pg);
      progress?.(from + (n / js.numPages) * span);
    }
    const body = median(sizes);
    pages.forEach((pg) => { pg.paras = toParagraphs(pg.lines, body); pg.scanned = pg.chars < 15; });
    return { pages, body };
  }

  async function pageJpeg(js, n, dpi = 150, q = 0.85) {
    const page = await js.getPage(n);
    const vp = page.getViewport({ scale: dpi / 72 });
    const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const url = c.toDataURL('image/jpeg', q);
    c.width = c.height = 0;
    return url;
  }

  // ------------------------------------------------------------------ PDF → Word (.docx, hand-built OOXML)
  async function pdfToWord(ctx, progress) {
    const mode = ctx.side.querySelector('input[name=wmode]:checked').value;
    const js = await ctx.h.loadJs(ctx.files[0]);
    const first = (await js.getPage(1)).getViewport({ scale: 1 });
    const pageW = first.width, pageH = first.height;
    const margin = mode === 'image' ? 0 : 56;
    const contentW = pageW - margin * 2;
    const media = [];
    let docPrId = 1;
    const body = [];

    const imageParagraph = (relId, wPt, hPt, breakBefore) => {
      const cx = Math.round(wPt * 12700), cy = Math.round(hPt * 12700), id = docPrId++;
      return `<w:p><w:pPr>${breakBefore ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Picture ${id}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="image${id}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    };
    const addImage = async (n, wPt, hPt, breakBefore) => {
      const url = await pageJpeg(js, n, 150);
      media.push(dataUrlToBytes(url));
      body.push(imageParagraph(`rIdImg${media.length}`, wPt, hPt, breakBefore));
    };
    const run = (s) => {
      const font = s.mono ? 'Courier New' : s.serif ? 'Times New Roman' : 'Arial';
      const hp = Math.max(2, Math.round(s.size * 2));
      const rtl = isRTL(s.text);
      const parts = s.text.split('\t').map((t) => `<w:t xml:space="preserve">${xmlEsc(t)}</w:t>`).join('<w:tab/>');
      return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${s.bold ? '<w:b/><w:bCs/>' : ''}${s.italic ? '<w:i/><w:iCs/>' : ''}${rtl ? '<w:rtl/>' : ''}<w:sz w:val="${hp}"/><w:szCs w:val="${hp}"/></w:rPr>${parts}</w:r>`;
    };

    if (mode === 'image') {
      for (let n = 1; n <= js.numPages; n++) {
        const v = (await js.getPage(n)).getViewport({ scale: 1 });
        const k = Math.min((pageW - 4) / v.width, (pageH - 4) / v.height);
        await addImage(n, v.width * k, v.height * k, n > 1);
        progress(n / js.numPages);
      }
    } else {
      const { pages } = await analysePdf(js, progress, 0, 0.8);
      for (let i = 0; i < pages.length; i++) {
        const pg = pages[i];
        if (pg.scanned) {
          const k = Math.min(contentW / pg.width, (pageH - margin * 2 - 4) / pg.height);
          await addImage(i + 1, pg.width * k, pg.height * k, i > 0);
          continue;
        }
        toBlocks(pg.paras).forEach((blk, j) => {
          const brk = i > 0 && j === 0;
          if (blk.type === 'table') {
            if (brk) body.push('<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>');
            const n = blk.rows[0].length, colW = Math.floor((contentW * 20) / n);
            const bd = (side) => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="A0A4AB"/>`;
            body.push(`<w:tbl><w:tblPr><w:tblW w:w="${colW * n}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(bd).join('')}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${('<w:gridCol w:w="' + colW + '"/>').repeat(n)}</w:tblGrid>${blk.rows.map((r) => `<w:tr>${r.map((cell) => `<w:tc><w:tcPr><w:tcW w:w="${colW}" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr>${cell.map(run).join('')}</w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`);
            body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>');
            return;
          }
          const p = blk.p;
          const rtl = isRTL(p.text);
          const indent = Math.max(0, Math.round((p.x - margin) * 20));
          const spaceAfter = p.heading ? 160 : 100;
          const pPr = `<w:pPr>${brk ? '<w:pageBreakBefore/>' : ''}${rtl ? '<w:bidi/>' : ''}<w:spacing w:before="0" w:after="${spaceAfter}"/>${!rtl && indent > 200 && indent < 6000 ? `<w:ind w:left="${indent}"/>` : ''}</w:pPr>`;
          body.push(`<w:p>${pPr}${p.segs.map(run).join('')}</w:p>`);
        });
        progress(0.8 + (0.2 * (i + 1)) / pages.length);
      }
    }

    const tw = (pt) => Math.round(pt * 20);
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body.join('') || '<w:p/>'}<w:sectPr><w:pgSz w:w="${tw(pageW)}" w:h="${tw(pageH)}"${pageW > pageH ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${tw(margin)}" w:right="${tw(margin)}" w:bottom="${tw(margin)}" w:left="${tw(margin)}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const zip = new JSZip();
    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    zip.file('word/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`);
    zip.file('word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${media.map((_, i) => `<Relationship Id="rIdImg${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${i + 1}.jpeg"/>`).join('')}</Relationships>`);
    zip.file('word/document.xml', doc);
    media.forEach((b, i) => zip.file(`word/media/image${i + 1}.jpeg`, b));
    const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
    return { blob, name: ctx.h.stem(ctx.files[0].name) + '.docx' };
  }

  // ------------------------------------------------------------------ PDF → Excel
  function parseNumber(s) {
    const t = s.replace(/[\s ]/g, '');
    if (!/^[-+(]?[\d.,]+\)?%?$/.test(t) || !/\d/.test(t)) return null;
    let v = t.replace(/[()%]/g, '');
    const lc = v.lastIndexOf(','), ld = v.lastIndexOf('.');
    if (lc > -1 && ld > -1) v = lc > ld ? v.replace(/\./g, '').replace(',', '.') : v.replace(/,/g, '');
    else if (lc > -1) v = /,\d{3}$/.test(v) && (v.match(/,/g) || []).length >= 1 && !/^0,/.test(v) ? v.replace(/,/g, '') : v.replace(',', '.');
    else if ((v.match(/\./g) || []).length > 1) v = v.replace(/\./g, '');
    let n = Number(v);
    if (!Number.isFinite(n)) return null;
    if (/^\(.*\)$/.test(t)) n = -n;
    if (t.endsWith('%')) n /= 100;
    return n;
  }

  function pageTable(lines) {
    const rows = lines.map((l) => {
      const cells = [];
      for (const it of l.items) {
        const c = cells[cells.length - 1];
        if (c && it.x - (c.x + c.w) < it.size * 0.9) {
          c.text += (it.x - (c.x + c.w) > it.size * 0.15 && !c.text.endsWith(' ') ? ' ' : '') + it.str;
          c.w = it.x + it.w - c.x;
        } else cells.push({ x: it.x, w: it.w, text: it.str });
      }
      return cells;
    });
    // column anchors from cell left edges
    const xs = rows.flat().map((c) => c.x).sort((a, b) => a - b);
    const anchors = [];
    for (const x of xs) {
      const a = anchors[anchors.length - 1];
      if (a && x - a.max < 10) { a.max = x; } else anchors.push({ min: x, max: x });
    }
    const colOf = (x) => { let k = 0; anchors.forEach((a, i) => { if (a.min <= x + 4) k = i; }); return k; };
    return rows.map((cells) => {
      const row = [];
      cells.forEach((c) => {
        const k = colOf(c.x);
        const text = c.text.trim();
        row[k] = row[k] ? row[k] + ' ' + text : text;
      });
      for (let i = 0; i < row.length; i++) if (row[i] === undefined) row[i] = '';
      return row.map((v) => { const n = parseNumber(v); return n === null ? v : n; });
    });
  }

  async function pdfToExcel(ctx, progress) {
    await lib('xlsx');
    const js = await ctx.h.loadJs(ctx.files[0]);
    const single = ctx.side.querySelector('input[name=xmode]:checked').value === 'single';
    const wb = XLSX.utils.book_new();
    let all = [];
    for (let n = 1; n <= js.numPages; n++) {
      const pg = await pageItems(js, n);
      const aoa = pageTable(toLines(pg.items));
      if (single) { if (all.length && aoa.length) all.push([]); all = all.concat(aoa); }
      else {
        const ws = XLSX.utils.aoa_to_sheet(aoa.length ? aoa : [['(no text on this page)']]);
        ws['!cols'] = colWidths(aoa);
        XLSX.utils.book_append_sheet(wb, ws, `Page ${n}`);
      }
      progress(n / js.numPages);
    }
    if (single) { const ws = XLSX.utils.aoa_to_sheet(all.length ? all : [['(no text found)']]); ws['!cols'] = colWidths(all); XLSX.utils.book_append_sheet(wb, ws, 'Sheet1'); }
    const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
    const hasText = single ? all.length : true;
    return { blob: new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name: ctx.h.stem(ctx.files[0].name) + '.xlsx',
      note: hasText ? 'Tables are rebuilt from the text positions — check merged cells.' : 'No text found (scanned PDF?).' };
  }
  const colWidths = (aoa) => {
    const w = [];
    aoa.forEach((r) => r.forEach((v, i) => { w[i] = Math.min(60, Math.max(w[i] || 6, String(v).length + 2)); }));
    return w.map((wch) => ({ wch }));
  };

  // ------------------------------------------------------------------ PDF → PowerPoint
  async function pdfToPptx(ctx, progress) {
    await lib('pptx');
    const js = await ctx.h.loadJs(ctx.files[0]);
    const v1 = (await js.getPage(1)).getViewport({ scale: 1 });
    const W = v1.width / 72, H = v1.height / 72;
    const pptx = new PptxGenJS();
    pptx.defineLayout({ name: 'PDF', width: W, height: H });
    pptx.layout = 'PDF';
    const dpi = +ctx.side.querySelector('input[name=pq]:checked').value;
    for (let n = 1; n <= js.numPages; n++) {
      const v = (await js.getPage(n)).getViewport({ scale: 1 });
      const k = Math.min(W / (v.width / 72), H / (v.height / 72));
      const w = (v.width / 72) * k, h = (v.height / 72) * k;
      const slide = pptx.addSlide();
      slide.addImage({ data: await pageJpeg(js, n, dpi, 0.9), x: (W - w) / 2, y: (H - h) / 2, w, h });
      progress(n / js.numPages);
    }
    const blob = await pptx.write({ outputType: 'blob' });
    return { blob, name: ctx.h.stem(ctx.files[0].name) + '.pptx' };
  }

  // ------------------------------------------------------------------ PDF → HTML
  const paraHtml = (p) => {
    const inner = p.segs.map((s) => {
      let t = xmlEsc(s.text).replace(/\t/g, ' &#160; &#160; ');
      if (s.bold && !p.heading) t = `<strong>${t}</strong>`;
      if (s.italic) t = `<em>${t}</em>`;
      return t;
    }).join('');
    const dir = isRTL(p.text) ? ' dir="rtl"' : '';
    if (p.heading) return `<h2${dir}>${inner}</h2>`;
    if (p.bullet) return `<p class="li"${dir}>${inner}</p>`;
    return `<p${dir}>${inner}</p>`;
  };

  const segHtml = (s, heading) => { let t = xmlEsc(s.text); if (s.bold && !heading) t = `<strong>${t}</strong>`; if (s.italic) t = `<em>${t}</em>`; return t; };
  const blocksHtml = (paras) => toBlocks(paras).map((b) => b.type === 'p' ? paraHtml(b.p)
    : `<table>${b.rows.map((r, i) => `<tr>${r.map((c) => (i === 0 && c.length && c.every((x) => x.bold) ? `<th>${c.map((x) => xmlEsc(x.text)).join(' ')}</th>` : `<td>${c.map((x) => segHtml(x)).join(' ')}</td>`)).join('')}</tr>`).join('')}</table>`).join('\n');

  async function pdfToHtml(ctx, progress) {
    const js = await ctx.h.loadJs(ctx.files[0]);
    const mode = ctx.side.querySelector('input[name=hmode]:checked').value;
    const title = xmlEsc(ctx.h.stem(ctx.files[0].name));
    let bodyHtml = '', css;
    if (mode === 'layout') {
      css = `body{margin:0;padding:24px 12px;background:#e5e7eb;font-family:Arial,Helvetica,sans-serif}
.pg{position:relative;margin:0 auto 24px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.15);max-width:100%}
.pg img{display:block;width:100%;height:auto}
.tx{position:absolute;inset:0}
.tx span{position:absolute;white-space:pre;color:transparent;line-height:1;transform-origin:0 0;font-family:Arial,Helvetica,sans-serif}
.tx span::selection{background:rgba(37,99,235,.3);color:transparent}`;
      const m = document.createElement('canvas').getContext('2d');
      for (let n = 1; n <= js.numPages; n++) {
        const pg = await pageItems(js, n);
        const img = await pageJpeg(js, n, 150, 0.82);
        const spans = pg.items.map((it) => {
          m.font = `${it.size}px Arial`;
          const sx = it.w / Math.max(1, m.measureText(it.str).width);
          return `<span style="left:${(it.x / pg.width * 100).toFixed(3)}%;top:${((it.y - it.size * 0.85) / pg.height * 100).toFixed(3)}%;font-size:calc(${it.size} / ${pg.width.toFixed(2)} * var(--w));transform:scaleX(${sx.toFixed(3)})">${xmlEsc(it.str)}</span>`;
        }).join('');
        bodyHtml += `<div class="pg" style="width:${(pg.width * 4 / 3).toFixed(0)}px;--w:${(pg.width * 4 / 3).toFixed(0)}px"><img src="${img}" alt="Page ${n}"><div class="tx">${spans}</div></div>\n`;
        progress(n / js.numPages);
      }
      // keep text scaling right when the page shrinks on small screens
      bodyHtml += `<script>function fit(){document.querySelectorAll('.pg').forEach(function(p){p.style.setProperty('--w',p.clientWidth+'px')})}addEventListener('resize',fit);fit();<\/script>`;
    } else {
      css = `body{max-width:760px;margin:40px auto;padding:0 20px;font:17px/1.6 Georgia,"Times New Roman",serif;color:#1f2937}
h2{font-family:Arial,Helvetica,sans-serif;line-height:1.25;margin:1.6em 0 .6em}
p{margin:0 0 1em} p.li{padding-left:1.2em;text-indent:-1.2em} img{max-width:100%;height:auto;display:block;margin:1em auto}
hr{border:0;border-top:1px solid #e5e7eb;margin:2.5em 0}
table{border-collapse:collapse;margin:0 0 1.2em;font:15px/1.4 Arial,Helvetica,sans-serif} th,td{border:1px solid #d1d5db;padding:6px 10px;text-align:left} th{background:#f3f4f6}`;
      const { pages } = await analysePdf(js, progress, 0, 0.9);
      for (let i = 0; i < pages.length; i++) {
        if (i) bodyHtml += '<hr>\n';
        bodyHtml += pages[i].scanned ? `<img src="${await pageJpeg(js, i + 1, 130, 0.8)}" alt="Page ${i + 1}">\n` : blocksHtml(pages[i].paras) + '\n';
      }
    }
    const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n<style>\n${css}\n</style>\n</head>\n<body>\n${bodyHtml}</body>\n</html>\n`;
    return { blob: new Blob([html], { type: 'text/html;charset=utf-8' }), name: ctx.h.stem(ctx.files[0].name) + '.html' };
  }

  // ------------------------------------------------------------------ PDF → EPUB
  async function pdfToEpub(ctx, progress) {
    const js = await ctx.h.loadJs(ctx.files[0]);
    const { pages } = await analysePdf(js, progress, 0, 0.85);
    const title = ctx.h.stem(ctx.files[0].name);
    const allText = pages.map((p) => p.paras.map((x) => x.text).join(' ')).join(' ');
    const rtl = (allText.match(/[؀-ۿ]/g) || []).length > allText.length * 0.3;
    const lang = rtl ? 'ar' : 'en';
    const zip = new JSZip();
    zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
    zip.file('META-INF/container.xml', '<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
    zip.file('OEBPS/style.css', 'body{font-family:serif;line-height:1.5;margin:0 4%}h2{font-family:sans-serif;line-height:1.25;margin:1.2em 0 .5em}p{margin:0 0 .8em;text-align:justify}p.li{padding-left:1.2em;text-indent:-1.2em;text-align:left}img{max-width:100%;height:auto}table{border-collapse:collapse;margin:0 0 1em}th,td{border:1px solid #999;padding:4px 8px}');
    const manifest = [], spine = [], nav = [];
    for (let i = 0; i < pages.length; i++) {
      const pg = pages[i], name = `page-${i + 1}.xhtml`;
      let content;
      if (pg.scanned) {
        const img = `images/page-${i + 1}.jpg`;
        zip.file('OEBPS/' + img, dataUrlToBytes(await pageJpeg(js, i + 1, 130, 0.8)));
        manifest.push(`<item id="img${i + 1}" href="${img}" media-type="image/jpeg"/>`);
        content = `<div><img src="${img}" alt="Page ${i + 1}"/></div>`;
      } else content = blocksHtml(pg.paras).replace(/<br>/g, '<br/>');
      zip.file('OEBPS/' + name, `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${lang}" xml:lang="${lang}"${rtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"/><title>${xmlEsc(title)} – ${i + 1}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body>\n${content}\n</body></html>`);
      manifest.push(`<item id="p${i + 1}" href="${name}" media-type="application/xhtml+xml"/>`);
      spine.push(`<itemref idref="p${i + 1}"/>`);
      const h = pg.paras.find((p) => p.heading);
      nav.push(`<li><a href="${name}">${xmlEsc(h ? h.text.slice(0, 80) : `Page ${i + 1}`)}</a></li>`);
    }
    zip.file('OEBPS/nav.xhtml', `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${lang}"><head><meta charset="utf-8"/><title>Contents</title></head><body><nav epub:type="toc" id="toc"><h1>Contents</h1><ol>${nav.join('')}</ol></nav></body></html>`);
    const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid"${rtl ? '' : ''}><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:uuid:${uuid()}</dc:identifier><dc:title>${xmlEsc(title)}</dc:title><dc:language>${lang}</dc:language><meta property="dcterms:modified">${modified}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="style.css" media-type="text/css"/>${manifest.join('')}</manifest><spine${rtl ? ' page-progression-direction="rtl"' : ''}>${spine.join('')}</spine></package>`);
    const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip', compression: 'DEFLATE' });
    progress(1);
    return { blob, name: title + '.epub' };
  }

  // ------------------------------------------------------------------ HTML → PDF renderer (used by Word / Excel / HTML / EPUB)
  const BASE_CSS = `html,body{margin:0;padding:0;background:#fff}
body{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:15px;line-height:1.45;color:#111;word-wrap:break-word}
img,svg,video{max-width:100%;height:auto;max-height:1080px;object-fit:contain}
table{border-collapse:collapse;max-width:100%}
td,th{border:1px solid #9ca3af;padding:4px 7px;vertical-align:top}
pre{white-space:pre-wrap}
.page-break{break-before:page}`;

  /**
   * Lay out HTML in a hidden iframe and slice it into PDF pages with html2canvas.
   * Breaks are placed between blocks (paragraphs, rows, images…), never through a line of text.
   */
  /** true when a rendered slice has no visible ink (checked on a small copy). */
  function isBlank(canvas) {
    const t = document.createElement('canvas'); t.width = 120; t.height = Math.max(1, Math.round(120 * canvas.height / canvas.width));
    const g = t.getContext('2d'); g.drawImage(canvas, 0, 0, t.width, t.height);
    const d = g.getImageData(0, 0, t.width, t.height).data;
    for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 735) return false;
    return true;
  }

  async function htmlToPdf(html, { fullDocument = false, css = '', landscapeIfWide = false, progress, dir } = {}) {
    await lib('h2c');
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-same-origin');
    const baseW = 794; // A4 width at 96 dpi
    Object.assign(iframe.style, { position: 'fixed', left: '-12000px', top: '0', width: baseW + 'px', height: '1200px', border: '0', visibility: 'hidden' });
    const doc = fullDocument
      ? html.replace(/<head([^>]*)>/i, `<head$1><style>${BASE_CSS}${css}</style>`)
      : `<!doctype html><html${dir ? ` dir="${dir}"` : ''}><head><meta charset="utf-8"><style>${BASE_CSS}${css}</style></head><body>${html}</body></html>`;
    iframe.srcdoc = /<head/i.test(doc) ? doc : `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${css}</style></head><body>${doc}</body></html>`;
    document.body.appendChild(iframe);
    try {
      await new Promise((res) => { iframe.onload = res; setTimeout(res, 8000); });
      const d = iframe.contentDocument;
      d.body.style.padding = '0 2px';
      await Promise.all([...d.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; setTimeout(r, 5000); }))));
      try { await d.fonts.ready; } catch {}
      // widen for wide tables, then measure
      let W = Math.min(2400, Math.max(baseW, d.documentElement.scrollWidth));
      iframe.style.width = W + 'px';
      await new Promise((r) => setTimeout(r, 30));
      W = Math.min(2400, Math.max(baseW, d.documentElement.scrollWidth));
      iframe.style.width = W + 'px';
      // measure the real content height (a tall iframe would add blank space at the end)
      iframe.style.height = '40px';
      await new Promise((r) => setTimeout(r, 30));
      const lastBottom = Math.max(0, ...[...d.body.querySelectorAll('*')].map((el) => el.getBoundingClientRect().bottom));
      const totalH = Math.max(1, Math.ceil(Math.max(lastBottom, d.body.scrollHeight)));
      iframe.style.height = totalH + 'px';
      await new Promise((r) => setTimeout(r, 30));

      const landscape = landscapeIfWide && W > baseW * 1.15;
      const [pageW, pageH] = landscape ? [841.89, 595.28] : [595.28, 841.89];
      const margin = 40;
      const k = (pageW - margin * 2) / W; // pt per css px
      const sliceH = (pageH - margin * 2) / k;

      // safe break points (bottoms of blocks) and forced breaks
      const ends = new Set(), forced = [];
      d.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,tr,img,pre,blockquote,figure,hr,table,dt,dd,section,article,header,footer,div,ul,ol').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0) ends.add(Math.round(r.bottom));
      });
      d.querySelectorAll('.page-break').forEach((el) => { const t = Math.round(el.getBoundingClientRect().top); if (t > 2) forced.push(t); });
      const endList = [...ends].sort((a, b) => a - b);
      forced.sort((a, b) => a - b);

      const out = await PDFLib.PDFDocument.create();
      let start = 0, guard = 0;
      while (start < totalH - 2 && guard++ < 2000) {
        const limit = start + sliceH;
        let end = forced.find((f) => f > start + 5 && f <= limit);
        if (!end) {
          if (limit >= totalH) end = totalH;
          else {
            const cand = endList.filter((e) => e > start + sliceH * 0.45 && e <= limit);
            end = cand.length ? cand[cand.length - 1] : Math.floor(limit);
          }
        }
        const h = end - start;
        const canvas = await html2canvas(d.documentElement, { x: 0, y: start, width: W, height: h, windowWidth: W, windowHeight: totalH, scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true });
        if (out.getPageCount() && isBlank(canvas)) { canvas.width = canvas.height = 0; start = end; continue; } // never add empty pages
        const jpg = await out.embedJpg(dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.9)));
        canvas.width = canvas.height = 0;
        const page = out.addPage([pageW, pageH]);
        page.drawImage(jpg, { x: margin, y: pageH - margin - h * k, width: W * k, height: h * k });
        start = end;
        progress?.(Math.min(0.99, start / totalH));
      }
      return out.save();
    } finally {
      iframe.remove();
    }
  }

  // ------------------------------------------------------------------ Word → PDF
  async function wordToPdf(ctx, progress) {
    await lib('mammoth');
    const res = await mammoth.convertToHtml({ arrayBuffer: await ctx.files[0].arrayBuffer() });
    progress(0.15);
    const html = res.value || '<p>(empty document)</p>';
    const text = html.replace(/<[^>]+>/g, '');
    const bytes = await htmlToPdf(html, {
      css: 'body{font-size:14.7px} h1{font-size:26px} h2{font-size:21px} h3{font-size:18px} p{margin:0 0 10px} table{margin:8px 0}',
      dir: isRTL(text) && (text.match(/[؀-ۿ]/g) || []).length > text.length * 0.3 ? 'rtl' : undefined,
      progress: (p) => progress(0.15 + p * 0.85),
    });
    return { blob: new Blob([bytes], { type: 'application/pdf' }), name: ctx.h.stem(ctx.files[0].name) + '.pdf',
      note: 'Text is converted as images of the pages; some advanced Word layouts may differ.' };
  }

  // ------------------------------------------------------------------ Excel → PDF
  async function excelToPdf(ctx, progress) {
    await lib('xlsx');
    const f = ctx.files[0];
    const wb = /\.csv$/i.test(f.name) ? XLSX.read(await f.text(), { type: 'string' }) : XLSX.read(new Uint8Array(await f.arrayBuffer()), { type: 'array', cellDates: true });
    const showNames = wb.SheetNames.length > 1;
    let html = '';
    wb.SheetNames.forEach((name, i) => {
      const ws = wb.Sheets[name];
      if (!ws['!ref']) return;
      const t = XLSX.utils.sheet_to_html(ws, { header: '', footer: '' });
      const table = (t.match(/<table[\s\S]*<\/table>/i) || [''])[0];
      html += `<section class="${i && html ? 'page-break' : ''}">${showNames ? `<h3>${xmlEsc(name)}</h3>` : ''}${table}</section>`;
    });
    if (!html) throw new Error('The spreadsheet is empty.');
    progress(0.1);
    const bytes = await htmlToPdf(html, {
      css: 'body{font-size:12px;line-height:1.3} table{border-collapse:collapse} td,th{border:1px solid #c7ccd4;padding:3px 6px;white-space:nowrap} h3{font-size:15px;margin:0 0 8px}',
      landscapeIfWide: true, progress: (p) => progress(0.1 + p * 0.9),
    });
    return { blob: new Blob([bytes], { type: 'application/pdf' }), name: ctx.h.stem(f.name) + '.pdf' };
  }

  // ------------------------------------------------------------------ HTML → PDF
  async function htmlFileToPdf(ctx, progress) {
    let html = await ctx.files[0].text();
    html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    const bytes = await htmlToPdf(html, { fullDocument: /<html[\s>]/i.test(html), progress });
    return { blob: new Blob([bytes], { type: 'application/pdf' }), name: ctx.h.stem(ctx.files[0].name) + '.pdf',
      note: 'Images referenced by relative paths are not available offline and are skipped.' };
  }

  // ------------------------------------------------------------------ EPUB → PDF
  const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp' };
  const joinPath = (base, rel) => {
    if (/^[a-z]+:/i.test(rel)) return rel;
    if (rel.startsWith('/')) return decodeURIComponent(rel.slice(1));
    const parts = base.split('/'); parts.pop();
    for (const seg of decodeURIComponent(rel.split('#')[0]).split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
    return parts.join('/');
  };

  async function epubToPdf(ctx, progress) {
    const zip = await JSZip.loadAsync(await ctx.files[0].arrayBuffer());
    const parse = async (path, type = 'application/xml') => {
      const f = zip.file(path); if (!f) return null;
      const txt = await f.async('text');
      let d = new DOMParser().parseFromString(txt, type);
      if (d.getElementsByTagName('parsererror').length) d = new DOMParser().parseFromString(txt, 'text/html');
      return d;
    };
    const container = await parse('META-INF/container.xml');
    const opfPath = container?.getElementsByTagNameNS('*', 'rootfile')[0]?.getAttribute('full-path');
    if (!opfPath) throw new Error('This file is not a valid EPUB.');
    const opf = await parse(opfPath);
    const items = {};
    [...opf.getElementsByTagNameNS('*', 'item')].forEach((it) => (items[it.getAttribute('id')] = { href: joinPath(opfPath, it.getAttribute('href')), type: it.getAttribute('media-type') }));
    const spine = [...opf.getElementsByTagNameNS('*', 'itemref')].map((r) => items[r.getAttribute('idref')]).filter((x) => x && /html/.test(x.type));
    const lang = opf.getElementsByTagNameNS('*', 'language')[0]?.textContent || '';
    let css = '';
    for (const it of Object.values(items)) if (it.type === 'text/css') { const f = zip.file(it.href); if (f) css += (await f.async('text')).replace(/@font-face\s*{[^}]*}/g, '').replace(/url\([^)]*\)/g, 'none') + '\n'; }
    const imgCache = new Map();
    const inline = async (path) => {
      if (imgCache.has(path)) return imgCache.get(path);
      const f = zip.file(path); if (!f) return '';
      const ext = path.split('.').pop().toLowerCase();
      const url = `data:${MIME[ext] || 'application/octet-stream'};base64,${await f.async('base64')}`;
      imgCache.set(path, url);
      return url;
    };
    let html = '';
    for (let i = 0; i < spine.length; i++) {
      const d = await parse(spine[i].href, 'application/xhtml+xml');
      if (!d?.body) continue;
      d.querySelectorAll('script,link,style').forEach((e) => e.remove());
      for (const img of d.querySelectorAll('img')) { const src = img.getAttribute('src'); if (src) img.setAttribute('src', await inline(joinPath(spine[i].href, src))); }
      for (const im of d.querySelectorAll('image')) {
        const href = im.getAttribute('xlink:href') || im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
        if (href) { const u = await inline(joinPath(spine[i].href, href)); im.setAttribute('href', u); im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', u); }
      }
      html += `<section class="${i ? 'page-break' : ''} chapter">${d.body.innerHTML}</section>`;
      progress((0.15 * (i + 1)) / spine.length);
    }
    if (!html) throw new Error('No readable chapters were found in this EPUB.');
    const bytes = await htmlToPdf(html, {
      css: css + '\nbody{font-family:Georgia,"Times New Roman",serif;font-size:16px;line-height:1.55} .chapter{padding:6px 0} img{max-width:100%!important;height:auto!important}',
      dir: /^(ar|he|fa|ur)/i.test(lang) ? 'rtl' : undefined,
      progress: (p) => progress(0.15 + p * 0.85),
    });
    return { blob: new Blob([bytes], { type: 'application/pdf' }), name: ctx.h.stem(ctx.files[0].name) + '.pdf' };
  }

  // ------------------------------------------------------------------ PowerPoint → PDF (basic slide renderer)
  async function pptxToPdf(ctx, progress) {
    const zip = await JSZip.loadAsync(await ctx.files[0].arrayBuffer());
    const xml = async (p) => { const f = zip.file(p); return f ? new DOMParser().parseFromString(await f.async('text'), 'application/xml') : null; };
    const relsOf = async (part) => {
      const dir = part.split('/'); const file = dir.pop();
      const d = await xml(`${dir.join('/')}/_rels/${file}.rels`);
      const m = {};
      if (d) [...d.getElementsByTagNameNS('*', 'Relationship')].forEach((r) => (m[r.getAttribute('Id')] = { target: joinPath(part, r.getAttribute('Target')), type: r.getAttribute('Type') }));
      return m;
    };
    const pres = await xml('ppt/presentation.xml');
    if (!pres) throw new Error('This file is not a valid PowerPoint presentation.');
    const sz = pres.getElementsByTagNameNS('*', 'sldSz')[0];
    const CX = +sz.getAttribute('cx'), CY = +sz.getAttribute('cy');
    const presRels = await relsOf('ppt/presentation.xml');
    const slidePaths = [...pres.getElementsByTagNameNS('*', 'sldId')].map((s) => presRels[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id')]?.target).filter(Boolean);
    if (!slidePaths.length) throw new Error('No slides found.');

    // theme colours (for schemeClr)
    const theme = {};
    const themePath = Object.keys(zip.files).find((p) => /^ppt\/theme\/theme\d+\.xml$/.test(p));
    if (themePath) {
      const t = await xml(themePath);
      const cs = t?.getElementsByTagNameNS('*', 'clrScheme')[0];
      if (cs) [...cs.children].forEach((c) => { const v = c.getElementsByTagNameNS('*', 'srgbClr')[0]?.getAttribute('val') || c.getElementsByTagNameNS('*', 'sysClr')[0]?.getAttribute('lastClr'); if (v) theme[c.localName] = '#' + v; });
      Object.assign(theme, { tx1: theme.dk1, bg1: theme.lt1, tx2: theme.dk2, bg2: theme.lt2 });
    }
    const child = (el, name) => el && [...el.children].find((c) => c.localName === name);
    const color = (el) => {
      if (!el) return null;
      const s = el.getElementsByTagNameNS('*', 'srgbClr')[0]; if (s) return '#' + s.getAttribute('val');
      const sc = el.getElementsByTagNameNS('*', 'schemeClr')[0]; if (sc) return theme[sc.getAttribute('val')] || null;
      return null;
    };
    const fillOf = (spPr) => { const f = child(spPr, 'solidFill'); return f ? color(f) : null; };

    const PX = 1600 / CX; // canvas px per EMU
    const out = await PDFLib.PDFDocument.create();
    const imgCache = new Map();
    const loadImg = async (path) => {
      if (imgCache.has(path)) return imgCache.get(path);
      const f = zip.file(path); let img = null;
      if (f && /\.(png|jpe?g|gif|bmp|webp|svg)$/i.test(path)) {
        const ext = path.split('.').pop().toLowerCase();
        const blob = new Blob([await f.async('uint8array')], { type: MIME[ext] || 'image/png' });
        img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = URL.createObjectURL(blob); });
      }
      imgCache.set(path, img);
      return img;
    };

    for (let s = 0; s < slidePaths.length; s++) {
      const path = slidePaths[s];
      const slide = await xml(path);
      const rels = await relsOf(path);
      const layoutPath = Object.values(rels).find((r) => /slideLayout/.test(r.type))?.target;
      const layout = layoutPath ? await xml(layoutPath) : null;
      const masterPath = layoutPath ? Object.values(await relsOf(layoutPath)).find((r) => /slideMaster/.test(r.type))?.target : null;
      const master = masterPath ? await xml(masterPath) : null;

      const c = document.createElement('canvas');
      c.width = 1600; c.height = Math.round(CY * PX);
      const g = c.getContext('2d');
      const bgOf = (d) => { const bg = d?.getElementsByTagNameNS('*', 'bg')[0]; return bg ? color(bg) : null; };
      g.fillStyle = bgOf(slide) || bgOf(layout) || bgOf(master) || '#ffffff';
      g.fillRect(0, 0, c.width, c.height);

      const findPh = (d, type, idx) => {
        if (!d) return null;
        for (const sp of d.getElementsByTagNameNS('*', 'sp')) {
          const ph = sp.getElementsByTagNameNS('*', 'ph')[0]; if (!ph) continue;
          if ((idx && ph.getAttribute('idx') === idx) || (type && ph.getAttribute('type') === type)) return sp;
        }
        return null;
      };
      const xfrmOf = (el) => {
        const x = el.getElementsByTagNameNS('*', 'xfrm')[0];
        if (!x) return null;
        const off = child(x, 'off'), ext = child(x, 'ext');
        if (!off || !ext) return null;
        return { x: +off.getAttribute('x'), y: +off.getAttribute('y'), w: +ext.getAttribute('cx'), h: +ext.getAttribute('cy') };
      };

      const drawText = (txBody, box, phType) => {
        if (!txBody) return;
        const bodyPr = child(txBody, 'bodyPr');
        const ins = (a, d) => +(bodyPr?.getAttribute(a) ?? d) * PX;
        const L = box.x + ins('lIns', 91440), R = box.x + box.w - ins('rIns', 91440), T = box.y + ins('tIns', 45720), B = box.y + box.h - ins('bIns', 45720);
        const maxW = Math.max(10, R - L);
        const isTitle = /title|ctrTitle/i.test(phType || '');
        const lines = [];
        let numCount = 0;
        for (const p of [...txBody.children].filter((e) => e.localName === 'p')) {
          const pPr = child(p, 'pPr');
          const algn = pPr?.getAttribute('algn') || (phType === 'ctrTitle' ? 'ctr' : 'l');
          const buChar = child(pPr, 'buChar')?.getAttribute('char');
          const autoNum = child(pPr, 'buAutoNum');
          const bullet = !child(pPr, 'buNone') && !isTitle && (buChar || autoNum || (phType && /body|obj/.test(phType)));
          if (autoNum) numCount++; else numCount = 0;
          const marker = autoNum ? `${numCount}. ` : `${buChar && buChar.trim() ? buChar : '•'} `;
          const runs = [...p.children].filter((e) => e.localName === 'r' || e.localName === 'fld').map((r) => {
            const rPr = child(r, 'rPr');
            const szv = rPr?.getAttribute('sz') || child(p, 'endParaRPr')?.getAttribute('sz');
            return { text: child(r, 't')?.textContent || '', size: (szv ? +szv / 100 : isTitle ? 40 : 20), bold: rPr?.getAttribute('b') === '1', italic: rPr?.getAttribute('i') === '1', color: color(child(rPr, 'solidFill')) || (isTitle ? theme.tx1 : theme.tx1) || '#000' };
          });
          const text = runs.map((r) => r.text).join('');
          const first = runs[0] || { size: isTitle ? 40 : 20, bold: false, italic: false, color: '#000' };
          const px = first.size * 12700 * PX;
          g.font = `${first.italic ? 'italic ' : ''}${first.bold || isTitle ? 'bold ' : ''}${px}px Calibri, Carlito, Arial, sans-serif`;
          const words = ((bullet && text ? marker : '') + text).split(/(\s+)/);
          let line = '';
          const push = (t) => lines.push({ t, px, font: g.font, color: first.color, algn });
          if (!text) { push(''); continue; }
          for (const w of words) {
            const test = line + w;
            if (g.measureText(test).width > maxW && line.trim()) { push(line.trimEnd()); line = w.trimStart(); } else line = test;
          }
          push(line);
        }
        const totalH = lines.reduce((h, l) => h + l.px * 1.18, 0);
        const anchor = bodyPr?.getAttribute('anchor') || (isTitle ? 'ctr' : 't');
        let y = anchor === 'ctr' ? T + (B - T - totalH) / 2 : anchor === 'b' ? B - totalH : T;
        for (const l of lines) {
          g.font = l.font; g.fillStyle = l.color; g.textBaseline = 'top';
          const w = g.measureText(l.t).width;
          const x = l.algn === 'ctr' ? L + (maxW - w) / 2 : l.algn === 'r' ? R - w : L;
          g.fillText(l.t, x, y + l.px * 0.08);
          y += l.px * 1.18;
        }
      };

      const drawTree = async (tree, tf) => {
        for (const el of tree.children) {
          const name = el.localName;
          if (name === 'grpSp') {
            const x = el.getElementsByTagNameNS('*', 'xfrm')[0];
            const off = child(x, 'off'), ext = child(x, 'ext'), chOff = child(x, 'chOff'), chExt = child(x, 'chExt');
            let sub = tf;
            if (off && ext && chOff && chExt) {
              const sx = (+ext.getAttribute('cx') || 1) / (+chExt.getAttribute('cx') || 1), sy = (+ext.getAttribute('cy') || 1) / (+chExt.getAttribute('cy') || 1);
              const ox = +off.getAttribute('x') - +chOff.getAttribute('x') * sx, oy = +off.getAttribute('y') - +chOff.getAttribute('y') * sy;
              sub = (b) => tf({ x: ox + b.x * sx, y: oy + b.y * sy, w: b.w * sx, h: b.h * sy });
            }
            await drawTree(el, sub);
            continue;
          }
          if (!['sp', 'pic', 'graphicFrame', 'cxnSp'].includes(name)) continue;
          const ph = el.getElementsByTagNameNS('*', 'ph')[0];
          const phType = ph ? (ph.getAttribute('type') || 'body') : null, phIdx = ph?.getAttribute('idx');
          let xf = xfrmOf(el);
          if (!xf && ph) { const ref = findPh(layout, phType, phIdx) || findPh(master, phType === 'ctrTitle' ? 'title' : phType, phIdx); if (ref) xf = xfrmOf(ref); }
          if (!xf) continue;
          const e = tf(xf);
          const box = { x: e.x * PX, y: e.y * PX, w: e.w * PX, h: e.h * PX };
          if (name === 'pic') {
            const blip = el.getElementsByTagNameNS('*', 'blip')[0];
            const rid = blip?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed') || blip?.getAttribute('r:embed');
            const img = rid && rels[rid] ? await loadImg(rels[rid].target) : null;
            if (img) g.drawImage(img, box.x, box.y, box.w, box.h);
          } else if (name === 'graphicFrame') {
            const tbl = el.getElementsByTagNameNS('*', 'tbl')[0];
            if (!tbl) continue;
            const cols = [...tbl.getElementsByTagNameNS('*', 'gridCol')].map((c2) => +c2.getAttribute('w') * PX);
            let y = box.y;
            for (const tr of tbl.getElementsByTagNameNS('*', 'tr')) {
              const h = Math.max(+tr.getAttribute('h') * PX, 24);
              let x = box.x;
              [...tr.children].filter((t) => t.localName === 'tc').forEach((tc, i) => {
                const w = cols[i] || 100;
                const fill = fillOf(child(tc, 'tcPr')); if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
                g.strokeStyle = '#9ca3af'; g.lineWidth = 1; g.strokeRect(x, y, w, h);
                drawText(child(tc, 'txBody'), { x, y, w, h }, null);
                x += w;
              });
              y += h;
            }
          } else {
            const spPr = child(el, 'spPr');
            const fill = fillOf(spPr);
            const ln = child(spPr, 'ln'), lnColor = ln ? color(child(ln, 'solidFill')) : null;
            const geom = child(spPr, 'prstGeom')?.getAttribute('prst') || 'rect';
            g.beginPath();
            if (geom === 'ellipse') g.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2, 0, 0, Math.PI * 2);
            else if (geom === 'line' || name === 'cxnSp') { g.moveTo(box.x, box.y); g.lineTo(box.x + box.w, box.y + box.h); }
            else if (geom === 'roundRect' && g.roundRect) g.roundRect(box.x, box.y, box.w, box.h, Math.min(box.w, box.h) * 0.12);
            else g.rect(box.x, box.y, box.w, box.h);
            if (fill && geom !== 'line') { g.fillStyle = fill; g.fill(); }
            if (lnColor) { g.strokeStyle = lnColor; g.lineWidth = Math.max(1, (+ln.getAttribute('w') || 12700) * PX); g.stroke(); }
            drawText(child(el, 'txBody'), box, phType);
          }
        }
      };
      const tree = slide.getElementsByTagNameNS('*', 'spTree')[0];
      if (tree) await drawTree(tree, (b) => b);

      const jpg = await out.embedJpg(dataUrlToBytes(c.toDataURL('image/jpeg', 0.9)));
      const W = CX / 12700, H = CY / 12700;
      out.addPage([W, H]).drawImage(jpg, { x: 0, y: 0, width: W, height: H });
      c.width = c.height = 0;
      progress((s + 1) / slidePaths.length);
    }
    return { blob: new Blob([await out.save()], { type: 'application/pdf' }), name: ctx.h.stem(ctx.files[0].name) + '.pdf',
      note: 'Slides are redrawn from the file: text, shapes, pictures and tables. Charts, SmartArt and animations are not included.' };
  }

  // ------------------------------------------------------------------ generic views
  async function fileInfoView(ctx) {
    const f = ctx.files[0];
    const icon = { docx: '📘', xlsx: '📗', pptx: '📙', html: '🌐', epub: '📚' }[ctx.tool.accept] || '📄';
    ctx.main.innerHTML = `<div class="file-row"><span style="font-size:30px">${icon}</span><div class="meta"><b>${ctx.h.esc(f.name)}</b><small>${ctx.h.fmtSize(f.size)}</small></div>
      <button class="icon-btn" data-act="change" title="Choose another file">↺</button></div>
      <div class="preview-one" style="min-height:220px;color:var(--muted);text-align:center"><div><div style="font-size:64px">${icon}</div><p>Ready to convert to PDF</p></div></div>`;
    ctx.main.querySelector('[data-act=change]').onclick = () => ctx.restart();
  }
  const radio = (name, opts) => opts.map(([v, title, sub], i) =>
    `<label class="choice"><input type="radio" name="${name}" value="${v}" ${i === 0 ? 'checked' : ''}><span><b>${title}</b><small>${sub}</small></span></label>`).join('');
  const pdfView = (ctx) => ctx.h.previewView(ctx);
  const privacy = '<p class="hint">🔒 Converted on your device — the file is never uploaded.</p>';

  const impl = {
    'pdf-to-word': {
      side: () => `<div class="field"><span class="label">Conversion mode</span>${radio('wmode', [
        ['text', 'Editable text', 'Rebuilds paragraphs, bold, sizes. Best for documents.'],
        ['image', 'Exact look', 'Each page as a picture. Looks identical, not editable.']])}</div>${privacy}`,
      view: pdfView, run: pdfToWord,
    },
    'pdf-to-excel': {
      side: () => `<div class="field"><span class="label">Sheets</span>${radio('xmode', [
        ['pages', 'One sheet per page', 'Keeps pages apart'], ['single', 'Everything in one sheet', 'Easier to sort and filter']])}</div>${privacy}`,
      view: pdfView, run: pdfToExcel,
    },
    'pdf-to-pptx': {
      side: () => `<div class="field"><span class="label">Slide quality</span>${radio('pq', [
        ['150', 'High', '150 dpi · recommended'], ['96', 'Compact', 'Smaller file'], ['220', 'Very high', 'For big screens']])}</div>${privacy}`,
      view: pdfView, run: pdfToPptx,
    },
    'pdf-to-html': {
      side: () => `<div class="field"><span class="label">Layout</span>${radio('hmode', [
        ['layout', 'Same as PDF', 'Page images with selectable, searchable text'], ['text', 'Reflowing text', 'Clean article-style page that adapts to phones']])}</div>${privacy}`,
      view: pdfView, run: pdfToHtml,
    },
    'pdf-to-epub': { side: () => `<p class="hint">Text is rebuilt into paragraphs so it reflows on any e-reader. Scanned pages are kept as images.</p>${privacy}`, view: pdfView, run: pdfToEpub },
    'word-to-pdf': { side: () => `<p class="hint">Headings, paragraphs, lists, tables and images are kept.</p>${privacy}`, view: fileInfoView, run: wordToPdf },
    'excel-to-pdf': { side: () => `<p class="hint">Every sheet is added. Wide sheets switch to landscape automatically.</p>${privacy}`, view: fileInfoView, run: excelToPdf },
    'pptx-to-pdf': { side: () => `<p class="hint">One PDF page per slide, same size as the presentation.</p>${privacy}`, view: fileInfoView, run: pptxToPdf },
    'html-to-pdf': { side: () => `<p class="hint">The page is laid out on A4 paper. Scripts are not run.</p>${privacy}`, view: fileInfoView, run: htmlFileToPdf },
    'epub-to-pdf': { side: () => `<p class="hint">Chapters start on a new page. Images are included.</p>${privacy}`, view: fileInfoView, run: epubToPdf },
  };

  return { impl, htmlToPdf };
})();
