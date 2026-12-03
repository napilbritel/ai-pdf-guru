/* AI PDF Guru — languages. English lives at the site root (/pdf-to-word/); every other language under its own
   prefix (/fr/pdf-to-word/). Translations are in /i18n/<code>.js and are keyed by the English text. */
window.I18n = (() => {
  // code = URL prefix, flag = file in /icons/flags/, hreflang = value for <link rel="alternate">, locale = Open Graph locale
  const LANGS = [
    { code: 'en', flag: 'gb', name: 'English', hreflang: 'en', locale: 'en_US' },
    { code: 'fr', flag: 'fr', name: 'Français', hreflang: 'fr', locale: 'fr_FR' },
    { code: 'es', flag: 'es', name: 'Español', hreflang: 'es', locale: 'es_ES' },
    { code: 'pt', flag: 'br', name: 'Português', hreflang: 'pt', locale: 'pt_BR' },
    { code: 'de', flag: 'de', name: 'Deutsch', hreflang: 'de', locale: 'de_DE' },
    { code: 'it', flag: 'it', name: 'Italiano', hreflang: 'it', locale: 'it_IT' },
    { code: 'nl', flag: 'nl', name: 'Nederlands', hreflang: 'nl', locale: 'nl_NL' },
    { code: 'pl', flag: 'pl', name: 'Polski', hreflang: 'pl', locale: 'pl_PL' },
    { code: 'tr', flag: 'tr', name: 'Türkçe', hreflang: 'tr', locale: 'tr_TR' },
    { code: 'ru', flag: 'ru', name: 'Русский', hreflang: 'ru', locale: 'ru_RU' },
    { code: 'uk', flag: 'ua', name: 'Українська', hreflang: 'uk', locale: 'uk_UA' },
    { code: 'ar', flag: 'sa', name: 'العربية', hreflang: 'ar', locale: 'ar_AR', dir: 'rtl' },
    { code: 'id', flag: 'id', name: 'Bahasa Indonesia', hreflang: 'id', locale: 'id_ID' },
    { code: 'ms', flag: 'my', name: 'Bahasa Melayu', hreflang: 'ms', locale: 'ms_MY' },
    { code: 'vi', flag: 'vn', name: 'Tiếng Việt', hreflang: 'vi', locale: 'vi_VN' },
    { code: 'th', flag: 'th', name: 'ไทย', hreflang: 'th', locale: 'th_TH' },
    { code: 'ja', flag: 'jp', name: '日本語', hreflang: 'ja', locale: 'ja_JP' },
    { code: 'ko', flag: 'kr', name: '한국어', hreflang: 'ko', locale: 'ko_KR' },
    { code: 'zh', flag: 'cn', name: '简体中文', hreflang: 'zh-Hans', locale: 'zh_CN' },
    { code: 'hi', flag: 'in', name: 'हिन्दी', hreflang: 'hi', locale: 'hi_IN' },
    { code: 'sv', flag: 'se', name: 'Svenska', hreflang: 'sv', locale: 'sv_SE' },
    { code: 'ro', flag: 'ro', name: 'Română', hreflang: 'ro', locale: 'ro_RO' },
    { code: 'cs', flag: 'cz', name: 'Čeština', hreflang: 'cs', locale: 'cs_CZ' },
  ];
  // languages whose translation file exists in /i18n/ (add the code here when a new file is added)
  const READY = ['en', 'fr', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'ar', 'id', 'ms', 'vi', 'th', 'ja', 'ko', 'zh', 'hi', 'sv', 'ro', 'cs'];
  LANGS.splice(0, LANGS.length, ...LANGS.filter((l) => READY.includes(l.code)));
  const byCode = Object.fromEntries(LANGS.map((l) => [l.code, l]));
  const m = location.pathname.match(/^\/([a-z]{2})(?=\/|$)/);
  const lang = m && byCode[m[1]] && m[1] !== 'en' ? m[1] : 'en';
  const info = byCode[lang];
  const prefix = lang === 'en' ? '' : '/' + lang;
  document.documentElement.lang = info.hreflang;
  document.documentElement.dir = info.dir || 'ltr';

  const packs = {};
  const pack = () => packs[lang] || {};
  const add = (code, p) => { packs[code] = p; };
  // extra content for some tools (longer help sections and their headings)
  const extend = (code, x) => {
    const p = packs[code]; if (!p) return;
    if (x.labels) p.labels = x.labels;
    // tools and categories added after the first version of the file
    if (x.cats) p.cats = { ...p.cats, ...x.cats };
    Object.entries(x.tools || {}).forEach(([id, tl]) => { p.tools = p.tools || {}; p.tools[id] = { ...tl }; });
    Object.entries(x.more || {}).forEach(([id, m]) => { if (p.tools?.[id]) p.tools[id].more = m; });
    // `choose` alone, for tools whose longer help was added earlier
    Object.entries(x.choose || {}).forEach(([id, c]) => { if (p.tools?.[id]?.more) p.tools[id].more.choose = c; });
  };
  // texts of the info pages (/about/, /pricing/, /compare/ and the footer notice), see pages.js
  const pagesData = {};
  const pages = (code, x) => { pagesData[code] = x; };
  const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? '')) : s);
  const T = (s, vars) => fill((pack().ui && pack().ui[s]) || s, vars);

  // pages that exist only in English (legal texts, guides, the editor) and files keep their URL
  const SHARED = /^\/(editor\.html|legal\/|guides\/|[^?#]*\.[a-z0-9]+(?:[?#]|$))/i;
  const url = (p) => (SHARED.test(p) ? p : prefix + p);
  const localize = (root = document) => {
    if (!prefix) return;
    root.querySelectorAll('a[href^="/"]:not([hreflang])').forEach((a) => {
      const h = a.getAttribute('href');
      if (h === prefix || h.startsWith(prefix + '/')) return;
      a.setAttribute('href', url(h));
    });
  };
  const path = () => location.pathname.slice(prefix.length) || '/'; // the page path without the language prefix
  const href = (code, p) => (code === 'en' ? '' : '/' + code) + p;

  return {
    LANGS, lang, info, prefix, add, extend, pages, T, url, localize, path, href,
    page: () => pagesData[lang],
    tool: (id) => pack().tools?.[id],
    cat: (k) => pack().cats?.[k],
    home: () => pack().home,
    banner: () => pack().banner,
    labels: () => (lang === 'en' ? null : pack().labels),
  };
})();
