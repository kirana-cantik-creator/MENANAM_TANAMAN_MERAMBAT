'use strict';
/* ---------- status ---------- */
const S = Object.fromEntries(STORES.map(s => [s, []]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem('kkr.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kkr.' + k, JSON.stringify(v)); } catch (e) { toast('Pengaturan tidak bisa disimpan di browser ini'); } }
};
const DEFAULTS = { nama: '', lokasi: '', tema: 'hijau', gelap: false, notif: false, favorit: [], syncUrl: '', syncToken: '' };
let cfg = { ...DEFAULTS, ...ls.get('cfg', {}) };
const saveCfg = () => ls.set('cfg', cfg);
const ui = { q: '', kat: 'Semua', fav: false, view: 'bulan', date: today(), periode: 'bulanan', calc: ls.get('calc', {}) };

const plant = id => PLANTS.find(p => p.id === id);
const byId = (s, id) => S[s].find(x => x.id === id);
async function load() { for (const s of STORES) S[s] = await DB.all(s); }
async function put(s, v) { await DB.put(s, v); const i = S[s].findIndex(x => x.id === v.id); i < 0 ? S[s].push(v) : S[s][i] = v; return v; }
async function del(s, id) { await DB.del(s, id); S[s] = S[s].filter(x => x.id !== id); }

const MENU = [['beranda','🏡','Beranda'],['catatan','📝','Catatan Kirana'],['katalog','🌿','Katalog Tanaman'],['kebun','🪴','Kebun Saya'],['kalender','📅','Kalender'],['kalkulator','🧮','Kalkulator'],['rambatan','🎋','Desain Rambatan'],['panduan','✂️','Panduan Perawatan'],['hama','🐛','Hama dan Penyakit'],['panen','🧺','Catatan Panen'],['artikel','📚','Artikel'],['asisten','💬','Asisten Berkebun'],['galeri','🖼️','Galeri'],['pengaturan','⚙️','Pengaturan'],['admin','🔐','Admin GitHub']];
const TUGAS = { siram:'💧 Menyiram tanaman', pupuk:'🌰 Memberikan pupuk', gulma:'🌾 Membersihkan gulma', hama:'🔍 Memeriksa hama', pangkas:'✂️ Memangkas cabang', ikat:'🪢 Mengikat batang', rambatan:'🎋 Memeriksa rambatan', panen:'🧺 Memanen buah' };
const ULANG = { sekali:'Sekali', harian:'Setiap hari', interval:'Setiap beberapa hari', mingguan:'Setiap minggu', bulanan:'Setiap bulan' };

/* ---------- komponen ---------- */
const btn = (label, act, arg = '', cls = '') => `<button type="button" class="btn ${cls}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;
const link = (label, href, cls = 'btn') => `<a class="${cls}" href="#/${href}">${label}</a>`;
const head = (title, extra = '') => `<div class="page-head"><h1>${title}</h1><div class="row">${extra}</div></div>`;
const card = (title, body, cls = '') => `<section class="card ${cls}">${title ? `<h2>${title}</h2>` : ''}${body}</section>`;
const empty = t => `<p class="empty">${t}</p>`;
const table = (cols, rows) => `<div class="scroll"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const art = (p, foto) => safeImg(foto) ? `<img src="${foto}" alt="${esc(p?.nama || 'Foto')}">` : p ? plantArt(p) : '<div class="noimg">🌱</div>';
const stat = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`;
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').append(t); setTimeout(() => t.remove(), 3500); }

/* Form generik: setiap form divalidasi lalu disimpan */
function field([name, label, type = 'text', opt = {}], v) {
  const val = v[name] ?? opt.def ?? '';
  const req = opt.req ? 'required' : '';
  let input;
  if (type === 'select') input = `<select name="${name}" ${req}>${Object.entries(opt.options).map(([k, t]) => `<option value="${esc(k)}" ${String(val) === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  else if (type === 'textarea') input = `<textarea name="${name}" rows="3" ${req}>${esc(val)}</textarea>`;
  else if (type === 'check') return `<label class="check"><input type="checkbox" name="${name}" ${val ? 'checked' : ''}> ${label}</label>`;
  else if (type === 'file') input = `<input type="file" name="${name}" accept="image/*">${safeImg(val) ? `<img class="thumb" src="${val}" alt="Foto tersimpan">` : ''}`;
  else input = `<input type="${type}" name="${name}" value="${esc(val)}" ${req} ${type === 'number' ? `min="${opt.min ?? 0}" step="${opt.step ?? 'any'}" inputmode="decimal"` : 'maxlength="200"'}>`;
  return `<label>${label}${opt.req ? ' *' : ''}${input}</label>`;
}
let formSubmit = null;
function openForm(title, fields, values, onSave) {
  const d = $('#dialog');
  d.innerHTML = `<form id="modal-form"><h2>${title}</h2>${fields.map(f => field(f, values)).join('')}<div class="row end">${btn('Batal', 'close', '', 'ghost')}<button class="btn" type="submit">Simpan</button></div></form>`;
  formSubmit = async form => {
    const data = { ...values }, fd = new FormData(form);
    for (const [name, , type] of fields) {
      if (type === 'check') data[name] = fd.has(name);
      else if (type === 'file') { const url = await readPhoto(fd.get(name)); if (url) data[name] = url; }
      else data[name] = String(fd.get(name) ?? '').trim();
    }
    if (fields.some(([n, , , o]) => o?.req && !data[n])) throw new Error('Lengkapi isian bertanda *');
    await onSave(data); d.close(); render(); toast('Tersimpan');
  };
  d.showModal();
}
const gardenOpts = () => ({ '': '— Tanpa kebun —', ...Object.fromEntries(S.kebun.map(k => [k.id, k.nama])) });
const myPlantOpts = (first = '— Umum —') => ({ '': first, ...Object.fromEntries(S.tanaman.map(t => [t.id, t.nama])) });

const forms = {
  catatan: id => openForm(id ? 'Edit Catatan' : 'Catatan Baru', [['judul','Judul','text',{req:1}],['tanggal','Tanggal','date',{req:1}],['teks','Isi catatan','textarea'],['link','Link (https://…)','url'],['foto','Gambar','file'],['sematkan','Sematkan di atas','check']], id ? byId('catatan', id) : { tanggal: today() }, v => { checkLink(v.link); return put('catatan', v); }),
  info: (id, key) => openForm(id ? 'Edit Tambahan' : 'Tambah Gambar, Catatan, Link', [['foto','Gambar','file'],['teks','Catatan','textarea'],['link','Link (https://…)','url'],['terbit','Terbitkan untuk semua pengguna (lewat Admin GitHub)','check']], id ? byId('info', id) : { key, tanggal: today() }, v => { checkLink(v.link); if (!v.foto && !v.teks && !v.link) throw new Error('Isi gambar, catatan, atau link'); return put('info', v); }),
  kebun: id => openForm(id ? 'Edit Kebun' : 'Kebun Baru', [['nama','Nama kebun','text',{req:1}],['lokasi','Lokasi'],['luas','Luas (m²)','number'],['catatan','Catatan','textarea'],['foto','Foto kebun','file']], id ? byId('kebun', id) : {}, v => put('kebun', v)),
  tanaman: (id, jenis, kebunId) => {
    const old = id ? byId('tanaman', id) : { jenis: jenis || 'mentimun', nama: jenis ? plant(jenis).nama + ' saya' : '', tanggal: today(), jumlah: 1, kebunId: kebunId || '', otomatis: true };
    const f = [['jenis','Jenis tanaman','select',{options:Object.fromEntries(PLANTS.map(p => [p.id, p.nama]))}],['nama','Nama tanaman','text',{req:1}],['kebunId','Kebun','select',{options:gardenOpts()}],['tanggal','Tanggal tanam','date',{req:1}],['jumlah','Jumlah tanaman','number',{req:1,min:1,step:1}],['lokasi','Lokasi tanaman'],['foto','Foto','file'],['catatan','Catatan','textarea']];
    if (!id) f.push(['otomatis','Buat jadwal perawatan otomatis','check']);
    openForm(id ? 'Edit Tanaman' : 'Tambah Tanaman', f, old, async v => {
      const auto = v.otomatis; delete v.otomatis;
      await put('tanaman', v);
      if (auto) for (const j of autoSchedule(v)) await put('jadwal', j);
    });
  },
  jadwal: (id, date) => openForm(id ? 'Edit Jadwal' : 'Tambah Jadwal', [['jenis','Jenis pengingat','select',{options:TUGAS}],['tanamanId','Tanaman','select',{options:myPlantOpts()}],['tanggal','Mulai tanggal','date',{req:1}],['jam','Jam','time',{def:'07:00'}],['ulang','Pengulangan','select',{options:ULANG}],['interval','Jarak hari (untuk "setiap beberapa hari")','number',{def:3,min:1,step:1}],['sampai','Berakhir pada (opsional)','date'],['catatan','Catatan','textarea']], id ? byId('jadwal', id) : { tanggal: date || today(), selesai: [] }, v => put('jadwal', v)),
  panen: id => openForm(id ? 'Edit Panen' : 'Catat Panen', [['nama','Nama tanaman','text',{req:1}],['tanggal','Tanggal panen','date',{req:1}],['berat','Berat (kg)','number',{req:1}],['jumlah','Jumlah buah','number',{step:1}],['harga','Harga jual per kg (Rp)','number'],['foto','Foto panen','file'],['kualitas','Catatan kualitas','textarea']], id ? byId('panen', id) : { tanggal: today(), nama: S.tanaman[0]?.nama || '' }, v => put('panen', v)),
  pengeluaran: id => openForm('Catatan Pengeluaran', [['nama','Keperluan','text',{req:1}],['tanggal','Tanggal','date',{req:1}],['jumlah','Jumlah (Rp)','number',{req:1}],['kebunId','Kebun','select',{options:gardenOpts()}]], id ? byId('pengeluaran', id) : { tanggal: today() }, v => put('pengeluaran', v)),
  belanja: id => openForm('Daftar Belanja', [['nama','Barang','text',{req:1}],['jumlah','Jumlah / satuan'],['perkiraan','Perkiraan harga (Rp)','number']], id ? byId('belanja', id) : {}, v => put('belanja', v)),
  galeri: id => openForm('Foto Galeri', [['foto','Foto','file'],['judul','Judul','text',{req:1}],['kebunId','Kebun','select',{options:gardenOpts()}]], id ? byId('galeri', id) : { tanggal: today() }, async v => { if (!v.foto) throw new Error('Pilih foto terlebih dahulu'); await put('galeri', v); }),
  perkembangan: tid => openForm('Catat Perkembangan', [['tanggal','Tanggal','date',{req:1}],['tinggi','Tinggi tanaman (cm)','number'],['fase','Fase','select',{options:{Semai:'Semai',Vegetatif:'Vegetatif',Berbunga:'Berbunga',Berbuah:'Berbuah',Panen:'Panen'}}],['catatan','Catatan','textarea'],['foto','Foto','file']], { tanamanId: tid, tanggal: today() }, v => put('perkembangan', v))
};

function autoSchedule(t) {
  const p = plant(t.jenis), s = t.tanggal, end = addDays(s, Math.min(730, Math.round(p.hariPanen * 1.6)));
  const mk = (jenis, offset, ulang, interval, catatan, sampai = end) => ({ jenis, tanamanId: t.id, tanggal: addDays(s, offset), jam: '07:00', ulang, interval, catatan, sampai, selesai: [], auto: true });
  const dry = /Rendah|Teduh/.test(p.air);
  const list = [
    mk('siram', 0, dry ? 'interval' : 'harian', dry ? 3 : 1, 'Cek kelembapan media dulu; lewati bila basah.'),
    mk('pupuk', 14, 'interval', p.hariPanen > 150 ? 60 : 14, p.jadwal),
    mk('hama', 7, 'interval', 4, 'Periksa bawah daun dan pucuk.'),
    mk('gulma', 14, 'interval', 14, ''),
    mk('rambatan', 10, 'mingguan', 7, ''),
    mk('ikat', 14, 'mingguan', 7, 'Arahkan dan ikat longgar.'),
    mk('panen', p.hariPanen, 'sekali', 1, 'Perkiraan awal panen. ' + p.cara)
  ];
  if (!['jalar'].includes(p.gaya)) list.push(mk('pangkas', Math.min(21, p.hariPanen), 'interval', p.hariPanen > 150 ? 60 : 14, p.pangkas));
  return list;
}
const tasksOn = d => S.jadwal.filter(j => occursOn(j, d)).sort((a, b) => (a.jam || '').localeCompare(b.jam || ''));
const taskName = j => byId('tanaman', j.tanamanId)?.nama || 'Umum';
function taskList(list, date) {
  if (!list.length) return empty('Tidak ada jadwal.');
  return `<ul class="list">${list.map(j => { const done = j.selesai?.includes(date); return `<li class="${done ? 'done' : ''}"><div><b>${TUGAS[j.jenis]}</b><small>${esc(taskName(j))} · ${esc(j.jam || '')} · ${ULANG[j.ulang]}</small></div><div class="row">${btn(done ? '↩' : '✔', 'done', j.id + '|' + date, 'sm')}${btn('✏️', 'edit', 'jadwal|' + j.id, 'sm ghost')}${btn('🗑', 'del', 'jadwal|' + j.id, 'sm ghost')}</div></li>`; }).join('')}</ul>`;
}
const harvestDate = t => addDays(t.tanggal, plant(t.jenis).hariPanen);
function notices() {
  const t = today(), out = [];
  const pending = tasksOn(t).filter(j => !j.selesai?.includes(t));
  if (pending.length) out.push(`${pending.length} kegiatan hari ini belum selesai.`);
  S.tanaman.forEach(x => { const d = diffDays(t, harvestDate(x)); if (d >= 0 && d <= 7) out.push(`${x.nama}: perkiraan panen ${d ? d + ' hari lagi' : 'hari ini'}.`); });
  return out;
}

/* ---------- halaman ---------- */
const plantCard = p => `<article class="card plant"><a href="#/katalog/${p.id}">${plantArt(p)}<h3>${p.nama}</h3><i>${p.latin}</i></a><div class="row between"><span class="tag">${p.kelompok}</span>${btn(cfg.favorit.includes(p.id) ? '❤️' : '🤍', 'fav', p.id, 'sm ghost')}</div></article>`;
const myCard = t => { const p = plant(t.jenis); return `<article class="card plant"><a href="#/tanaman/${t.id}">${art(p, t.foto)}<h3>${esc(t.nama)}</h3><i>${p.nama} · ${nf(t.jumlah)} tanaman</i></a><small>Tanam ${fmtDate(t.tanggal)} · umur ${Math.max(0, diffDays(t.tanggal, today()))} hari</small><small>Perkiraan panen ${fmtDate(harvestDate(t))}</small></article>`; };

function miniCalendar(base, full) {
  const d = toDate(base), y = d.getFullYear(), m = d.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  let cells = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(h => `<b>${h}</b>`).join('') + '<span></span>'.repeat(first);
  for (let i = 1; i <= days; i++) { const k = iso(new Date(y, m, i)), n = tasksOn(k).length; cells += `<button type="button" class="day ${k === today() ? 'today' : ''} ${full && k === ui.date ? 'sel' : ''}" data-act="pick" data-arg="${k}">${i}${n ? `<em>${n}</em>` : ''}</button>`; }
  return `<div class="cal">${cells}</div>`;
}

const pages = {
  beranda() {
    const t = today(), h = new Date().getHours(), salam = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
    const next = [...S.tanaman].filter(x => harvestDate(x) >= t).sort((a, b) => harvestDate(a).localeCompare(harvestDate(b))).slice(0, 4);
    const fert = []; for (let i = 0; i < 30 && fert.length < 5; i++) { const d = addDays(t, i); S.jadwal.filter(j => j.jenis === 'pupuk' && occursOn(j, d) && !j.selesai?.includes(d)).forEach(j => fert.length < 5 && fert.push([fmtDate(d), esc(taskName(j))])); }
    const note = notices(), a = ARTICLES[new Date().getDate() % ARTICLES.length];
    return `<section class="hero"><img src="${LOGO}" alt="Logo KIRANA KEBUN RAMBAT"><div><p>${salam}${cfg.nama ? ', ' + esc(cfg.nama) : ''}! 🌱</p><h1>KIRANA KEBUN RAMBAT</h1><p>${CONFIG.tagline}</p><p><b>${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b></p>${btn('➕ Tambah Tanaman', 'new', 'tanaman', 'accent')}</div></section>
    <div class="stats">${stat(nf(sum(S.tanaman, x => x.jumlah)), 'Total tanaman')}${stat(new Set(S.tanaman.map(x => x.jenis)).size, 'Jenis ditanam')}${stat(S.kebun.length, 'Kebun')}${stat(nf(sum(S.panen, x => x.berat)) + ' kg', 'Total panen')}</div>
    <div class="grid two">
    ${card('🔔 Notifikasi kebun', note.length ? `<ul>${note.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : empty('Semua aman. Belum ada pemberitahuan.'))}
    ${card('✅ Perawatan hari ini', taskList(tasksOn(t), t))}
    ${card('🌰 Jadwal pemupukan', fert.length ? table(['Tanggal','Tanaman'], fert) : empty('Belum ada jadwal pemupukan 30 hari ke depan.'))}
    ${card('⏳ Prediksi panen terdekat', next.length ? table(['Tanaman','Perkiraan','Sisa'], next.map(x => [esc(x.nama), fmtDate(harvestDate(x)), diffDays(t, harvestDate(x)) + ' hari'])) : empty('Tambahkan tanaman untuk melihat prediksi.'))}
    ${card('🧺 Ringkasan panen', `<p><b>${S.panen.length}</b> catatan · <b>${nf(sum(S.panen, x => x.berat))} kg</b> · <b>${rp(sum(S.panen, x => num(x.berat) * num(x.harga)))}</b></p>${link('Catatan panen', 'panen')}`)}
    ${card('📅 Kalender', miniCalendar(t))}
    </div>
    <h2>🌿 Tanaman yang sedang ditanam</h2>${S.tanaman.length ? `<div class="grid">${S.tanaman.slice(-4).reverse().map(myCard).join('')}</div>` : card('', empty('Belum ada tanaman. Tekan "Tambah Tanaman" untuk memulai.'))}
    ${card('📚 Tips hari ini: ' + a[0], `<p><b>${a[1]}.</b> ${a[2][0]}</p>${link('Baca artikel', 'artikel')}`)}`;
  },

  katalog(id) {
    if (id) {
      const p = plant(id); if (!p) return pages.notfound();
      const T = p.rambatan.map(r => TRELLIS.find(x => x.id === r));
      const rows = [['Foto tanaman', 'Ilustrasi di atas (unggah foto asli di "Kebun Saya")'],['Nama Indonesia', p.nama],['Nama ilmiah', `<i>${p.latin}</i>`],['Jenis tanaman', p.kelompok],['Deskripsi', p.deskripsi],['Iklim yang cocok', p.iklim],['Kebutuhan sinar matahari', p.matahari],['Kebutuhan air', p.air],['Jenis tanah', p.tanah],['pH tanah', p.ph],['Cara memilih bibit', p.bibit],['Cara menyemai', p.semai],['Cara menanam', p.tanam],['Kedalaman tanam', p.kedalaman],['Jarak antar tanaman', p.jarakT + ' cm'],['Jarak antar barisan', p.jarakB + ' cm'],['Tinggi rambatan', p.tinggi],['Jenis rambatan yang cocok', T.map(x => x.nama).join(', ')],['Kebutuhan pupuk', p.pupuk],['Jadwal pemupukan', p.jadwal],['Cara pemangkasan', p.pangkas],['Hama dan penyakit', p.hama.map(h => link(PESTS.find(x => x.id === h).nama, 'hama/' + h, 'tag')).join(' ')],['Cara mengatasi hama', p.atasi],['Mulai berbunga', p.bunga],['Mulai berbuah', p.buah],['Perkiraan panen', p.panen],['Cara memanen', p.cara],['Panen berulang', p.berulang],['Umur produktif', p.umur],['Perkiraan produktivitas', p.produktivitas]];
      return `${head(p.nama, link('← Katalog', 'katalog', 'btn ghost') + btn('➕ Tanam', 'plant', p.id) + btn(cfg.favorit.includes(p.id) ? '❤️ Favorit' : '🤍 Favorit', 'fav', p.id, 'ghost'))}
      <div class="figure">${plantArt(p)}</div>${p.peringatan ? `<p class="warn">⚠️ ${p.peringatan}</p>` : ''}
      ${card('', `<dl>${rows.map(([k, v], i) => `<dt>${i + 1}. ${k}</dt><dd>${v}</dd>`).join('')}</dl>`)}<p class="note">Angka bersifat perkiraan. Hasil budidaya dapat berbeda tergantung varietas, iklim, tanah, dan perawatan. HST = hari setelah tanam.</p>${infoBlock('katalog/' + p.id)}`;
    }
    return `${head('Katalog Tanaman', link('⚖️ Bandingkan', 'banding', 'btn ghost'))}
    <input id="q" type="search" placeholder="Cari nama tanaman atau nama ilmiah…" value="${esc(ui.q)}" aria-label="Cari tanaman">
    <div class="chips">${['Semua','Sayuran','Buah-buahan','Umbi dan pangan','Tanaman hias'].map(k => btn(k, 'kat', k, ui.kat === k ? '' : 'ghost')).join('')}${btn('❤️ Favorit', 'favonly', '', ui.fav ? '' : 'ghost')}</div><div id="results">${catalogResults()}</div>`;
  },

  banding(a = 'mentimun', b = 'pare') {
    const A = plant(a) || PLANTS[0], B = plant(b) || PLANTS[1];
    const sel = (v, k) => `<select data-compare="${k}" aria-label="Tanaman ${k}">${PLANTS.map(p => `<option value="${p.id}" ${p.id === v ? 'selected' : ''}>${p.nama}</option>`).join('')}</select>`;
    const pop = p => Math.floor(100 / (p.jarakT / 100 * p.jarakB / 100));
    const rows = [['Kelompok','kelompok'],['Iklim','iklim'],['Matahari','matahari'],['Air','air'],['pH','ph'],['Rambatan','tinggi'],['Panen pertama','panen'],['Umur produktif','umur'],['Produktivitas','produktivitas']].map(([l, k]) => [l, A[k], B[k]]);
    return `${head('Perbandingan Tanaman', link('← Katalog', 'katalog', 'btn ghost'))}<div class="grid two">${sel(A.id, 'a')}${sel(B.id, 'b')}</div>
    ${card('📏 Kebutuhan jarak tanam', barChart(['Antar tanaman (cm)','Antar baris (cm)'], [{ name: A.nama, color: '#43a047', data: [A.jarakT, A.jarakB] }, { name: B.nama, color: '#ec407a', data: [B.jarakT, B.jarakB] }]) + `<p>Perkiraan per 100 m² (tanpa jalan): ${A.nama} <b>${pop(A)}</b>, ${B.nama} <b>${pop(B)}</b> tanaman.</p>`)}
    ${card('Detail', table(['Aspek', A.nama, B.nama], rows))}`;
  },

  kebun(id) {
    if (id) {
      const k = byId('kebun', id); if (!k) return pages.notfound();
      const list = S.tanaman.filter(t => t.kebunId === id), spent = sum(S.pengeluaran.filter(x => x.kebunId === id), x => x.jumlah);
      return `${head(esc(k.nama), link('← Kebun', 'kebun', 'btn ghost') + btn('✏️ Edit', 'edit', 'kebun|' + id, 'ghost') + btn('🗑 Hapus', 'del', 'kebun|' + id, 'ghost'))}
      ${safeImg(k.foto) ? `<div class="figure"><img src="${k.foto}" alt="Foto kebun"></div>` : ''}<div class="stats">${stat(nf(sum(list, x => x.jumlah)), 'Tanaman')}${stat(k.luas ? nf(k.luas) + ' m²' : '-', 'Luas')}${stat(rp(spent), 'Pengeluaran')}</div>
      <p>📍 ${esc(k.lokasi || 'Lokasi belum diisi')}</p><p>${esc(k.catatan)}</p>${btn('➕ Tambah tanaman di kebun ini', 'newin', id)}<div class="grid">${list.map(myCard).join('') || empty('Belum ada tanaman di kebun ini.')}</div>`;
    }
    const loose = S.tanaman.filter(t => !byId('kebun', t.kebunId));
    const money = (title, store, cols, row, total) => card(title, `${btn('➕ Tambah', 'new', store, 'sm')}${S[store].length ? table([...cols, ''], [...S[store]].reverse().map(x => [...row(x), btn('✏️', 'edit', store + '|' + x.id, 'sm ghost') + btn('🗑', 'del', store + '|' + x.id, 'sm ghost')])) + `<p><b>Total: ${rp(total)}</b></p>` : empty('Belum ada data.')}`);
    const counts = {}; S.tanaman.forEach(t => counts[plant(t.jenis).kelompok] = (counts[plant(t.jenis).kelompok] || 0) + num(t.jumlah));
    return `${head('Kebun Saya', btn('➕ Kebun', 'new', 'kebun') + btn('➕ Tanaman', 'new', 'tanaman', 'accent'))}
    <div class="grid">${S.kebun.map(k => `<a class="card" href="#/kebun/${k.id}">${safeImg(k.foto) ? `<img src="${k.foto}" alt="">` : '<div class="noimg">🏡</div>'}<h3>${esc(k.nama)}</h3><small>${esc(k.lokasi)}</small><small>${nf(sum(S.tanaman.filter(t => t.kebunId === k.id), x => x.jumlah))} tanaman</small></a>`).join('') || empty('Buat kebun pertama Anda.')}</div>
    ${loose.length ? `<h2>Tanaman tanpa kebun</h2><div class="grid">${loose.map(myCard).join('')}</div>` : ''}
    ${card('📊 Statistik tanaman', barChart(Object.keys(counts), [{ name: 'Jumlah tanaman', color: '#43a047', data: Object.values(counts) }]))}
    ${money('🛒 Daftar belanja', 'belanja', ['Barang','Jumlah','Perkiraan'], x => [`<label class="check"><input type="checkbox" data-buy="${esc(x.id)}" ${x.dibeli ? 'checked' : ''}> ${esc(x.nama)}</label>`, esc(x.jumlah), rp(num(x.perkiraan))], sum(S.belanja.filter(x => !x.dibeli), x => x.perkiraan))}
    ${money('💸 Catatan pengeluaran', 'pengeluaran', ['Tanggal','Keperluan','Jumlah'], x => [fmtDate(x.tanggal), esc(x.nama), rp(num(x.jumlah))], sum(S.pengeluaran, x => x.jumlah))}`;
  },

  tanaman(id) {
    const t = byId('tanaman', id); if (!t) return pages.notfound();
    const p = plant(t.jenis), logs = S.perkembangan.filter(x => x.tanamanId === id).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    const age = Math.max(0, diffDays(t.tanggal, today())), pct = Math.min(100, Math.round(age / p.hariPanen * 100));
    return `${head(esc(t.nama), link('← Kebun', 'kebun', 'btn ghost') + btn('✏️ Edit', 'edit', 'tanaman|' + id, 'ghost') + btn('🗑 Hapus', 'del', 'tanaman|' + id, 'ghost'))}
    <div class="figure">${art(p, t.foto)}</div>${p.peringatan ? `<p class="warn">⚠️ ${p.peringatan}</p>` : ''}
    ${card('', `<p>${link(p.nama, 'katalog/' + p.id, 'tag')} ${nf(t.jumlah)} tanaman · 📍 ${esc(t.lokasi || '-')} · ${esc(byId('kebun', t.kebunId)?.nama || 'Tanpa kebun')}</p><p>Tanam ${fmtDate(t.tanggal)} · umur ${age} hari · perkiraan panen ${fmtDate(harvestDate(t))}</p><div class="bar"><i style="width:${pct}%"></i></div><small>${pct}% menuju perkiraan panen pertama</small><p>${esc(t.catatan)}</p>`)}
    ${card('📈 Perkembangan', btn('➕ Catat perkembangan', 'progress', id, 'sm') + (logs.length ? barChart(logs.slice(-12).map(x => x.tanggal.slice(5)), [{ name: 'Tinggi (cm)', color: '#43a047', data: logs.slice(-12).map(x => num(x.tinggi)) }]) + `<ul class="list">${[...logs].reverse().map(x => `<li><div><b>${fmtDate(x.tanggal)} · ${esc(x.fase)} · ${esc(x.tinggi || '-')} cm</b><small>${esc(x.catatan)}</small>${safeImg(x.foto) ? `<img class="thumb" src="${x.foto}" alt="">` : ''}</div>${btn('🗑', 'del', 'perkembangan|' + x.id, 'sm ghost')}</li>`).join('')}</ul>` : empty('Belum ada catatan.')))}`;
  },

  kalender() {
    const d = ui.date;
    let body;
    if (ui.view === 'hari') body = card(fmtDate(d), taskList(tasksOn(d), d));
    else if (ui.view === 'minggu') { const start = addDays(d, -((toDate(d).getDay() + 6) % 7)); body = [...Array(7)].map((_, i) => { const k = addDays(start, i); return card(toDate(k).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }), taskList(tasksOn(k), k)); }).join(''); }
    else body = card(toDate(d).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), miniCalendar(d, true)) + card('Jadwal ' + fmtDate(d), taskList(tasksOn(d), d));
    return `${head('Kalender Berkebun', btn('➕ Jadwal', 'newtask', d))}<div class="chips">${[['hari','Harian'],['minggu','Mingguan'],['bulan','Bulanan']].map(([k, l]) => btn(l, 'view', k, ui.view === k ? '' : 'ghost')).join('')}</div>
    <div class="row">${btn('‹', 'move', -1, 'ghost')}${btn('Hari ini', 'move', 0, 'ghost')}${btn('›', 'move', 1, 'ghost')}</div>${body}`;
  },

  kalkulator(tab = 'jarak') {
    const v = ui.calc[tab] || {};
    const inp = (n, l, def = '', type = 'number') => `<label>${l}<input name="${n}" type="${type}" min="0" step="any" inputmode="decimal" value="${esc(v[n] ?? def)}"></label>`;
    const sel = (n, l, opts) => `<label>${l}<select name="${n}">${Object.entries(opts).map(([k, t]) => `<option value="${esc(k)}" ${v[n] === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const names = Object.fromEntries(PLANTS.map(p => [p.id, p.nama]));
    const forms_ = {
      jarak: sel('jenis', 'Isi jarak dari tanaman (opsional)', { '': '— Manual —', ...names }) + inp('panjang','Panjang lahan (m)',10) + inp('lebar','Lebar lahan (m)',5) + inp('jarakT','Jarak antar tanaman (cm)',50) + inp('jarakB','Jarak antar barisan (cm)',70) + inp('jalan','Lebar jalan (cm)',60) + inp('tiapBaris','Jalan setiap berapa baris',2) + inp('takTanam','Area tak bisa ditanami (m²)',0) + inp('dayaKecambah','Daya kecambah benih (%)',85) + inp('cadangan','Cadangan sulam (%)',10),
      pupuk: sel('jenis','Jenis tanaman', names) + sel('pupuk','Jenis pupuk', Object.fromEntries(Object.keys(FERT).map(k => [k, k]))) + sel('basis','Dasar dosis', { tanaman: 'Per tanaman', luas: 'Per m² luas lahan' }) + inp('jumlah','Jumlah tanaman',20) + inp('luas','Luas lahan (m²)',50) + inp('dosis','Dosis per aplikasi (g, atau mL untuk POC)',FERT['NPK 16-16-16'].dosis) + inp('kali','Jumlah aplikasi',4) + inp('selang','Selang antar aplikasi (hari)',14) + inp('mulai','Tanggal aplikasi pertama',today(),'date'),
      modal: inp('bibit','Harga bibit total (Rp)') + inp('pupuk','Biaya pupuk (Rp)') + inp('rambatan','Biaya rambatan (Rp)') + inp('tenaga','Biaya tenaga kerja (Rp)') + inp('rawat','Biaya perawatan (Rp)') + inp('hasil','Estimasi hasil panen (kg)') + inp('harga','Harga jual per kg (Rp)')
    };
    return `${head('Kalkulator Kebun')}<div class="chips">${[['jarak','Jarak Tanam'],['pupuk','Pupuk'],['modal','Modal & Untung']].map(([k, l]) => link(l, 'kalkulator/' + k, 'btn ' + (tab === k ? '' : 'ghost'))).join('')}</div>
    <form class="card cols" data-calc="${tab}">${forms_[tab] || forms_.jarak}<button class="btn" type="submit">Hitung</button></form><div id="hasil">${ui.calc[tab] ? calcResult(tab, ui.calc[tab]) : ''}</div>`;
  },

  rambatan(id) {
    if (id) {
      const t = TRELLIS.find(x => x.id === id); if (!t) return pages.notfound();
      return `${head(t.nama, link('← Semua model', 'rambatan', 'btn ghost'))}<div class="figure">${trellisArt(id)}</div>${card('', `<dl><dt>Ukuran ideal</dt><dd>${t.ukuran}</dd><dt>Bahan</dt><dd>${t.bahan}</dd><dt>Estimasi biaya</dt><dd>${t.biaya}</dd><dt>Kelebihan</dt><dd>${t.plus}</dd><dt>Kekurangan</dt><dd>${t.minus}</dd><dt>Tanaman cocok</dt><dd>${PLANTS.filter(p => p.rambatan.includes(id)).map(p => link(p.nama, 'katalog/' + p.id, 'tag')).join(' ')}</dd></dl>`)}${card('Cara membuat', `<ol>${t.langkah.map(s => `<li>${s}</li>`).join('')}</ol>`)}<p class="note">Biaya adalah perkiraan kasar; harga bahan berbeda tiap daerah.</p>${infoBlock('rambatan/' + id)}`;
    }
    return head('Desain Rambatan') + `<div class="grid">${TRELLIS.map(t => `<a class="card" href="#/rambatan/${t.id}">${trellisArt(t.id)}<h3>${t.nama}</h3><small>${t.biaya}</small></a>`).join('')}</div>`;
  },

  panduan(id) {
    const p = plant(id);
    return `${head('Panduan Perawatan')}<label>Pilih tanaman<select data-guide><option value="">— Panduan umum —</option>${PLANTS.map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${x.nama}</option>`).join('')}</select></label>
    ${p ? card(`✂️ Pemangkasan ${p.nama}`, `<div class="figure small">${pruneArt(p.gaya)}</div><p><b>Pola: ${GAYA[p.gaya]}</b></p><p>${p.pangkas}</p><p><b>Air:</b> ${p.air}</p><p><b>Pupuk:</b> ${p.pupuk} ${p.jadwal}</p>`) : ''}
    <h2>Dasar pemangkasan dan peremajaan</h2><p class="note">Prinsip umum. Ikuti pola khusus tiap tanaman karena metodenya berbeda.</p>${PRUNE_BASICS.map(([a, b]) => `<details class="card"><summary>${a}</summary><p>${b}</p></details>`).join('')}
    <p class="note">Tanda ✕ merah pada ilustrasi menunjukkan titik potong. Ilustrasi bersifat skematis.</p>${infoBlock('panduan/' + (p ? p.id : 'umum'))}`;
  },

  hama(id) {
    return head('Hama dan Penyakit') + PESTS.map(x => `<details class="card" ${x.id === id ? 'open' : ''}><summary>🐛 ${x.nama}</summary><dl>${[['Gejala','gejala'],['Penyebab','penyebab'],['Bagian terkena','bagian'],['Pencegahan','pencegahan'],['Pengendalian mekanis','mekanis'],['Pengendalian biologis','biologis'],['Pilihan lain','lainnya']].map(([l, k]) => `<dt>${l}</dt><dd>${x[k]}</dd>`).join('')}<dt>Sering menyerang</dt><dd>${PLANTS.filter(p => p.hama.includes(x.id)).map(p => link(p.nama, 'katalog/' + p.id, 'tag')).join(' ')}</dd></dl>${infoBlock('hama/' + x.id)}</details>`).join('') + '<p class="note">Untuk serangan berat, konsultasikan dengan penyuluh pertanian setempat.</p>';
  },

  panen() {
    const groups = {};
    [...S.panen].sort((a, b) => a.tanggal.localeCompare(b.tanggal)).forEach(x => {
      let k = x.tanggal;
      if (ui.periode === 'mingguan') k = addDays(x.tanggal, -((toDate(x.tanggal).getDay() + 6) % 7));
      if (ui.periode === 'bulanan') k = x.tanggal.slice(0, 7);
      if (ui.periode === 'tahunan') k = x.tanggal.slice(0, 4);
      groups[k] = (groups[k] || 0) + num(x.berat);
    });
    const keys = Object.keys(groups).slice(-12), label = k => k.length === 10 ? k.slice(8) + '/' + k.slice(5, 7) : k;
    return `${head('Catatan Panen', btn('➕ Panen', 'new', 'panen') + btn('CSV', 'csv', 'panen', 'ghost'))}
    <div class="chips">${['harian','mingguan','bulanan','tahunan'].map(k => btn(k[0].toUpperCase() + k.slice(1), 'periode', k, ui.periode === k ? '' : 'ghost')).join('')}</div>
    ${card('Grafik hasil panen (kg)', barChart(keys.map(label), [{ name: ui.periode === 'mingguan' ? 'Kg (minggu mulai Senin)' : 'Kg', color: '#43a047', data: keys.map(k => +groups[k].toFixed(2)) }]))}
    <div class="grid">${[...S.panen].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).map(x => `<article class="card">${safeImg(x.foto) ? `<img src="${x.foto}" alt="Foto panen">` : ''}<h3>${esc(x.nama)}</h3><small>${fmtDate(x.tanggal)}</small><p>${nf(num(x.berat))} kg · ${nf(num(x.jumlah))} buah<br>${rp(num(x.harga))}/kg<br><b>${rp(num(x.berat) * num(x.harga))}</b></p><p>${esc(x.kualitas)}</p><div class="row">${btn('✏️ Edit', 'edit', 'panen|' + x.id, 'sm ghost')}${btn('🗑', 'del', 'panen|' + x.id, 'sm ghost')}</div></article>`).join('') || empty('Belum ada catatan panen.')}</div>`;
  },

  artikel(i) {
    const a = ARTICLES[i];
    if (a) return `${head(a[0], link('← Artikel', 'artikel', 'btn ghost'))}${card(a[1], `<ul>${a[2].map(s => `<li>${s}</li>`).join('')}</ul>`)}${infoBlock('artikel/' + i)}`;
    return head('Artikel & Edukasi') + `<div class="grid">${ARTICLES.map((x, n) => `<a class="card" href="#/artikel/${n}"><h3>📗 ${x[0]}</h3><p>${x[1]}</p></a>`).join('')}</div>`;
  },

  asisten() {
    const chat = [...S.chat].sort((a, b) => a.waktu - b.waktu);
    return `${head('Asisten Berkebun', chat.length ? btn('Hapus obrolan', 'clearchat', '', 'ghost') : '')}<p class="warn">Mode panduan lokal: jawaban diambil dari database di perangkat ini. Bukan AI online.</p>
    <div id="chat">${chat.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.teks)}</div>`).join('') || '<div class="msg">Halo! Tanyakan tentang tanaman rambat, jarak tanam, pupuk, rambatan, atau hama.</div>'}</div>
    <div class="chips">${['Mengapa daun mentimun menguning?','Berapa jarak tanam pare?','Bagaimana membuat rambatan anggur?','Kapan waktu pemupukan melon?','Bagaimana meningkatkan hasil panen?','Bagaimana mengatasi kutu daun?'].map(q => btn(q, 'ask', q, 'ghost sm')).join('')}</div>
    <form class="row" data-chat><input name="q" placeholder="Tulis pertanyaan…" required maxlength="300" aria-label="Pertanyaan"><button class="btn" type="submit">Kirim</button></form>`;
  },

  catatan() {
    const list = [...S.catatan].sort((a, b) => (b.sematkan === true) - (a.sematkan === true) || b.tanggal.localeCompare(a.tanggal));
    return `${head('📝 Catatan Kirana', btn('➕ Catatan', 'new', 'catatan', 'accent'))}<input id="qn" type="search" placeholder="Cari catatan…" aria-label="Cari catatan">
    <div class="grid two">${list.map(x => `<article class="card note-item">${safeImg(x.foto) ? `<img src="${x.foto}" alt="" data-act="zoom">` : ''}<h3>${x.sematkan ? '📌 ' : ''}${esc(x.judul)}</h3><small>${fmtDate(x.tanggal)}</small><p class="pre">${esc(x.teks)}</p>${linkOut(x.link)}<div class="row">${btn('📤 Bagikan', 'shareItem', 'catatan|' + x.id, 'sm')}${btn('✏️ Edit', 'edit', 'catatan|' + x.id, 'sm ghost')}${btn('🗑', 'del', 'catatan|' + x.id, 'sm ghost')}</div></article>`).join('') || empty('Belum ada catatan.')}</div>`;
  },

  admin() {
    const g = ghCfg();
    const f = (n, l, ph, type = 'text') => `<label>${l}<input name="${n}" type="${type}" value="${esc(g[n])}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`;
    return `${head('🔐 Admin GitHub')}<p class="warn">Token hanya disimpan di perangkat ini dan tidak ikut backup. Jangan isi di perangkat milik orang lain.</p>
    <form class="card" data-gh><h2>Sambungan</h2>${f('owner','Username GitHub','contoh: kiranacantik')}${f('repo','Repo aplikasi (GitHub Pages)','contoh: kebun-rambat')}${f('branch','Branch','main')}${f('privat','Repo backup (wajib privat)','contoh: kebun-backup')}${f('token','Fine-grained token (Contents: Read and write)','github_pat_…','password')}<div class="chips"><button class="btn">Simpan</button>${btn('Tes sambungan', 'ghTest', '', 'ghost')}${btn('Hapus token', 'ghForget', '', 'ghost')}</div></form>
    ${card('📢 Info untuk semua pengguna', `<p>${S.info.filter(x => x.terbit).length} tambahan ditandai "Terbitkan". Isinya <b>bisa dilihat siapa saja</b>.</p><div class="chips">${btn('⬆️ Terbitkan ke GitHub', 'ghPublish')}${btn('⬇️ Ambil dari GitHub', 'ghImport', '', 'ghost')}</div>`)}
    ${card('💾 Backup pribadi', `<p>Semua data kebun dan catatan disimpan ke repo privat.</p><div class="chips">${btn('⬆️ Kirim backup', 'ghBackup')}${btn('⬇️ Pulihkan', 'ghRestore', '', 'ghost')}</div>`)}`;
  },

  galeri() {
    const items = [...S.galeri.map(x => ({ src: x.foto, t: x.judul, id: x.id })), ...['kebun','tanaman','panen','perkembangan','catatan','info'].flatMap(s => S[s].filter(x => x.foto).map(x => ({ src: x.foto, t: x.nama || x.judul || (x.key ? infoTitle(x.key) : x.fase + ' ' + fmtDate(x.tanggal)) })))].filter(x => safeImg(x.src));
    return head('Galeri Kebun', btn('➕ Foto', 'new', 'galeri')) + `<div class="grid gallery">${items.map(x => `<figure class="card"><img src="${x.src}" alt="${esc(x.t)}" data-act="zoom" loading="lazy"><figcaption>${esc(x.t)}</figcaption>${x.id ? btn('🗑 Hapus', 'del', 'galeri|' + x.id, 'sm ghost') : ''}</figure>`).join('') || empty('Belum ada foto.')}</div>`;
  },

  pengaturan() {
    return `${head('Pengaturan')}
    <form class="card" data-profile><h2>👤 Profil</h2><label>Nama pengguna<input name="nama" value="${esc(cfg.nama)}" maxlength="40"></label><label>Lokasi kebun<input name="lokasi" value="${esc(cfg.lokasi)}" maxlength="80"></label><button class="btn">Simpan profil</button></form>
    ${card('🎨 Tampilan', `${btn(cfg.gelap ? '☀️ Mode terang' : '🌙 Mode gelap', 'dark')}<div class="chips">${[['hijau','Hijau Daun'],['muda','Hijau Muda'],['pink','Pink Kirana'],['ungu','Ungu'],['jingga','Jingga']].map(([k, l]) => btn(l, 'theme', k, cfg.tema === k ? '' : 'ghost')).join('')}</div>`)}
    ${card('🔔 Pengingat', `<p>Notifikasi muncul saat aplikasi terbuka. APK dengan plugin Local Notifications dapat mengingatkan saat aplikasi ditutup.</p>${btn(cfg.notif ? 'Matikan notifikasi' : 'Aktifkan notifikasi', 'notif')}`)}
    ${card('💾 Data', `<p>Cadangkan secara berkala. Menghapus data browser akan menghapus data kebun.</p><div class="chips">${btn('⬇️ Backup JSON', 'backup')}<label class="btn ghost">⬆️ Restore JSON<input type="file" accept=".json,application/json" data-restore hidden></label>${btn('📄 Laporan PDF', 'pdf', '', 'ghost')}</div><p>Ekspor CSV:</p><div class="chips">${STORES.filter(s => s !== 'chat').map(s => btn(s, 'csv', s, 'sm ghost')).join('')}</div>`)}
    <form class="card" data-sync><h2>☁️ Sinkronisasi online (opsional)</h2><p>Butuh server milik Anda yang menerima <code>PUT</code> dan <code>GET</code> berkas JSON (HTTPS + CORS). Tidak ada server bawaan.</p><label>URL endpoint<input name="syncUrl" type="url" value="${esc(cfg.syncUrl)}" placeholder="https://…"></label><label>Token (opsional)<input name="syncToken" type="password" value="${esc(cfg.syncToken)}" autocomplete="off"></label><div class="chips"><button class="btn">Simpan</button>${btn('Kirim data', 'push', '', 'ghost')}${btn('Ambil data', 'pull', '', 'ghost')}</div></form>
    ${link('🔐 Admin GitHub', 'admin')} ${link('ℹ️ Tentang Aplikasi', 'tentang')}`;
  },

  tentang() {
    const k = CONFIG.kontak;
    return `${head('Tentang Aplikasi')}<div class="figure small"><img src="${LOGO}" alt="Logo"></div>${card(CONFIG.nama, `<p><i>"${CONFIG.tagline}"</i></p><p>Aplikasi berkebun untuk belajar dan mengelola tanaman merambat: ensiklopedia, manajemen kebun, jadwal, kalkulator, dan catatan panen. Berfungsi tanpa internet.</p><dl><dt>Versi</dt><dd>${CONFIG.versi}</dd><dt>Pengembang</dt><dd>${CONFIG.developer}</dd><dt>Email</dt><dd>${esc(k.email || 'Belum diisi')}</dd><dt>WhatsApp</dt><dd>${k.whatsapp ? `<a href="https://wa.me/${esc(k.whatsapp.replace(/\D/g, '').replace(/^0/, '62'))}" target="_blank" rel="noopener">${esc(k.whatsapp)}</a>` : 'Belum diisi'}</dd><dt>Situs</dt><dd>${esc(k.situs || 'Belum diisi')}</dd></dl>`)}`;
  },
  notfound() { return head('Halaman tidak ditemukan') + link('Ke Beranda', 'beranda'); }
};

function catalogResults() {
  const q = ui.q.toLowerCase().trim();
  const list = PLANTS.filter(p => (ui.kat === 'Semua' || p.kelompok === ui.kat) && (!ui.fav || cfg.favorit.includes(p.id)) && (p.nama + ' ' + p.latin).toLowerCase().includes(q));
  return `<p class="note">${list.length} tanaman</p><div class="grid">${list.map(plantCard).join('') || empty('Tidak ada tanaman yang cocok.')}</div>`;
}

/* ---------- tambahan per info dan berbagi ---------- */
let published = [];
const safeUrl = u => /^https?:\/\/[^\s]+$/i.test(u || '') ? u : '';
function checkLink(u) { if (u && !safeUrl(u)) throw new Error('Link harus diawali http:// atau https://'); }
const linkOut = u => safeUrl(u) ? `<p><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(u)}</a></p>` : '';
function infoTitle(key) {
  const [t, id] = key.split('/');
  if (t === 'katalog') return plant(id)?.nama || key;
  if (t === 'rambatan') return TRELLIS.find(x => x.id === id)?.nama || key;
  if (t === 'hama') return PESTS.find(x => x.id === id)?.nama || key;
  if (t === 'artikel') return ARTICLES[id]?.[0] || key;
  return 'Panduan ' + (plant(id)?.nama || 'Perawatan');
}
function infoText(key) {
  const [t, id] = key.split('/'), p = plant(id);
  if (t === 'katalog' && p) return `${p.deskripsi}\nJarak tanam: ${p.jarakT} x ${p.jarakB} cm\nPupuk: ${p.pupuk} ${p.jadwal}\nPanen: ${p.panen}${p.peringatan ? '\nPeringatan: ' + p.peringatan : ''}`;
  if (t === 'rambatan') { const x = TRELLIS.find(y => y.id === id); return `Ukuran: ${x.ukuran}\nBahan: ${x.bahan}\nBiaya: ${x.biaya}`; }
  if (t === 'hama') { const x = PESTS.find(y => y.id === id); return `Gejala: ${x.gejala}\nPencegahan: ${x.pencegahan}`; }
  if (t === 'artikel') return ARTICLES[id][2].join('\n');
  return p ? p.pangkas : PRUNE_BASICS.map(x => x[0] + ': ' + x[1]).join('\n');
}
function infoBlock(key) {
  const mine = S.info.filter(x => x.key === key), remote = published.filter(x => x.key === key && !byId('info', x.id));
  const item = (x, own) => `<div class="attach">${safeImg(x.foto) ? `<img src="${x.foto}" alt="Gambar tambahan" data-act="zoom">` : ''}<p class="pre">${esc(x.teks)}</p>${linkOut(x.link)}<small>${own ? (x.terbit ? '📢 Ditandai terbit' : '🔒 Hanya di perangkat ini') : '📢 Dari Admin'}</small><div class="row">${btn('📤 Bagikan', 'shareItem', (own ? 'info|' : 'terbit|') + x.id, 'sm')}${own ? btn('✏️ Edit', 'edit', 'info|' + x.id, 'sm ghost') + btn('🗑', 'del', 'info|' + x.id, 'sm ghost') : ''}</div></div>`;
  return card('📎 Gambar, catatan, dan link', `<div class="row">${btn('➕ Tambah', 'addInfo', key, 'sm')}${btn('📤 Bagikan info ini', 'shareInfo', key, 'sm ghost')}</div>${remote.map(x => item(x, false)).join('')}${mine.map(x => item(x, true)).join('')}`, 'attach-card');
}
async function share(title, text, url, foto) {
  const full = [title, text, url].filter(Boolean).join('\n\n');
  const file = safeImg(foto) ? new File([Uint8Array.from(atob(foto.split(',')[1]), c => c.charCodeAt(0))], 'gambar.jpg', { type: foto.slice(5, foto.indexOf(';')) }) : null;
  try {
    const P = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins;
    if (P && P.Share) {
      const opt = { title, text: full };
      if (file && P.Filesystem) opt.files = [(await P.Filesystem.writeFile({ path: 'bagikan.jpg', data: foto.split(',')[1], directory: 'CACHE' })).uri];
      return await P.Share.share(opt);
    }
    if (navigator.share) return await navigator.share(file && navigator.canShare?.({ files: [file] }) ? { title, text: full, files: [file] } : { title, text: full });
  } catch (e) { if (e.name === 'AbortError') return; }
  const d = $('#dialog');
  d.innerHTML = `<h2>Bagikan</h2><textarea id="share-text" rows="8" readonly>${esc(full)}</textarea>${file ? '<p class="note">Gambar tidak bisa ikut dibagikan dari browser ini.</p>' : ''}<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${esc(encodeURIComponent(full.slice(0, 3000)))}">WhatsApp</a>${btn('Salin', 'copy', '', 'ghost')}${btn('Tutup', 'close', '', 'ghost')}</div>`;
  d.showModal();
}
const pageUrl = key => /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname + '#/' + key : '';

/* ---------- admin GitHub ---------- */
const ghCfg = () => ({ owner: '', repo: '', branch: 'main', privat: '', token: '', ...ls.get('gh', {}) });
async function gh(path, opt = {}) {
  const g = ghCfg();
  if (!g.owner || !g.token) throw new Error('Isi dan simpan username serta token dulu');
  const res = await fetch('https://api.github.com/repos/' + path, { cache: 'no-store', ...opt, headers: { Authorization: 'Bearer ' + g.token, Accept: opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' } });
  if (res.status === 404 && opt.allow404) return null;
  if (!res.ok) throw new Error({ 401: 'Token salah atau kedaluwarsa', 403: 'Token tidak punya izin', 404: 'Repo atau berkas tidak ditemukan', 409: 'Data di GitHub berubah, coba lagi', 422: 'Ditolak GitHub (cek branch)' }[res.status] || 'GitHub menjawab ' + res.status);
  return res.json();
}
const repoPath = name => { const g = ghCfg(); if (!name) throw new Error('Nama repo belum diisi'); return encodeURIComponent(g.owner) + '/' + encodeURIComponent(name); };
const fileUrl = (repo, file) => `${repoPath(repo)}/contents/${file}?ref=${encodeURIComponent(ghCfg().branch)}`;
async function ghWrite(repo, file, text, message) {
  const old = await gh(fileUrl(repo, file), { allow404: true });
  const content = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(new Blob([text])); });
  await gh(`${repoPath(repo)}/contents/${file}`, { method: 'PUT', body: JSON.stringify({ message, content, branch: ghCfg().branch, ...(old ? { sha: old.sha } : {}) }) });
}
const cleanPublished = j => (Array.isArray(j?.info) ? j.info : []).filter(x => x && /^[A-Za-z0-9_-]{1,40}$/.test(x.id) && /^(katalog|rambatan|hama|artikel|panduan)\/[a-z0-9]+$/.test(x.key));
async function privateRepo() { const r = await gh(repoPath(ghCfg().privat)); if (!r.private) throw new Error('Repo backup harus PRIVAT. Data tidak dikirim.'); return ghCfg().privat; }
async function loadPublished() {
  if (!/^https?:$/.test(location.protocol) || window.STANDALONE) return;
  try { const r = await fetch('data/konten.json', { cache: 'no-store' }); if (!r.ok) return; published = cleanPublished(await r.json()); if (published.length && !$('#dialog').open) render(); } catch (e) { /* belum ada info terbit */ }
}

/* ---------- kalkulator ---------- */
const FERT = { 'NPK 16-16-16':{dosis:10}, 'Urea':{dosis:5}, 'SP-36':{dosis:10}, 'KCl':{dosis:5}, 'Kompos':{dosis:500}, 'Pupuk kandang':{dosis:1000}, 'Pupuk organik cair (larutan)':{dosis:200} };
function calcResult(tab, v) {
  if (tab === 'jarak') {
    const r = calcSpacing(v);
    if (!r) return '<p class="warn">Panjang, lebar, dan jarak tanam harus lebih dari 0.</p>';
    return card('Hasil', `<div class="stats">${stat(nf(r.luas) + ' m²','Luas kebun')}${stat(nf(r.tanaman),'Tanaman')}${stat(nf(r.baris),'Barisan')}${stat(nf(r.benih),'Benih/bibit')}</div><p>${nf(r.perBaris)} tanaman per baris sepanjang ${nf(num(v.panjang))} m. Barisan disusun sejajar sisi panjang; jalan dan area tak tertanami sudah diperhitungkan.</p>`);
  }
  if (tab === 'pupuk') {
    const basis = v.basis === 'luas' ? num(v.luas) : num(v.jumlah), dosis = num(v.dosis), kali = Math.min(52, Math.floor(num(v.kali)));
    if (!(basis > 0 && dosis > 0 && kali > 0)) return '<p class="warn">Isi jumlah/luas, dosis, dan jumlah aplikasi lebih dari 0.</p>';
    const unit = /cair/.test(v.pupuk) ? ['mL','L'] : ['g','kg'], each = basis * dosis, p = plant(v.jenis), start = v.mulai || today(), gap = Math.max(1, Math.floor(num(v.selang)));
    return card('Hasil untuk ' + p.nama, `<div class="stats">${stat(nf(each / 1000, 3) + ' ' + unit[1],'Per aplikasi')}${stat(nf(each * kali / 1000, 3) + ' ' + unit[1],'Total kebutuhan')}</div>${table(['Ke','Tanggal','Jumlah'], [...Array(kali)].map((_, i) => [i + 1, fmtDate(addDays(start, i * gap)), nf(each) + ' ' + unit[0]]))}<p><b>Anjuran tanaman:</b> ${p.pupuk} ${p.jadwal}</p><p class="note">Dosis awal hanyalah contoh. Sesuaikan dengan label pupuk dan uji tanah.</p>${btn('📅 Masukkan ke kalender', 'fertcal')}`);
  }
  const r = calcProfit(v);
  return card('Hasil', `<div class="stats">${stat(rp(r.modal),'Total modal')}${stat(rp(r.pendapatan),'Pendapatan kotor')}${stat(rp(r.untung), r.untung < 0 ? 'Rugi' : 'Keuntungan bersih')}</div><p><b>Titik impas:</b> ${r.impasKg === null ? 'isi harga jual' : nf(r.impasKg) + ' kg pada harga tersebut'}${r.impasHarga === null ? '' : `, atau ${rp(r.impasHarga)}/kg pada estimasi hasil`}.</p>${barChart(['Modal','Pendapatan','Untung/Rugi'], [{ name: 'Rupiah', color: '#43a047', data: [r.modal, r.pendapatan, r.untung] }])}`);
}

/* ---------- asisten lokal ---------- */
function answer(q) {
  const s = q.toLowerCase();
  const p = PLANTS.find(x => s.includes(x.nama.toLowerCase()) || s.includes(x.id)) || PLANTS.find(x => x.nama.toLowerCase().split(/[ /]+/).some(w => w.length > 4 && !['bunga','rambat','labu'].includes(w) && s.includes(w)));
  const pest = PESTS.find(x => s.includes(x.nama.toLowerCase()));
  if (pest) return `${pest.nama}\nGejala: ${pest.gejala}\nPencegahan: ${pest.pencegahan}\nMekanis: ${pest.mekanis}\nBiologis: ${pest.biologis}\nLainnya: ${pest.lainnya}`;
  if (/kuning|menguning/.test(s)) return `Daun ${p ? p.nama.toLowerCase() + ' ' : ''}menguning bisa karena: (1) air berlebih atau kurang, (2) kekurangan nitrogen (mulai dari daun tua), (3) embun bulu (bercak kuning bersudut), (4) tungau atau kutu di bawah daun, (5) layu akibat penyakit akar, atau (6) daun tua yang wajar. Cek kelembapan media dan bawah daun lebih dulu.${p ? `\nHama/penyakit ${p.nama}: ${p.hama.map(h => PESTS.find(x => x.id === h).nama).join(', ')}.` : ''}`;
  if (p) {
    if (/jarak/.test(s)) return `Jarak tanam ${p.nama}: ${p.jarakT} cm antar tanaman, ${p.jarakB} cm antar barisan.`;
    if (/rambatan|para|ajir/.test(s)) return p.rambatan.map(r => TRELLIS.find(x => x.id === r)).slice(0, 2).map(t => `${t.nama} untuk ${p.nama} (${t.ukuran}).\nBahan: ${t.bahan}.\n${t.langkah.map((l, i) => i + 1 + '. ' + l).join('\n')}`).join('\n\n');
    if (/pupuk/.test(s)) return `Pemupukan ${p.nama}: ${p.pupuk}\nJadwal: ${p.jadwal}`;
    if (/pangkas|wiwil/.test(s)) return p.pangkas;
    if (/panen/.test(s)) return `${p.nama}: panen ${p.panen}. ${p.cara}`;
    if (/hama|penyakit/.test(s)) return `${p.hama.map(h => PESTS.find(x => x.id === h).nama).join(', ')}.\n${p.atasi}`;
    if (/tanam|semai|bibit/.test(s)) return `Bibit: ${p.bibit}\nSemai: ${p.semai}\nTanam: ${p.tanam}`;
    if (/air|siram/.test(s)) return `Kebutuhan air ${p.nama}: ${p.air}`;
    return `${p.nama}: ${p.deskripsi} Panen ${p.panen}.`;
  }
  if (/pupuk/.test(s)) return 'Waktu pemupukan berbeda tiap tanaman. Umumnya pupuk organik sebagai dasar, lalu susulan tiap 2 minggu pada tanaman semusim. Sebutkan nama tanamannya untuk jadwal spesifik.';
  if (/hasil|meningkat|produktif/.test(s)) return 'Untuk meningkatkan hasil: pilih benih unggul, beri sinar penuh, siram teratur, pupuk sesuai fase, pangkas sesuai jenis tanaman, serbuki manual bila perlu, dan panen rutin.';
  if (/hama|penyakit/.test(s)) return 'Periksa tanaman rutin, dahulukan cara mekanis (buang bagian terserang), lalu biologis. Buka menu Hama dan Penyakit, atau sebutkan nama hamanya.';
  if (/rambatan/.test(s)) return 'Buah ringan: ajir A, tali, atau jaring. Buah berat: para-para atau pergola. Lihat menu Desain Rambatan.';
  return 'Maaf, jawaban belum ada di panduan lokal. Coba sebutkan nama tanaman dan topiknya, misalnya "pupuk mentimun" atau "jarak tanam pare".';
}
async function ask(q) {
  q = q.trim(); if (!q) return;
  const t = Date.now();
  await put('chat', { teks: q, me: true, waktu: t });
  await put('chat', { teks: answer(q), me: false, waktu: t + 1 });
  render(); $('#chat').lastElementChild?.scrollIntoView({ block: 'nearest' });
}

/* ---------- backup, laporan, sinkron ---------- */
async function backupData() { await load(); const { syncToken, syncUrl, ...settings } = cfg; return { app: 'kirana-kebun-rambat', versi: 1, dibuat: new Date().toISOString(), pengaturan: settings, data: S }; }
function validateBackup(j) {
  if (!j || j.app !== 'kirana-kebun-rambat' || typeof j.data !== 'object') throw new Error('Bukan file backup KIRANA KEBUN RAMBAT');
  const out = {};
  for (const s of STORES) {
    const a = j.data[s] ?? [];
    if (!Array.isArray(a) || a.some(x => !x || typeof x !== 'object' || !/^[A-Za-z0-9_-]{1,40}$/.test(x.id))) throw new Error('Data "' + s + '" rusak');
    out[s] = a;
  }
  const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (out.tanaman.some(t => !plant(t.jenis) || !isDate(t.tanggal))) throw new Error('Data tanaman tidak valid');
  if (out.jadwal.some(x => !TUGAS[x.jenis] || !ULANG[x.ulang] || !isDate(x.tanggal) || (x.selesai && !Array.isArray(x.selesai)))) throw new Error('Data jadwal tidak valid');
  if (out.info.some(x => typeof x.key !== 'string' || !/^(katalog|rambatan|hama|artikel|panduan)\/[a-z0-9]+$/.test(x.key))) throw new Error('Data info tidak valid');
  if ([...out.panen, ...out.catatan, ...out.pengeluaran, ...out.perkembangan].some(x => !isDate(x.tanggal))) throw new Error('Tanggal pada data tidak valid');
  return out;
}
async function restore(json) {
  const data = validateBackup(json);
  await DB.replaceAll(data);
  const p = json.pengaturan || {};
  for (const k of ['nama','lokasi','tema','gelap','favorit']) if (typeof p[k] === typeof DEFAULTS[k]) cfg[k] = p[k];
  if (!Array.isArray(cfg.favorit)) cfg.favorit = [];
  saveCfg(); await load(); applyTheme(); render();
}
function reportLines() {
  const L = [CONFIG.nama + ' - Laporan Kebun', 'Dibuat ' + fmtDate(today()) + ' oleh ' + (cfg.nama || 'pengguna'), '', 'KEBUN'];
  S.kebun.forEach(k => L.push(`- ${k.nama} | ${k.lokasi || '-'} | ${k.luas || '-'} m2`));
  L.push('', 'TANAMAN'); S.tanaman.forEach(t => L.push(`- ${t.nama} (${plant(t.jenis).nama}) x${t.jumlah}, tanam ${fmtDate(t.tanggal)}, perkiraan panen ${fmtDate(harvestDate(t))}`));
  L.push('', 'PANEN'); S.panen.forEach(x => L.push(`- ${fmtDate(x.tanggal)} ${x.nama}: ${nf(num(x.berat))} kg, ${rp(num(x.berat) * num(x.harga))}`));
  L.push('', 'PENGELUARAN'); S.pengeluaran.forEach(x => L.push(`- ${fmtDate(x.tanggal)} ${x.nama}: ${rp(num(x.jumlah))}`));
  const inc = sum(S.panen, x => num(x.berat) * num(x.harga)), out = sum(S.pengeluaran, x => x.jumlah);
  L.push('', `Total panen: ${nf(sum(S.panen, x => x.berat))} kg`, `Pendapatan: ${rp(inc)}`, `Pengeluaran: ${rp(out)}`, `Selisih: ${rp(inc - out)}`);
  return L;
}
async function sync(push) {
  if (!/^https?:\/\//.test(cfg.syncUrl)) return toast('Isi dan simpan URL endpoint terlebih dahulu');
  const headers = cfg.syncToken ? { Authorization: 'Bearer ' + cfg.syncToken } : {};
  const res = await fetch(cfg.syncUrl, push ? { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(await backupData()) } : { headers, cache: 'no-store' });
  if (!res.ok) throw new Error('Server menjawab ' + res.status);
  if (push) return toast('Data terkirim');
  const json = await res.json();
  if (confirm('Ganti semua data di perangkat ini dengan data dari server?')) { await restore(json); toast('Data diambil'); }
}
async function showNotif(title, body) {
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.showNotification(title, { body, icon: 'icons/icon-192.png', tag: title + body }); else new Notification(title, { body }); } catch (e) { toast(title + ': ' + body); }
}
function checkReminders() {
  if (!cfg.notif) return;
  const now = new Date(), t = today(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  const sent = ls.get('sent', {}), map = sent.date === t ? sent : { date: t };
  tasksOn(t).filter(j => (j.jam || '00:00') <= hm && !j.selesai?.includes(t) && !map[j.id]).forEach(j => { map[j.id] = 1; toast(TUGAS[j.jenis] + ' — ' + taskName(j)); if (window.Notification?.permission === 'granted') showNotif(TUGAS[j.jenis], taskName(j)); });
  ls.set('sent', map);
}
// APK: jadwalkan notifikasi 14 hari ke depan bila plugin tersedia
async function scheduleNative() {
  const N = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.LocalNotifications;
  if (!N) return;
  const pending = await N.getPending(); if (pending.notifications.length) await N.cancel(pending);
  if (!cfg.notif) return;
  const list = [];
  for (let i = 0; i < 14; i++) { const d = addDays(today(), i); for (const j of tasksOn(d)) { if (j.selesai?.includes(d)) continue; const at = toDate(d), [h, m] = (j.jam || '07:00').split(':').map(Number); at.setHours(h, m); if (at > new Date()) list.push({ id: list.length + 1, title: TUGAS[j.jenis], body: taskName(j), schedule: { at } }); } }
  if (list.length) await N.schedule({ notifications: list.slice(0, 60) });
}

/* ---------- navigasi dan aksi ---------- */
function applyTheme() {
  document.documentElement.dataset.tema = cfg.tema;
  document.documentElement.dataset.mode = cfg.gelap ? 'gelap' : 'terang';
}
let lastRoute = '';
function render() {
  const [page = 'beranda', ...args] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const fn = Object.hasOwn(pages, page) ? pages[page] : pages.notfound;
  $('#app').innerHTML = fn(...args);
  const nav = { tanaman: 'kebun', banding: 'katalog', tentang: 'pengaturan' }[page] || page;
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
  if (location.hash !== lastRoute) { lastRoute = location.hash; window.scrollTo(0, 0); document.body.classList.remove('drawer'); }
}
const actions = {
  close: () => $('#dialog').close(),
  addInfo: key => forms.info(null, key),
  shareInfo: key => share(infoTitle(key), infoText(key), pageUrl(key)),
  shareItem(a) {
    const [s, id] = a.split('|'), x = s === 'terbit' ? published.find(y => y.id === id) : byId(s, id);
    return share(x.judul || infoTitle(x.key), [x.teks, safeUrl(x.link)].filter(Boolean).join('\n'), x.key ? pageUrl(x.key) : '', x.foto);
  },
  async copy() { const t = $('#share-text'); try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); document.execCommand('copy'); } toast('Disalin'); },
  async ghTest() { const r = await gh(repoPath(ghCfg().repo)); toast('Tersambung ke ' + r.full_name + (r.permissions?.push ? '' : ' (tanpa izin tulis)')); },
  ghForget() { ls.set('gh', { ...ghCfg(), token: '' }); render(); toast('Token dihapus dari perangkat ini'); },
  async ghPublish() {
    const list = S.info.filter(x => x.terbit), repo = ghCfg().repo;
    const old = await gh(fileUrl(repo, 'data/konten.json'), { allow404: true, raw: true });
    const lost = cleanPublished(old).filter(x => !list.some(y => y.id === x.id)).length;
    if (!confirm(`Terbitkan ${list.length} info agar bisa dilihat semua orang?` + (lost ? ` ${lost} info di GitHub akan DIHAPUS karena tidak ditandai di perangkat ini.` : ''))) return;
    await ghWrite(repo, 'data/konten.json', JSON.stringify({ info: list }), 'Perbarui info dari Admin');
    toast('Terbit. Tunggu beberapa menit sampai halaman diperbarui.');
  },
  async ghImport() {
    const j = await gh(fileUrl(ghCfg().repo, 'data/konten.json'), { raw: true });
    let n = 0; for (const x of cleanPublished(j)) if (!byId('info', x.id)) { await put('info', { ...x, terbit: true }); n++; }
    render(); toast(n + ' info diambil');
  },
  async ghBackup() { const repo = await privateRepo(); await ghWrite(repo, 'backup-kebun.json', JSON.stringify(await backupData()), 'Backup ' + today()); toast('Backup terkirim'); },
  async ghRestore() { const repo = await privateRepo(); const j = await gh(fileUrl(repo, 'backup-kebun.json'), { raw: true }); if (confirm('Ganti SEMUA data di perangkat ini dengan backup dari GitHub?')) { await restore(j); toast('Data dipulihkan'); } },
  menu: () => document.body.classList.toggle('drawer'),
  new: s => forms[s](),
  newin: k => forms.tanaman(null, null, k),
  plant: id => forms.tanaman(null, id),
  newtask: d => forms.jadwal(null, d),
  progress: id => forms.perkembangan(id),
  edit: a => { const [s, id] = a.split('|'); forms[s](id); },
  async del(a) {
    const [s, id] = a.split('|');
    if (!confirm('Hapus data ini? Tindakan tidak bisa dibatalkan.')) return;
    if (s === 'tanaman') for (const st of ['jadwal','perkembangan']) for (const x of S[st].filter(x => x.tanamanId === id)) await del(st, x.id);
    if (s === 'kebun') for (const t of S.tanaman.filter(x => x.kebunId === id)) await put('tanaman', { ...t, kebunId: '' });
    await del(s, id);
    if (location.hash === `#/${s}/${id}`) location.hash = '#/kebun'; else render();
    toast('Dihapus');
  },
  async done(a) {
    const [id, d] = a.split('|'), j = byId('jadwal', id); const set = new Set(j.selesai || []);
    set.has(d) ? set.delete(d) : set.add(d);
    await put('jadwal', { ...j, selesai: [...set] }); render(); scheduleNative();
  },
  fav(id) { cfg.favorit = cfg.favorit.includes(id) ? cfg.favorit.filter(x => x !== id) : [...cfg.favorit, id]; saveCfg(); render(); },
  kat(k) { ui.kat = k; render(); },
  favonly() { ui.fav = !ui.fav; render(); },
  view(v) { ui.view = v; render(); },
  pick(d) { ui.date = d; if (location.hash !== '#/kalender') location.hash = '#/kalender'; else render(); },
  move(n) {
    n = Number(n);
    if (!n) ui.date = today();
    else if (ui.view === 'bulan') { const d = toDate(ui.date); ui.date = iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); }
    else ui.date = addDays(ui.date, n * (ui.view === 'minggu' ? 7 : 1));
    render();
  },
  periode(p) { ui.periode = p; render(); },
  ask,
  async clearchat() { if (confirm('Hapus seluruh obrolan?')) { for (const m of [...S.chat]) await del('chat', m.id); render(); } },
  async fertcal() {
    const v = ui.calc.pupuk, unit = /cair/.test(v.pupuk) ? 'mL' : 'g', each = (v.basis === 'luas' ? num(v.luas) : num(v.jumlah)) * num(v.dosis), gap = Math.max(1, Math.floor(num(v.selang))), start = v.mulai || today(), n = Math.min(52, Math.floor(num(v.kali)));
    await put('jadwal', { jenis: 'pupuk', tanamanId: '', tanggal: start, jam: '07:00', ulang: n > 1 ? 'interval' : 'sekali', interval: gap, sampai: addDays(start, (n - 1) * gap), catatan: `${v.pupuk} ${nf(each)} ${unit} untuk ${plant(v.jenis).nama}`, selesai: [] });
    toast('Jadwal pupuk ditambahkan ke kalender');
  },
  zoom(_, el) { const d = $('#dialog'); d.innerHTML = `<img class="full" src="${el.src}" alt="${esc(el.alt)}">${btn('Tutup', 'close')}`; d.showModal(); },
  dark() { cfg.gelap = !cfg.gelap; saveCfg(); applyTheme(); render(); },
  theme(t) { cfg.tema = t; saveCfg(); applyTheme(); render(); },
  async notif() {
    if (!cfg.notif) {
      const N = window.Capacitor?.Plugins?.LocalNotifications;
      if (N) await N.requestPermissions(); else if (window.Notification) await Notification.requestPermission();
    }
    cfg.notif = !cfg.notif; saveCfg(); render(); checkReminders(); await scheduleNative();
    if (cfg.notif && window.Notification?.permission !== 'granted') toast('Izin notifikasi belum diberikan; pengingat tampil di dalam aplikasi');
  },
  async backup() { await saveFile(`backup-kebun-${today()}.json`, JSON.stringify(await backupData()), 'application/json'); toast('Backup dibuat'); },
  async csv(s) { if (!S[s].length) return toast('Belum ada data ' + s); await saveFile(`${s}-${today()}.csv`, toCSV(S[s]), 'text/csv;charset=utf-8'); },
  async pdf() { await saveFile(`laporan-kebun-${today()}.pdf`, makePDF(reportLines()), 'application/pdf'); },
  push: () => sync(true),
  pull: () => sync(false)
};
const fail = e => { console.error(e); toast('Gagal: ' + (e?.name === 'QuotaExceededError' ? 'penyimpanan penuh' : e.message || e)); };
const run = fn => { try { Promise.resolve(fn()).catch(fail); } catch (e) { fail(e); } };

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) run(() => actions[el.dataset.act](el.dataset.arg, el));
  else if (e.target.closest('[data-nav]') || e.target.id === 'shade') document.body.classList.remove('drawer');
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, data = () => Object.fromEntries(new FormData(f));
  if (f.id === 'modal-form') run(async () => { const b = f.querySelector('[type=submit]'); b.disabled = true; try { await formSubmit(f); scheduleNative(); } finally { b.disabled = false; } });
  else if (f.dataset.calc) { const t = f.dataset.calc; ui.calc[t] = data(); ls.set('calc', ui.calc); $('#hasil').innerHTML = calcResult(t, ui.calc[t]); $('#hasil').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  else if ('gh' in f.dataset) { const v = data(); for (const k in v) v[k] = v[k].trim(); v.branch ||= 'main'; ls.set('gh', v); toast('Sambungan disimpan'); }
  else if ('chat' in f.dataset) run(() => ask(data().q));
  else if ('profile' in f.dataset) { Object.assign(cfg, data()); saveCfg(); toast('Profil disimpan'); }
  else if ('sync' in f.dataset) { Object.assign(cfg, data()); saveCfg(); toast('Pengaturan sinkronisasi disimpan'); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { ui.q = e.target.value; $('#results').innerHTML = catalogResults(); }
  else if (e.target.id === 'qn') { const q = e.target.value.toLowerCase(); document.querySelectorAll('.note-item').forEach(n => n.hidden = !n.textContent.toLowerCase().includes(q)); } });
document.addEventListener('change', e => {
  const t = e.target;
  if ('guide' in t.dataset) location.hash = '#/panduan/' + t.value;
  else if (t.dataset.compare) { const v = [...document.querySelectorAll('[data-compare]')].map(x => x.value); location.hash = `#/banding/${v[0]}/${v[1]}`; }
  else if (t.dataset.buy) run(async () => { await put('belanja', { ...byId('belanja', t.dataset.buy), dibeli: t.checked }); render(); });
  else if (t.name === 'jenis' && t.form?.dataset.calc === 'jarak' && t.value) { const p = plant(t.value); t.form.jarakT.value = p.jarakT; t.form.jarakB.value = p.jarakB; }
  else if (t.name === 'pupuk' && t.form?.dataset.calc === 'pupuk') t.form.dosis.value = FERT[t.value].dosis;
  else if ('restore' in t.dataset && t.files[0]) run(async () => { const json = JSON.parse(await t.files[0].text()); validateBackup(json); if (confirm('Restore akan mengganti SEMUA data saat ini. Lanjutkan?')) { await restore(json); toast('Data dipulihkan'); } t.value = ''; });
});
window.addEventListener('hashchange', render);

(async function start() {
  applyTheme();
  const items = MENU.map(([k, i, l]) => `<a href="#/${k}" data-nav="${k}"><span>${i}</span>${l}</a>`).join('');
  $('#side').innerHTML = `<div class="brand"><img src="${LOGO}" alt=""><b>KIRANA<br>KEBUN RAMBAT</b></div>${items}`;
  $('#bottom').innerHTML = [['beranda','🏡','Beranda'],['katalog','🌿','Katalog'],['kebun','🪴','Kebun'],['kalender','📅','Kalender']].map(([k, i, l]) => `<a href="#/${k}" data-nav="${k}"><span>${i}</span>${l}</a>`).join('') + '<button type="button" data-act="menu"><span>☰</span>Menu</button>';
  const ok = await DB.open();
  await load(); render();
  if (!ok) toast('PERHATIAN: penyimpanan tidak tersedia, data hilang saat aplikasi ditutup');
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.STANDALONE && !window.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register('service-worker.js').catch(e => console.warn('SW', e));
  checkReminders(); setInterval(checkReminders, 30000); run(scheduleNative); loadPublished();
})();
