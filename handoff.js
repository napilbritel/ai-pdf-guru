/* Pass files between pages (landing → editor) through IndexedDB. */
window.Handoff = (() => {
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open('ai-pdf-guru', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('handoff');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('handoff', mode), st = t.objectStore('handoff');
      const out = fn(st);
      t.oncomplete = () => res(out.result); t.onerror = () => rej(t.error);
    });
  };
  return {
    put: (files) => tx('readwrite', (st) => st.put([...files], 'files')),
    async take() {
      try {
        const files = await tx('readonly', (st) => st.get('files'));
        await tx('readwrite', (st) => st.delete('files'));
        return files || [];
      } catch { return []; }
    },
  };
})();
