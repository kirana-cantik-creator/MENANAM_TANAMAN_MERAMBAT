'use strict';
const STORES = ['kebun','tanaman','jadwal','panen','pengeluaran','belanja','galeri','perkembangan','chat','catatan','info'];
const DB = {
  db: null, mem: null,
  open() {
    return new Promise(res => {
      const fallback = () => { this.mem = Object.fromEntries(STORES.map(s => [s, new Map()])); res(false); };
      try {
        const r = indexedDB.open('kirana-kebun', 2);
        r.onupgradeneeded = () => STORES.forEach(s => r.result.objectStoreNames.contains(s) || r.result.createObjectStore(s, { keyPath: 'id' }));
        r.onsuccess = () => { this.db = r.result; res(true); };
        r.onerror = fallback; r.onblocked = () => alert('Tutup tab aplikasi lain, lalu muat ulang.');
      } catch (e) { fallback(); }
    });
  },
  tx(stores, mode, fn) {
    return new Promise((res, rej) => {
      const t = this.db.transaction(stores, mode);
      const out = fn(t);
      t.oncomplete = () => res(out && out.result);
      t.onerror = t.onabort = () => rej(t.error || new Error('Penyimpanan gagal'));
    });
  },
  all(s) { return this.mem ? Promise.resolve([...this.mem[s].values()]) : this.tx(s, 'readonly', t => t.objectStore(s).getAll()); },
  get(s, id) { return this.mem ? Promise.resolve(this.mem[s].get(id)) : this.tx(s, 'readonly', t => t.objectStore(s).get(id)); },
  put(s, v) {
    if (!v.id) v.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    if (this.mem) { this.mem[s].set(v.id, v); return Promise.resolve(v); }
    return this.tx(s, 'readwrite', t => { t.objectStore(s).put(v); }).then(() => v);
  },
  del(s, id) { if (this.mem) { this.mem[s].delete(id); return Promise.resolve(); } return this.tx(s, 'readwrite', t => { t.objectStore(s).delete(id); }); },
  // Mengganti seluruh data dalam SATU transaksi: bila gagal, data lama tetap utuh.
  replaceAll(data) {
    if (this.mem) { STORES.forEach(s => this.mem[s] = new Map((data[s] || []).map(v => [v.id, v]))); return Promise.resolve(); }
    return this.tx(STORES, 'readwrite', t => STORES.forEach(s => { const o = t.objectStore(s); o.clear(); (data[s] || []).forEach(v => o.put(v)); }));
  }
};
