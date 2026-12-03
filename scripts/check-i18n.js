#!/usr/bin/env node
/* Checks every /i18n/<code>.js file: all interface texts, all tools, title and description lengths.
   Usage: node scripts/check-i18n.js            (all languages)
          node scripts/check-i18n.js fr es      (some languages) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const keys = JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n-keys.json'), 'utf8'));
const tools = ['edit-pdf', 'sign-pdf', 'annotate-pdf', 'add-watermark', 'add-page-numbers', 'merge-pdf', 'split-pdf', 'organize-pdf', 'extract-pdf-pages', 'delete-pdf-pages', 'rotate-pdf', 'compress-pdf', 'crop-pdf', 'pdf-to-word', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-excel', 'pdf-to-pptx', 'pdf-to-html', 'pdf-to-epub', 'pdf-to-text', 'word-to-pdf', 'jpg-to-pdf', 'png-to-pdf', 'excel-to-pdf', 'pptx-to-pdf', 'html-to-pdf', 'epub-to-pdf',
  'compress-image', 'compress-video', 'compress-office', 'protect-pdf', 'unlock-pdf', 'redact-pdf', 'flatten-pdf', 'grayscale-pdf', 'ocr-pdf', 'convert-image', 'resize-image', 'video-to-mp3', 'video-to-gif'];
const cats = ['edit', 'organize', 'optimize', 'convertFrom', 'convertTo', 'security', 'media'];
const codes = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(ROOT, 'i18n')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
let bad = 0;
for (const code of codes) {
  const packs = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'i18n', code + '.js'), 'utf8'), { I18n: { add: (c, p) => (packs[c] = p), pages: () => {}, extend: (c, x) => { if (packs[c]) { if (x.labels) packs[c].labels = x.labels; if (x.cats) Object.assign(packs[c].cats, x.cats); Object.entries(x.tools || {}).forEach(([id, tl]) => (packs[c].tools[id] = { ...tl })); Object.entries(x.more || {}).forEach(([id, m]) => { if (packs[c].tools[id]) packs[c].tools[id].more = m; }); } } } });
  const p = packs[code], err = [];
  if (!p) { console.log(code, 'no I18n.add for this code'); bad++; continue; }
  const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const k of keys) {
    const v = p.ui?.[k];
    if (!v) err.push('missing text: ' + k);
    else if (vars(v) !== vars(k)) err.push('placeholders differ: ' + k);
  }
  for (const k of Object.keys(p.ui || {})) if (!keys.includes(k)) err.push('unknown key: ' + k);
  for (const c of cats) if (!p.cats?.[c]) err.push('missing category: ' + c);
  const len = (s, a, b, what) => { if (!s || s.length < a || s.length > b) err.push(`${what}: ${s ? s.length : 0} chars (want ${a}-${b})`); };
  // Chinese, Japanese and Korean characters are about twice as wide in search results, so their descriptions are shorter
  const [mMin, mMax] = ['zh', 'ja', 'ko'].includes(code) ? [40, 120] : [70, 160];
  len(p.home?.title, 20, 65, 'home title'); len(p.home?.meta, mMin, mMax, 'home meta');
  const titles = new Set();
  for (const id of tools) {
    const t = p.tools?.[id];
    if (!t) { err.push('missing tool: ' + id); continue; }
    ['name', 'desc'].forEach((f) => t[f] || err.push(`${id}: missing ${f}`));
    len(t.title, 20, 65, id + ' title'); len(t.meta, mMin, mMax, id + ' meta');
    if (titles.has(t.title)) err.push(id + ': duplicate title'); titles.add(t.title);
    if (!t.intro?.length) err.push(id + ': missing intro');
    if (!t.points?.length) err.push(id + ': missing points');
    if (!t.faq?.length || t.faq.some((x) => x.length !== 2)) err.push(id + ': faq must be [question, answer] pairs');
  }
  for (const [id, t] of Object.entries(p.tools || {})) {
    if (!t.more) continue;
    ['uses', 'can', 'cannot', 'compare', 'tips', 'faq'].forEach((f) => Array.isArray(t.more[f]) && t.more[f].length || err.push(`${id}: more.${f} missing`));
    if (!p.labels) err.push('labels missing (needed by more)');
  }
  if (!p.banner?.text?.includes('{privacy}') || !p.banner.text.includes('{cookies}') || !p.banner.accept) err.push('banner incomplete');
  console.log(code, err.length ? `${err.length} problem(s)` : 'OK');
  err.slice(0, 40).forEach((e) => console.log('   ', e));
  bad += err.length;
}
process.exit(bad ? 1 : 0);
