/* AI PDF Guru — information pages: /about/, /pricing/ (every language) and /compare/ (COMPARE_LANGS only),
 * plus the "not affiliated with PDF Guru" notice shown in the footer.
 * English texts are below; translations are in /i18n/<code>.js → I18n.pages('<code>', {...}) with the same keys. */
window.InfoPages = (() => {
  'use strict';
  const EMAIL = 'contact@aipdfguru.com';
  const SOURCE = '/source/ai-pdf-guru-source.zip';
  const REPO = 'https://github.com/napilbritel/ai-pdf-guru';
  // languages that have a /compare/ page (others link to the English one)
  const COMPARE_LANGS = ['en', 'fr', 'es', 'pt', 'de', 'ar'];

  const EN = {
    nav: { about: 'About', pricing: 'Pricing (free)', compare: 'Compare' },
    notAffiliated: 'AI PDF Guru (aipdfguru.com) is an independent open-source project and is not affiliated with PDF Guru (pdfguru.com). If you are looking for a refund or an account for pdfguru.com, please contact that company directly.',
    toolAnswer: 'Free, in 3 steps, with no sign-up. Your file is processed in your browser and never uploaded.',
    home: 'Home',
    pricing: {
      title: 'Pricing: Free, No Subscription, No Account | AI PDF Guru',
      meta: 'AI PDF Guru is free: no subscription, no account and no paid plan. All {tools} PDF tools run in your browser and your files never leave your device.',
      h1: 'AI PDF Guru is free',
      lead: 'No subscription, no account, no paid plan. Every tool is free to use, with no limit on the number of files.',
      points: [
        'All {tools} tools are free: edit, sign, merge, split, compress and convert.',
        'No account and no email address needed.',
        'No watermark is added to your files.',
        'We never ask for card details. If someone asks you to pay for AI PDF Guru, it is not us.',
      ],
      whyH: 'Why is it free?',
      why: 'The tools run in your own browser, so there are no servers processing your files and nothing to charge for. The project is open source (AGPL), and its code is public.',
      refundH: 'Looking for a refund or a subscription?',
    },
    about: {
      title: 'About AI PDF Guru: Free, Private, Open-Source PDF Tools',
      meta: 'AI PDF Guru is a free, open-source set of {tools} PDF tools that run in your browser. Files are processed on your device and never uploaded. No sign-up.',
      h1: 'About AI PDF Guru',
      lead: 'AI PDF Guru is a free set of {tools} PDF tools for anyone who needs to edit, sign, merge, compress or convert a document without installing software or creating an account. It is free, it works entirely in your browser so your files never leave your device, and it is open source.',
      whoH: 'Who makes it',
      who: 'AI PDF Guru is an independent project operated by Nanobenl LLC (United States). It was launched in 2026 and is available in {langs} languages.',
      whyH: 'Why we built it',
      why: 'Many online PDF tools work by uploading your document to a server. For contracts, IDs, bank statements or medical papers, that is a real risk. We wanted tools that do the work on your own device, so private documents stay private.',
      howH: 'How it works',
      how: 'When you open a file, your browser reads it and processes it with open-source libraries such as pdf.js and pdf-lib. Nothing is sent to a server: the result is created on your device and downloaded straight away. You can check it yourself in your browser’s developer tools (Network tab): no file is sent.',
      factsH: 'Key facts',
      facts: [
        ['Price', 'Free, no paid plan'],
        ['Account', 'Not needed'],
        ['Your files', 'Processed on your device, never uploaded'],
        ['Licence', 'Open source (AGPL-3.0)'],
        ['Tools', '{tools}'],
        ['Languages', '{langs}'],
      ],
      sourceLink: 'Download the source code',
      contactH: 'Contact',
      contact: 'Questions or feedback: {email}.',
    },
    compare: {
      title: 'Free iLovePDF, Smallpdf & Acrobat Alternative | AI PDF Guru',
      meta: 'Looking for a free alternative to iLovePDF, Smallpdf or Adobe Acrobat? AI PDF Guru edits and converts PDFs in your browser: no upload, no account, no fee.',
      h1: 'A free, private alternative to iLovePDF, Smallpdf and Adobe Acrobat',
      lead: 'Use AI PDF Guru if you want to edit, sign, merge, compress or convert PDFs for free, without creating an account and without uploading your files to a server. It is a good fit for confidential documents, because the work is done by your own browser.',
      factsH: 'AI PDF Guru in facts',
      facts: [
        ['Price', 'Free, no paid plan'],
        ['Account needed', 'No'],
        ['Where your files are processed', 'In your browser, on your device (never uploaded)'],
        ['Open source', 'Yes (AGPL-3.0)'],
        ['Number of tools', '{tools}'],
        ['Languages', '{langs}'],
        ['File limits', 'No limit on the number of files; size is limited only by your device’s memory'],
        ['Install as an app', 'Yes (PWA, from the browser)'],
        ['Phones and tablets', 'Works in mobile browsers'],
        ['Watermark', 'None'],
        ['Scanned PDFs (OCR)', 'Not available yet'],
      ],
      diffH: 'What is different',
      diff: 'Many online PDF services work by uploading your document to a server, converting it there and sending the result back. AI PDF Guru does the work in your browser instead, so the file never has to leave your device. There is also nothing to buy: no subscription, no daily limit and no watermark.',
      bestH: 'Best for',
      best: [
        'Confidential documents: contracts, IDs, bank statements, medical records',
        'Quick everyday jobs, without creating an account',
        'Offices and schools where you cannot install software',
        'Phones and shared computers',
      ],
      notH: 'When another tool may suit you better',
      not: 'If you need text recognition (OCR) for scanned documents, real-time collaboration or cloud storage for your files, a desktop or cloud PDF suite may suit you better. AI PDF Guru focuses on fast, private and free tools.',
      cta: 'Try the most used tools:',
    },
  };

  const lang = I18n.lang;
  const P = (window.I18n && I18n.page && I18n.page()) || {};
  // a translated block when it exists, else English
  const get = (k) => P[k] || EN[k];
  const fill = (s) => String(s)
    .replace(/\{tools\}/g, (window.AppTools ? AppTools.TOOLS.length : 28))
    .replace(/\{langs\}/g, I18n.LANGS.length)
    .replace(/\{email\}/g, `<a href="mailto:${EMAIL}">${EMAIL}</a>`);
  const hasCompare = (code = lang) => COMPARE_LANGS.includes(code);
  const IDS = ['about', 'pricing', 'compare'];
  const exists = (id, code = lang) => IDS.includes(id) && (id !== 'compare' || hasCompare(code));

  // link to /compare/: the visitor's language when it has one, else the English page (hreflang stops I18n.localize)
  const compareLink = (text) => (hasCompare() ? `<a href="/compare/">${text}</a>` : `<a href="/compare/" hreflang="en">${text}</a>`);

  const meta = (id) => { const x = get(id); return { title: fill(x.title), meta: fill(x.meta) }; };
  const hero = (x) => `<section class="tool-hero cat-edit"><div class="container">
      <div class="breadcrumb"><a href="/">${fill(get('home') || 'Home')}</a> <span>›</span> <span>${fill(get('nav')[x.id] || x.id)}</span></div>
      <h1>${fill(x.h1)}</h1><p>${fill(x.lead)}</p></div></section>`;
  const note = () => `<div class="legal-note">${fill(get('notAffiliated'))}</div>`;
  const table = (rows) => `<table class="facts"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${fill(k)}</th><td>${fill(v)}</td></tr>`).join('')}</tbody></table>`;
  const popular = () => ['edit-pdf', 'pdf-to-word', 'merge-pdf', 'compress-pdf'].filter((id) => window.AppTools && AppTools.TOOLS.some((t) => t.id === id))
    .map((id) => AppTools.card(AppTools.TOOLS.find((t) => t.id === id))).join('');

  function render(id, app) {
    if (!exists(id)) return false;
    const x = { ...get(id), id };
    document.title = fill(x.title);
    let body = '';
    if (id === 'pricing') {
      body = `<ul class="checks">${x.points.map((p) => `<li>${fill(p)}</li>`).join('')}</ul>
        <h2>${fill(x.whyH)}</h2><p>${fill(x.why)} <a href="${SOURCE}">${fill(get('about').sourceLink)}</a> · <a href="${REPO}" rel="noopener">GitHub</a></p>
        <h2>${fill(x.refundH)}</h2>${note()}`;
    } else if (id === 'about') {
      body = `<h2>${fill(x.whoH)}</h2><p>${fill(x.who)}</p>
        <h2>${fill(x.whyH)}</h2><p>${fill(x.why)}</p>
        <h2>${fill(x.howH)}</h2><p>${fill(x.how)}</p>
        <h2>${fill(x.factsH)}</h2>${table(x.facts)}<p><a href="${SOURCE}">${fill(x.sourceLink)}</a> · <a href="${REPO}" rel="noopener">GitHub</a> · <a href="/pricing/">${fill(get('nav').pricing)}</a> · ${compareLink(fill(get('nav').compare))}</p>
        <h2>${fill(x.contactH)}</h2><p>${fill(x.contact)}</p>
        <p><a href="/legal/terms/">${I18n.T('Terms')}</a> · <a href="/legal/privacy/">${I18n.T('Privacy')}</a> · <a href="/legal/cookies/">${I18n.T('Cookies')}</a></p>
        ${note()}`;
    } else {
      body = `<h2>${fill(x.factsH)}</h2>${table(x.facts)}
        <h2>${fill(x.diffH)}</h2><p>${fill(x.diff)}</p>
        <h2>${fill(x.bestH)}</h2><ul class="checks">${x.best.map((p) => `<li>${fill(p)}</li>`).join('')}</ul>
        <h2>${fill(x.notH)}</h2><p>${fill(x.not)}</p>
        <p><a href="/about/">${fill(get('nav').about)}</a> · <a href="/pricing/">${fill(get('nav').pricing)}</a></p>`;
    }
    window.paintApp(app, `${hero(x)}
      <div class="container tool-info info-page">${body}</div>
      ${id === 'compare' ? `<div class="container related"><h2>${fill(x.cta)}</h2><div class="tool-grid">${popular()}</div></div>` : ''}`);
    return true;
  }

  // footer: links to the info pages + the notice (the shell has empty placeholders)
  function footer() {
    const nav = get('nav');
    const links = document.getElementById('infoLinks');
    if (links) links.innerHTML = `<a href="/about/">${fill(nav.about)}</a><a href="/pricing/">${fill(nav.pricing)}</a>${compareLink(fill(nav.compare))}`;
    const n = document.getElementById('notAffiliated');
    if (n) n.textContent = fill(get('notAffiliated'));
  }

  return { COMPARE_LANGS, IDS, exists, hasCompare, render, footer, meta, compareLink, toolAnswer: () => fill(get('toolAnswer')), nav: () => get('nav'), EN };
})();
