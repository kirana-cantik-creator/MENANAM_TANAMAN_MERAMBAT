'use strict';
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const fmtDate = s => s ? toDate(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const nf = (n, d = 2) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
const rp = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID');
const sum = (a, f) => a.reduce((t, x) => t + num(f(x)), 0);
const safeImg = s => typeof s === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';

// Perhitungan murni (diuji terpisah)
function calcSpacing({ panjang, lebar, jarakT, jarakB, jalan, tiapBaris, takTanam, dayaKecambah, cadangan }) {
  const L = num(panjang), W = num(lebar), a = num(jarakT) / 100, b = num(jarakB) / 100;
  if (!(L > 0 && W > 0 && a > 0 && b > 0)) return null;
  const path = num(jalan) / 100, every = Math.floor(num(tiapBaris)), luas = L * W;
  const perRow = Math.floor(L / a + 1e-9);
  let rows = 0, pos = b / 2;
  while (pos <= W - b / 2 + 1e-9 && rows < 100000) { rows++; pos += (every > 0 && path > 0 && rows % every === 0) ? Math.max(path, b) : b; }
  const efektif = Math.max(0, 1 - Math.max(0, num(takTanam)) / luas);
  const tanaman = Math.floor(perRow * rows * efektif);
  const germ = Math.min(100, Math.max(1, num(dayaKecambah) || 100)) / 100;
  const benih = Math.ceil(tanaman / germ * (1 + Math.max(0, num(cadangan)) / 100) - 1e-9);
  return { luas, perBaris: perRow, baris: rows, tanaman, benih };
}
function calcProfit(i) {
  const modal = ['bibit', 'pupuk', 'rambatan', 'tenaga', 'rawat'].reduce((t, k) => t + Math.max(0, num(i[k])), 0);
  const kg = Math.max(0, num(i.hasil)), harga = Math.max(0, num(i.harga)), pendapatan = kg * harga;
  return { modal, pendapatan, untung: pendapatan - modal, impasKg: harga ? modal / harga : null, impasHarga: kg ? modal / kg : null };
}
// Apakah jadwal jatuh pada tanggal tertentu
function occursOn(j, date) {
  if (date < j.tanggal || (j.sampai && date > j.sampai)) return false;
  const n = diffDays(j.tanggal, date);
  if (j.ulang === 'harian') return true;
  if (j.ulang === 'interval') return n % Math.max(1, Math.floor(num(j.interval))) === 0;
  if (j.ulang === 'mingguan') return n % 7 === 0;
  if (j.ulang === 'bulanan') { const d = toDate(date), s = toDate(j.tanggal).getDate(); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return d.getDate() === Math.min(s, last); }
  return n === 0;
}

// CSV aman (mencegah injeksi rumus di spreadsheet)
function toCSV(rows) {
  if (!rows.length) return '';
  const keys = [...new Set(rows.flatMap(Object.keys))].filter(k => k !== 'foto');
  const cell = v => { let s = Array.isArray(v) ? v.join(' ') : String(v ?? ''); if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  return '\ufeff' + [keys.join(','), ...rows.map(r => keys.map(k => cell(r[k])).join(','))].join('\r\n');
}
// PDF teks sederhana tanpa pustaka luar (berfungsi offline dan di WebView)
function makePDF(lines) {
  const clean = s => String(s).replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/×/g, 'x').replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
  const wrapped = [];
  lines.forEach(l => { let s = clean(l); do { let cut = s.length > 90 ? s.lastIndexOf(' ', 90) : s.length; if (cut < 1) cut = 90; wrapped.push(s.slice(0, cut)); s = s.slice(cut).trimStart(); } while (s); });
  const pages = [];
  for (let i = 0; i < wrapped.length; i += 50) pages.push(wrapped.slice(i, i + 50));
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  const kids = [];
  pages.forEach(pg => {
    const body = 'BT /F1 11 Tf 50 790 Td 15 TL ' + pg.map(l => `(${l.replace(/[\\()]/g, '\\$&')}) Tj T*`).join(' ') + ' ET';
    kids.push(`${objs.length + 1} 0 R`);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${objs.length + 2} 0 R >>`);
    objs.push(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  });
  objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return Uint8Array.from(out, c => c.charCodeAt(0));
}
// Unduh di browser; di APK Capacitor memakai plugin Filesystem + Share
async function saveFile(name, data, type) {
  const blob = new Blob([data], { type });
  const P = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins;
  if (P && P.Filesystem && P.Share) {
    const b64 = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
    const { uri } = await P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' });
    await P.Share.share({ title: name, url: uri });
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Kompres foto agar hemat penyimpanan
function readPhoto(file) {
  return new Promise((res, rej) => {
    if (!file || !file.size) return res('');
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const s = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .8)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('File bukan gambar yang didukung')); };
    img.src = url;
  });
}
function barChart(labels, series) {
  if (!labels.length) return '<p class="empty">Belum ada data untuk grafik.</p>';
  const W = Math.max(320, labels.length * (series.length * 26 + 30)), H = 210;
  const vals = series.flatMap(s => s.data), max = Math.max(1, ...vals), min = Math.min(0, ...vals), y = v => 20 + (max - v) / (max - min) * 150;
  const gw = W / labels.length, bw = Math.min(34, (gw - 14) / series.length);
  return `<div class="scroll"><svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" role="img">${labels.map((l, i) => series.map((s, k) => { const v = s.data[i], x = i * gw + (gw - bw * series.length) / 2 + k * bw; return `<rect x="${x}" y="${Math.min(y(v), y(0))}" width="${bw - 3}" height="${Math.max(1, Math.abs(y(v) - y(0)))}" rx="3" fill="${s.color}"><title>${esc(s.name)}: ${nf(v)}</title></rect><text x="${x + bw / 2}" y="${v < 0 ? y(v) + 11 : y(v) - 4}" text-anchor="middle" font-size="9">${Intl.NumberFormat('id-ID', { notation: 'compact' }).format(v)}</text>`; }).join('') + `<text x="${i * gw + gw / 2}" y="${H - 8}" text-anchor="middle" font-size="10">${esc(l)}</text>`).join('')}<path d="M0 ${y(0)}H${W}" stroke="currentColor" opacity=".3"/></svg></div><p class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</p>`;
}
