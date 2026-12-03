/* AI PDF Guru — legal pages (/legal/<slug>/).
 * Company details are in COMPANY below. Have the texts checked by a lawyer. */
window.LegalPages = (() => {
  'use strict';

  // ------------------------------------------------------------------ edit these values
  const COMPANY = {
    brand: 'AI PDF Guru',
    name: 'Nanobenl LLC',
    address: 'United States',
    email: 'contact@aipdfguru.com',
    website: 'https://aipdfguru.com',
    country: 'the United States of America', // governing law
    courts: 'the United States',       // competent courts
    updated: '21 November 2026',
    sourceUrl: 'https://aipdfguru.com/source/ai-pdf-guru-source.zip', // complete source code (required by the AGPL licence), made by scripts/build.py
  };

  const C = COMPANY;
  const mail = `<a href="mailto:${C.email}">${C.email}</a>`;

  const PAGES = [
    {
      slug: 'terms', title: 'Terms of Service', fr: 'Conditions générales',
      intro: `These terms explain the rules for using ${C.brand}. By using the website you agree to them.`,
      body: `
<h2>1. Who we are</h2>
<p>${C.brand} (the “Service”) is operated by ${C.name}, ${C.address} (“we”, “us”). You can contact us at ${mail}.</p>

<h2>2. The Service</h2>
<p>${C.brand} provides online tools to edit, sign, organize, compress and convert PDF and office documents. The tools run inside your web browser: your files are opened and processed on your own device and are not uploaded to our servers.</p>
<p>The Service is free of charge: there is no subscription, no paid plan and no account (see <a href="/pricing/">Pricing</a>). We may add, change or remove features at any time.</p>

<h2>3. Who can use it</h2>
<p>You must be at least 16 years old, or the age of digital consent in your country, to use the Service. If you use it on behalf of a company, you confirm that you are allowed to accept these terms for that company.</p>

<h2>4. Your files and your responsibility</h2>
<ul>
  <li>You keep all rights to the documents you open with the Service. We do not claim any ownership of them.</li>
  <li>You must have the right to view, edit and convert the documents you use.</li>
  <li>You must not use the Service to forge, falsify or alter documents in order to deceive anyone (for example official documents, invoices, certificates or signatures of other people), or for any illegal purpose.</li>
  <li>Always keep a copy of your original file. Check every result before you rely on it or send it to someone.</li>
</ul>

<h2>5. Acceptable use</h2>
<p>You agree not to: disrupt or overload the Service; try to bypass its security; copy, resell or redistribute the Service or its code without permission; or use automated systems to access it in a way that harms other users.</p>

<h2>6. Third-party components</h2>
<p>The Service uses open-source libraries (such as pdf.js, pdf-lib, MuPDF, SheetJS, mammoth, html2canvas, PptxGenJS and JSZip) that are loaded from public content-delivery networks. These components are provided under their own licences.</p>

<h2>7. Intellectual property</h2>
<p>The ${C.brand} name, logo, design and website content belong to ${C.name} or its licensors. You may not use them without our written permission, except as needed to use the Service normally.</p>

<h2>8. No warranty</h2>
<p>The Service is provided “as is” and “as available”. Conversions and text editing rebuild documents automatically, so the result may differ from the original (layout, fonts, tables, images). We do not guarantee that the Service will be uninterrupted, error-free or suitable for a particular purpose.</p>

<h2>9. Limitation of liability</h2>
<p>To the extent allowed by law, we are not liable for indirect or consequential losses, loss of data, loss of profit, or damage caused by the use of documents produced with the Service. Nothing in these terms limits liability that cannot be limited by law, including your rights as a consumer.</p>

<h2>10. Changes</h2>
<p>We may update these terms. The date at the top of this page shows the latest version. If a change is important, we will show a notice on the website. Continuing to use the Service after a change means you accept the new terms.</p>

<h2>11. Governing law</h2>
<p>These terms are governed by the laws of ${C.country}. Any dispute will be handled by the competent courts of ${C.courts}, unless consumer law in your country gives you the right to go to your local courts.</p>

<h2>12. Contact</h2>
<p>Questions about these terms: ${mail}.</p>

<h2 id="source">13. Open-source licence and source code</h2>
<p>${C.brand} is free software. Its source code is published under the GNU Affero General Public License version 3 (AGPL-3.0), because it includes MuPDF, which is distributed under that licence. You can get the complete source code of the version running on this website here: <a href="${C.sourceUrl}" rel="noopener">${C.sourceUrl}</a>. The development history is on GitHub: <a href="https://github.com/napilbritel/ai-pdf-guru" rel="noopener">github.com/napilbritel/ai-pdf-guru</a>.</p>`,
    },
    {
      slug: 'refund', title: 'Refund Policy', fr: 'Politique de remboursement',
      intro: `${C.brand} is free, so there are no payments to refund.`,
      body: `
<div class="legal-note"><b>Nothing to refund.</b> ${C.brand} is free and sells nothing, so there is nothing to refund. See <a href="/pricing/">Pricing</a>.</div>
<div class="legal-note">${C.brand} (aipdfguru.com) is an independent open-source project and is not affiliated with PDF Guru (pdfguru.com). If you are looking for a refund or an account for pdfguru.com, please contact that company directly.</div>

<h2>1. No payments</h2>
<p>Because the Service has no subscriptions and no paid features, we never charge you and there is nothing to refund.</p>

<h2>2. Unexpected charges</h2>
<p>If you see a charge that mentions ${C.brand}, it was not made by us. Contact your bank or card provider, and let us know at ${mail} so we can warn other users.</p>

<h2>3. If this ever changes</h2>
<p>If paid features are introduced in the future, a full refund policy will be published here before any payment is possible.</p>

<h2>4. Contact</h2>
<p>Questions: ${mail}.</p>`,
    },
    {
      slug: 'privacy', title: 'Privacy Policy', fr: 'Politique de confidentialité',
      intro: 'What data is involved when you use the Service, and your rights.',
      body: `
<div class="legal-note"><b>In short:</b> your documents are processed in your own browser and are never uploaded to us. The Service is free, we don't ask for an account or payment, we don't set advertising or tracking cookies, and we don't sell data.</div>

<h2>1. Controller</h2>
<p>The data controller is ${C.name}, ${C.address}. Contact: ${mail}.</p>

<h2>2. Your documents</h2>
<p>When you open a file, it is read and processed by your web browser on your device. Your documents are <b>not sent to our servers</b> and we cannot see them. When you close the page, the files are released from memory.</p>
<p>When you open a file from a tool page in the editor, the file is passed to the editor through your browser's local storage (IndexedDB) on your device and is deleted as soon as the editor has opened it.</p>

<h2>3. Data that is processed when you visit</h2>
<p>Like any website, the servers that deliver the pages and libraries receive technical information needed to send them to you:</p>
<ul>
  <li><b>Our web host</b> — IP address, browser type, requested page and time, kept in short-lived server logs for security and troubleshooting.</li>
  <li><b>Content-delivery networks</b> (cdnjs.cloudflare.com, cdn.jsdelivr.net) — deliver the open-source libraries the tools use. They receive your IP address and browser information.</li>
</ul>
<p>These providers process the data under their own privacy policies. The legal basis is our legitimate interest in delivering a working and secure website (Art. 6(1)(f) GDPR, where applicable).</p>

<h2>4. Contacting us</h2>
<p>If you email us, we use your email address and message only to answer you, and keep them as long as needed for that purpose.</p>


<h2>5. What we don't do</h2>
<ul>
  <li>We don't read, store, analyse or use your documents.</li>
  <li>We don't use advertising or tracking cookies.</li>
  <li>We don't sell or rent personal data.</li>
</ul>

<h2>6. International transfers</h2>
<p>Some providers listed above may process data outside your country. Where required, they rely on appropriate safeguards such as Standard Contractual Clauses.</p>

<h2>7. Your rights</h2>
<p>Depending on where you live (for example under the GDPR in Europe, the CCPA in California or Moroccan law 09-08), you can ask to access, correct or delete your personal data, object to or limit its processing, and receive a copy of it. Write to ${mail}. You can also complain to your data-protection authority (for example the CNDP in Morocco or the CNIL in France).</p>

<h2>8. Children</h2>
<p>The Service is not aimed at children under 16 and we do not knowingly collect their data.</p>

<h2>9. Changes</h2>
<p>We may update this policy. The date at the top shows the latest version.</p>`,
    },
    {
      slug: 'cookies', title: 'Cookie Policy', fr: 'Politique relative aux cookies',
      intro: 'Which cookies and similar technologies the website uses.',
      body: `
<div class="legal-note"><b>In short:</b> ${C.brand} does not set any cookies. It only uses your browser's local storage to pass a file from a tool page to the editor and to remember that you closed the cookie notice.</div>

<h2>1. What are cookies?</h2>
<p>Cookies are small text files that a website saves in your browser. Similar technologies, such as local storage and IndexedDB, let a website keep data on your device.</p>

<h2>2. What we use</h2>
<table class="legal-table" tabindex="0">
  <thead><tr><th>Name</th><th>Type</th><th>Purpose</th><th>Duration</th></tr></thead>
  <tbody>
    <tr><td>ai-pdf-guru</td><td>IndexedDB (your device)</td><td>Passes the file you chose on a tool page to the editor. Strictly necessary.</td><td>Deleted as soon as the editor opens the file</td></tr>
    <tr><td>aipdfguru-cookie-consent</td><td>Local storage (your device)</td><td>Remembers that you closed the cookie notice, so it is not shown again.</td><td>Until you clear your browser data</td></tr>
  </tbody>
</table>
<p>This storage is strictly necessary for the website to work as you asked, so it does not require consent. It never leaves your device.</p>

<h2>3. Third parties</h2>
<p>We do not use analytics, advertising or social-media cookies. The library providers listed in our <a href="/legal/privacy/">Privacy Policy</a> may receive technical data such as your IP address when they deliver files, but we do not ask them to set cookies.</p>

<h2>4. If this changes</h2>
<p>If we ever add cookies that are not strictly necessary (for example analytics), we will update this page and ask for your consent first with a cookie banner.</p>

<h2>5. Managing storage</h2>
<p>You can delete cookies and site data at any time in your browser settings (usually under Privacy → Site data). The tools keep working.</p>

<h2>6. Contact</h2>
<p>Questions: ${mail}.</p>`,
    },
  ];
  const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));

  function render(slug, app) {
    const page = bySlug[slug] || PAGES[0];
    document.title = `${page.title} | ${C.brand}`;
    (window.paintApp || ((el, h) => { el.innerHTML = h; }))(app, `
      <section class="legal-hero">
        <div class="container">
          <div class="breadcrumb"><a href="/">Home</a> <span>›</span> <span>Legal</span> <span>›</span> <span>${page.title}</span></div>
          <h1>${page.title}</h1>
          <p>${page.intro}</p>
          <span class="legal-date">Last updated: ${C.updated}</span>
        </div>
      </section>
      <div class="container legal-wrap">
        <nav class="legal-nav" aria-label="Legal pages">
          <p class="legal-nav-title">Legal information</p>
          ${PAGES.map((p) => `<a href="/legal/${p.slug}/" class="${p === page ? 'on' : ''}"${p === page ? ' aria-current="page"' : ''}>${p.title}<small>${p.fr}</small></a>`).join('')}
        </nav>
        <article class="legal-body">${page.body}</article>
      </div>`);
  }

  return { PAGES, render, COMPANY };
})();
