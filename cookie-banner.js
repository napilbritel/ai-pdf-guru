/* AI PDF Guru — cookie notice. Shows until the visitor clicks "J'accepte"; the choice is remembered in localStorage. */
(() => {
  'use strict';
  const KEY = 'aipdfguru-cookie-consent';
  try { if (localStorage.getItem(KEY)) return; } catch {}

  const css = `
.cookie-bar{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:980px;margin:0 auto;display:flex;align-items:center;gap:18px;
  padding:16px 18px 16px 20px;background:#16161a;color:#e4e4e7;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);
  font:14px/1.5 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:cookieIn .35s ease-out}
.cookie-bar p{margin:0;flex:1}
.cookie-bar a{color:#ff8a70;font-weight:700;text-decoration:underline;text-underline-offset:2px}
.cookie-bar a:hover{color:#fff}
.cookie-bar .ck-ico{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:rgba(255,90,54,.15);font-size:20px}
.cookie-bar button{flex:none;border:0;border-radius:999px;padding:11px 22px;font:inherit;font-weight:800;color:#fff;cursor:pointer;
  background:#eb1000;box-shadow:0 6px 16px rgba(235,16,0,.35);transition:background .15s}
.cookie-bar button:hover{background:#c40c00}
.cookie-bar.out{animation:cookieOut .25s ease-in forwards}
@keyframes cookieIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
@keyframes cookieOut{to{opacity:0;transform:translateY(20px)}}
@media (max-width:640px){.cookie-bar{flex-direction:column;align-items:stretch;gap:12px;left:10px;right:10px;bottom:10px}.cookie-bar .ck-ico{display:none}.cookie-bar button{width:100%}}`;

  // French text (as requested) by default; other languages can supply their own in /i18n/<code>.js
  const FR = {
    text: "AI PDF Guru et nos partenaires utilisent des cookies. En utilisant ce site, vous acceptez l'utilisation de cookies telle que décrite dans notre {privacy} et notre {cookies}.",
    privacy: 'politique de confidentialité', cookies: 'politique de suivi des cookies', accept: "J'accepte",
  };
  const show = () => {
    const tr = (window.I18n && I18n.banner()) || FR;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    const bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookies');
    bar.innerHTML = `
      <span class="ck-ico" aria-hidden="true">🍪</span>
      <p>${(tr.text).replace('{privacy}', `<a href="/legal/privacy/">${tr.privacy}</a>`).replace('{cookies}', `<a href="/legal/cookies/">${tr.cookies}</a>`)}</p>
      <button type="button">${tr.accept}</button>`;
    bar.querySelector('button').onclick = () => {
      try { localStorage.setItem(KEY, new Date().toISOString()); } catch {}
      bar.classList.add('out');
      setTimeout(() => bar.remove(), 260);
    };
    document.body.appendChild(bar);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', show) : show();
})();
