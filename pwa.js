/* AI PDF Guru — registers the service worker so the site can be installed as an app (PWA). */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
