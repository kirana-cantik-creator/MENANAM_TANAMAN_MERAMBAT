// [id, nama, gejala, penyebab, bagian, pencegahan, mekanis, biologis, lainnya]
const PESTS = [
['kutu','Kutu daun','Daun keriting, lengket, pertumbuhan pucuk terhambat, sering ada semut.','Serangga pengisap (Aphididae); penular virus.','Pucuk, daun muda, bunga.','Jangan kelebihan pupuk N, bersihkan gulma, periksa pucuk rutin.','Semprot air kencang, pangkas pucuk yang padat koloni.','Lestarikan kumbang koksi dan lalat syrphid; jamur Beauveria bassiana.','Sabun insektisida atau larutan minyak mimba sore hari; uji pada beberapa daun dulu.'],
['ulat','Ulat daun','Daun berlubang, tinggal tulang daun, ada kotoran hitam.','Larva ngengat atau kupu-kupu.','Daun, pucuk, bunga, buah muda.','Cek bawah daun untuk telur, jaga kebun bersih.','Pungut dan musnahkan ulat serta kelompok telur.','Bacillus thuringiensis (Bt); burung dan tawon parasitoid.','Ekstrak mimba; insektisida terdaftar hanya bila serangan berat, ikuti label dan masa tunggu panen.'],
['lalat','Lalat buah','Titik tusukan pada buah, buah busuk berbelatung dan gugur.','Bactrocera spp. bertelur di dalam buah.','Buah.','Bungkus buah muda, panen tepat waktu.','Kumpulkan buah terserang, rendam atau masukkan kantong tertutup.','Musuh alami parasitoid; jaga tanaman berbunga di sekitar.','Perangkap metil eugenol atau cue lure (sesuai spesies) dan umpan protein.'],
['thrips','Thrips','Bercak keperakan, daun menggulung ke atas, bunga rontok.','Serangga sangat kecil pengisap sel; marak saat kering.','Daun muda, bunga, buah muda.','Mulsa perak, siram teratur.','Pasang perangkap lengket biru/kuning, buang bagian parah.','Kepik Orius, jamur Metarhizium atau Beauveria.','Minyak mimba atau sabun insektisida; ganti bahan aktif bila memakai insektisida terdaftar.'],
['tungau','Tungau','Bintik kuning halus, jaring tipis di bawah daun, daun kering.','Tungau laba-laba (Tetranychus); cuaca panas kering.','Bawah daun.','Jaga kelembapan, hindari debu.','Semprot air bagian bawah daun, buang daun parah.','Tungau predator Phytoseiulus/Amblyseius.','Sabun atau minyak hortikultura; akarisida terdaftar sesuai label. Jangan semprot minyak saat terik.'],
['embuntepung','Embun tepung','Lapisan putih seperti bedak pada daun.','Jamur (Erysiphales); lembap dengan naungan.','Daun, batang muda, buah anggur.','Jarak tanam cukup, pangkas untuk sirkulasi.','Buang daun terinfeksi, jangan dikompos terbuka.','Bacillus subtilis atau Ampelomyces bila tersedia.','Larutan kalium bikarbonat atau fungisida terdaftar. Belerang bisa membakar daun labu-labuan saat panas.'],
['embunbulu','Embun bulu','Bercak kuning bersudut di atas daun, bulu keabuan di bawahnya.','Oomycete (Peronospora, Pseudoperonospora, Plasmopara); hujan dan lembap.','Daun.','Varietas tahan, siram pangkal pagi hari, drainase baik.','Buang daun sakit saat tanaman kering.','Trichoderma dan Bacillus sebagai pencegah.','Fungisida berbahan tembaga atau yang terdaftar, sesuai label.'],
['layu','Layu tanaman','Layu siang hari lalu menetap, daun menguning, pembuluh coklat.','Jamur Fusarium atau bakteri Ralstonia/Erwinia; bisa juga kekurangan air.','Akar, batang, seluruh tanaman.','Periksa dulu kelembapan media; rotasi, bibit sehat, alat bersih.','Cabut tanaman sakit beserta tanah akarnya, musnahkan.','Trichoderma dicampur pupuk kandang saat olah tanah.','Tidak ada obat yang andal bila sudah parah; kapur dolomit bila tanah masam.'],
['busukakar','Busuk akar','Tanaman layu walau tanah basah, akar coklat lunak dan berbau.','Pythium, Phytophthora, atau Rhizoctonia akibat genangan.','Akar dan pangkal batang.','Bedengan tinggi, media porous, pot berlubang.','Kurangi air, potong akar busuk, ganti media.','Trichoderma harzianum.','Fungisida terdaftar untuk tular tanah sesuai label.'],
['bercak','Bercak daun','Bercak coklat atau hitam, sering bertepi kuning.','Berbagai jamur atau bakteri (Cercospora, Alternaria, Xanthomonas).','Daun, kadang buah.','Hindari daun basah, jarak cukup, bersihkan sisa tanaman.','Pangkas daun bercak, sterilkan gunting.','Bacillus spp. atau Trichoderma.','Fungisida/bakterisida tembaga terdaftar sesuai label.']
].map(a => Object.fromEntries(['id','nama','gejala','penyebab','bagian','pencegahan','mekanis','biologis','lainnya'].map((k,i)=>[k,a[i]])));

// [id, nama, ukuran, bahan, biaya, kelebihan, kekurangan, langkah]
const TRELLIS = [
['a','Rambatan Bambu Bentuk A','Panjang 4 m, tinggi 1,8 m, lebar kaki 1 m','8 bambu 2,2 m, 3 bambu 4 m, tali rami/kawat, pasak','Rp80.000–180.000 per 4 m','Kokoh, dua sisi tanam, mudah panen.','Makan tempat di bawah; bambu lapuk 1–2 musim.',['Ukur dua baris berjarak 1 m.','Tancapkan pasangan bambu miring tiap 1,3 m, sedalam 30 cm.','Silangkan dan ikat puncaknya.','Pasang bambu bubungan di persilangan.','Tambahkan 2 palang samping, lalu tali tiap 25 cm.']],
['vertikal','Rambatan Vertikal','Tinggi 2 m, jarak tiang 1–1,5 m','Tiang bambu/besi, palang atas, tali','Rp50.000–150.000 per 4 m','Hemat lahan, sirkulasi baik.','Rawan rebah bila tiang dangkal.',['Tanam tiang sedalam 40–50 cm.','Perkuat tiang ujung dengan penyangga miring.','Ikat palang atas.','Turunkan tali ke tiap tanaman.','Lilitkan batang mengikuti tali tiap minggu.']],
['horizontal','Rambatan Horizontal','Tinggi 30–60 cm, lebar 1–2 m','Patok pendek, bambu palang, jaring lebar','Rp60.000–120.000 per 4 m²','Buah tidak menyentuh tanah, tahan angin.','Butuh luas lahan; penyiangan sulit.',['Pasang patok di sudut dan tiap 1 m.','Ikat palang membentuk bingkai.','Bentang jaring kencang.','Arahkan sulur ke atas jaring.']],
['tali','Rambatan Tali','Tinggi 2 m, satu tali per batang','Tiang, kawat atas, tali polipropilena, klip','Rp40.000–100.000 per 4 m','Murah, cahaya merata, cocok sistem satu batang.','Tali bisa putus; perlu rutin melilit.',['Pasang kawat kuat setinggi 2 m.','Gantung tali di atas tiap tanaman.','Ikat longgar ujung bawah dekat pangkal.','Lilitkan pucuk searah tiap 3–4 hari.']],
['jaring','Rambatan Jaring','Tinggi 1,8–2 m, lubang jaring 15–25 cm','Tiang, jaring rambat nilon, kawat atas-bawah','Rp70.000–160.000 per 5 m','Cepat dipasang, banyak titik pegangan.','Sulit dibersihkan dari sulur kering.',['Tanam tiang tiap 1,5 m.','Tarik kawat atas dan bawah.','Bentang dan ikat jaring hingga kencang.','Bantu sulur awal naik ke jaring.']],
['parapara','Rambatan Para-para','3 × 4 m, tinggi 1,8–2 m','9 tiang bambu/kayu, palang, jaring/kawat','Rp250.000–600.000','Daya dukung tinggi, buah menggantung lurus.','Perlu tenaga pasang; area bawah teduh.',['Tandai grid tiang tiap 1,5–2 m.','Tanam tiang 50 cm dan padatkan.','Pasang balok keliling dan silang.','Anyam kawat/bambu jarak 30–40 cm.','Arahkan batang utama naik lewat tiang.']],
['pergola','Rambatan Pergola','2 × 3 m, tinggi 2,2–2,5 m','Kayu/besi hollow, baut, cor umpak, cat antikarat','Rp1.000.000–3.500.000','Awet, indah, jadi tempat santai.','Biaya tinggi, permanen.',['Buat 4 fondasi cor.','Dirikan tiang dan pastikan tegak.','Pasang balok utama dan kasau.','Lapisi pelindung cuaca.','Ikat batang tanaman bertahap.']],
['dinding','Rambatan Dinding','Tinggi 1–3 m, jarak 5–10 cm dari dinding','Panel kawat/kayu, fischer, sekrup, spacer','Rp100.000–400.000 per panel','Hemat lantai, memperindah tembok.','Dinding bisa lembap; perlu bor.',['Pastikan tidak ada pipa atau kabel.','Tandai dan bor titik pemasangan.','Pasang spacer agar ada celah udara.','Kencangkan panel dan ikat tanaman.']],
['pagar','Rambatan Pagar','Mengikuti pagar, tinggi 1–2 m','Pagar kuat, jaring/kawat tambahan, pengikat','Rp20.000–80.000 per 5 m','Termurah, sekaligus peneduh.','Beban terbatas; akses satu sisi.',['Periksa kekuatan dan karat pagar.','Tambahkan jaring bila jeruji renggang.','Tanam 20–30 cm dari pagar.','Arahkan sulur menyebar.']],
['terowongan','Rambatan Terowongan','Lebar 1,5–2 m, tinggi 2–2,2 m, panjang 4–6 m','Pipa/bambu belah lengkung, palang, jaring, pasak besi','Rp300.000–900.000','Produktif, menarik untuk wisata kebun.','Butuh ruang dan rangka kuat.',['Tancapkan pasak berpasangan tiap 1 m.','Lengkungkan pipa/bambu ke pasak.','Ikat 3–5 palang memanjang.','Pasang jaring menutupi lengkungan.','Tanam di kedua sisi luar.']]
].map(a => Object.fromEntries(['id','nama','ukuran','bahan','biaya','plus','minus','langkah'].map((k,i)=>[k,a[i]])));

const PRUNE_BASICS = [
['Memotong cabang tua','Potong cabang kering, sakit, atau tidak produktif dekat pangkal cabang dengan gunting bersih dan tajam. Kerjakan pagi hari saat tidak hujan.'],
['Mengatur cabang utama','Tentukan jumlah batang kerangka sesuai tanaman (lihat panduan per tanaman), ikat longgar berbentuk angka 8.'],
['Mengatur tunas baru','Buang tunas selagi kecil agar luka kecil; pertahankan yang posisinya mengisi ruang kosong.'],
['Mengendalikan tinggi','Potong pucuk sedikit di atas daun ketika mencapai batas rambatan.'],
['Memperbanyak cabang produktif','Pinching pucuk hanya pada tanaman yang berbunga di cabang samping.'],
['Memperbaiki arah pertumbuhan','Arahkan sulur saat masih lentur, pagi menjelang siang; jangan dipaksa menekuk.'],
['Peremajaan tanaman','Untuk tanaman tahunan, potong bertahap (maksimal sekitar sepertiga tajuk sekali waktu), lalu beri kompos dan air.'],
['Cabang yang dipertahankan','Pilih cabang sehat, berdaun hijau, sudut terbuka, terkena cahaya, dan membawa bakal bunga.']
];

const GAYA = { tunggal:'Satu batang utama, tunas samping diatur ketat', cabang:'Beberapa cabang pilihan', parapara:'Batang naik bersih lalu menyebar di atas', pucuk:'Pemangkasan ringan pada pucuk', lengan:'Kerangka permanen (lengan) dan cabang buah diganti', payung:'Satu batang naik lalu menjuntai seperti payung', jalar:'Pemangkasan minimal, atur arah sulur', rumpun:'Rawat rumpun, atur stolon' };

const ARTICLES = [
['Dasar Berkebun','Mulai dari yang kecil',['Pilih tempat yang terkena matahari minimal 6 jam.','Mulai dengan 3–5 tanaman mudah: mentimun, kacang panjang, atau bunga telang.','Gunakan pot minimal 30–40 liter untuk tanaman labu-labuan kecil.','Catat tanggal tanam agar jadwal dan panen mudah dipantau.']],
['Teknik Penyemaian','Bibit sehat sejak awal',['Media: tanah halus, kompos matang, dan sekam bakar 1:1:1.','Semai sedalam dua kali ukuran biji.','Jaga lembap, tidak becek; beri cahaya segera setelah berkecambah.','Kenalkan pada sinar penuh bertahap 3–5 hari sebelum pindah tanam.']],
['Pengolahan Tanah','Fondasi hasil panen',['Gemburkan 30–40 cm dan buang sisa akar gulma.','Ukur pH; bila masam, tebar dolomit 2–4 minggu sebelum tanam sesuai hasil uji.','Campur pupuk kandang matang.','Buat bedengan 20–30 cm dan parit drainase.']],
['Pemupukan Organik','Menyuburkan tanah',['Kompos matang berbau tanah dan tidak panas.','Pupuk kandang segar dapat merusak akar; fermentasikan dulu.','Pupuk organik cair diencerkan sesuai label.','Organik bekerja lambat, berikan sebagai dasar dan susulan rutin.']],
['Pemupukan Anorganik','Tepat dosis, waktu, dan cara',['Angka NPK menunjukkan persen N, P2O5, dan K2O.','Taburkan melingkar 10–15 cm dari batang, tutup tanah, siram.','Dosis berlebih membakar akar. Uji tanah memberi rekomendasi terbaik.','Simpan jauh dari anak dan gunakan sarung tangan.']],
['Sistem Rambatan','Pilih sesuai beban',['Buah berat perlu para-para atau pergola.','Pasang rambatan sebelum tanaman menjalar.','Periksa ikatan dan tiang setelah hujan angin.','Gunakan pengikat lunak agar batang tidak terjepit.']],
['Teknik Pemangkasan','Tidak semua sama',['Mentimun dan melon diatur ketat; ubi-ubian hampir tidak dipangkas.','Sterilkan gunting dengan alkohol 70% antar tanaman.','Jangan memangkas berlebihan sekaligus.','Lihat menu Panduan Perawatan untuk tiap tanaman.']],
['Perawatan Tanaman','Rutinitas harian',['Cek kelembapan dengan jari sedalam 3 cm sebelum menyiram.','Periksa bawah daun tiap 2–3 hari.','Siangi gulma sebelum berbunga.','Serbuki manual bunga betina bila lebah jarang.']],
['Pengendalian Hama','Terpadu dan aman',['Kenali dulu penyebabnya sebelum bertindak.','Dahulukan cara mekanis dan biologis.','Bila memakai pestisida terdaftar, ikuti label, pakai pelindung, patuhi masa tunggu panen.','Jangan semprot saat lebah aktif.']],
['Teknik Panen','Panen pada waktu tepat',['Panen pagi hari agar segar.','Gunakan gunting, jangan menarik sulur.','Panen rutin memicu tanaman berbuah lagi.','Timbang dan catat di menu Catatan Panen.']],
['Pascapanen','Jaga kualitas',['Letakkan di tempat teduh, jangan ditumpuk tinggi.','Sortir buah luka atau terserang.','Sayuran daun dan polong cepat layu, segera dipasarkan.','Labu tua dan umbi disimpan kering berventilasi.']],
['Budidaya untuk Usaha','Hitung sebelum menanam',['Survei harga pasar dan calon pembeli.','Gunakan Kalkulator Modal untuk titik impas.','Tanam bertahap agar panen berkelanjutan.','Masukkan biaya tenaga sendiri dan risiko gagal panen.']]
];

// Ilustrasi SVG (digambar sendiri, dipakai saat pengguna belum mengunggah foto asli)
function plantArt(p) {
  const c = p.warnaBuah, f = p.warnaBunga;
  const leaf = (x,y,r,s=1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C-22-4-24-28-6-34C0-26 6-36 14-28C30-14 18 0 0 0Z" fill="#43a047"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0L2-24" stroke="#c8e6c9" stroke-width="1.5" fill="none"/>`;
  const flower = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">${[0,72,144,216,288].map(a=>`<ellipse cy="-9" rx="6" ry="10" transform="rotate(${a})" fill="${f}" stroke="#0002"/>`).join('')}<circle r="5" fill="#ff9800"/></g>`;
  const fruit = {
    lonjong:`<rect x="88" y="52" width="26" height="78" rx="13" fill="${c}"/><rect x="128" y="45" width="24" height="70" rx="12" fill="${c}"/>`,
    bergerigi:`<path d="M105 48q30 40 0 95q-30-55 0-95" fill="${c}"/>${[65,80,95,110,125].map(y=>`<circle cx="99" cy="${y}" r="4" fill="#aed581"/><circle cx="111" cy="${y+7}" r="4" fill="#aed581"/>`).join('')}`,
    polong:[88,102,116,130].map((x,i)=>`<path d="M${x} ${45+i*4}q${i%2?10:-10} 50 2 95" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`).join(''),
    bulat:`<circle cx="118" cy="100" r="38" fill="${c}"/><path d="M118 62q-22 38 0 76M118 62q22 38 0 76" stroke="#0002" stroke-width="3" fill="none"/><circle cx="104" cy="86" r="8" fill="#fff4"/>`,
    jaring:`<circle cx="118" cy="98" r="38" fill="${c}"/><path d="M85 85q35 20 66-4M82 105q35 15 72-2M98 66q10 35-2 68M130 63q14 35 4 70" stroke="#fff9c4" stroke-width="2" fill="none"/>`,
    buahpir:`<path d="M115 50c20 0 12 24 28 40s10 48-28 48s-44-32-28-48s8-40 28-40" fill="${c}"/><path d="M115 85v45" stroke="#0002" stroke-width="3"/>`,
    tandan:[[100,70],[118,68],[136,72],[108,86],[127,88],[116,104],[135,103],[99,100],[120,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#fff5"/>`).join(''),
    naga:`<ellipse cx="118" cy="98" rx="32" ry="40" fill="${c}"/>${[[90,80],[146,82],[92,112],[144,115],[118,60],[112,100]].map(([x,y])=>`<path d="M${x} ${y}q4-16 18-18q-4 14-8 22Z" fill="#8bc34a"/>`).join('')}`,
    hati:[[100,90],[140,106]].map(([x,y])=>`<path d="M${x} ${y+38}c-34-22-26-52 0-40c26-12 34 18 0 40" fill="${c}"/><circle cx="${x-7}" cy="${y+12}" r="1.5" fill="#ffeb3b"/><circle cx="${x+7}" cy="${y+18}" r="1.5" fill="#ffeb3b"/><path d="M${x-12} ${y-3}l12 7l12-7" stroke="#2e7d32" stroke-width="5" fill="none"/>`).join(''),
    umbi:`<path d="M20 110H180V160H20Z" fill="#8d6e63"/><ellipse cx="85" cy="132" rx="32" ry="17" transform="rotate(20 85 132)" fill="${c}"/><ellipse cx="128" cy="134" rx="28" ry="16" transform="rotate(-25 128 134)" fill="${c}"/>`,
    kupu:[[110,75],[145,105],[85,112]].map(([x,y])=>`<path d="M${x} ${y-22}c30 4 24 42 0 44c-24-2-30-40 0-44" fill="${c}"/><ellipse cx="${x}" cy="${y+6}" rx="7" ry="13" fill="#fff"/><circle cx="${x}" cy="${y+4}" r="4" fill="#ffeb3b"/>`).join(''),
    daun:leaf(100,90,-20,1.5)+leaf(140,120,35,1.4)+leaf(80,135,-50,1.3),
    terompet:[[115,80],[148,118],[84,115]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="23" fill="${c}"/><circle cx="${x}" cy="${y}" r="10" fill="#fff8"/><circle cx="${x}" cy="${y}" r="4" fill="#ffc107"/>`).join(''),
    gugus:[[108,70],[132,80],[118,94],[96,96],[140,108],[110,118],[86,122]].map(([x,y])=>flower(x,y,.9)).join(''),
    bintang:[[112,78],[144,112],[88,116]].map(([x,y])=>flower(x,y,1.5)).join('')
  }[p.bentuk] || '';
  const flowers = ['kupu','terompet','gugus','bintang','daun'].includes(p.bentuk) ? '' : flower(52,62,.9)+flower(165,52,.8);
  return `<svg viewBox="0 0 200 160" role="img" aria-label="Ilustrasi ${p.nama}" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="160" fill="#e1f5fe"/><path d="M0 138q50-16 100-4t100-4V160H0Z" fill="#81c784"/><path d="M35 0V160M168 0V160M0 28H200" stroke="#bc8f5f" stroke-width="5"/><path d="M40 160C75 110 20 75 70 45S130 35 185 20" stroke="#2e7d32" stroke-width="4" fill="none"/>${leaf(48,120,-40)}${leaf(52,80,30,.9)}${leaf(80,42,-10)}${leaf(140,32,20,.9)}${leaf(170,135,40)}${fruit}${flowers}</svg>`;
}

function trellisArt(id) {
  const L = (d,w=5,c='#a1723f') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const seq = (a,b,s) => Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>a+i*s);
  const art = {
    a: L('M30 135L80 25M80 25L130 135M70 135L120 25M120 25L170 135M80 25H120')+L('M47 98H87M113 98h40M62 65h34',3,'#66bb6a'),
    vertikal: L('M30 135V20M100 135V20M170 135V20M25 25H175')+seq(45,155,22).map(x=>L(`M${x} 25V135`,1.5,'#777')).join(''),
    horizontal: L('M30 135V95M170 135V95M60 135V75M140 135V75M30 95H170M60 75H140M30 95L60 75M170 95L140 75')+L('M50 95L78 75M80 95L100 75M110 95L122 75',2,'#777'),
    tali: L('M25 135V20M175 135V20M25 22H175')+seq(45,155,27).map(x=>L(`M${x} 22V132`,1.5,'#777')+L(`M${x} 132q-12-15 0-30t0-30`,3,'#43a047')).join(''),
    jaring: L('M25 135V20M175 135V20')+seq(30,130,20).map(y=>L(`M25 ${y}H175`,1.2,'#777')).join('')+seq(45,165,20).map(x=>L(`M${x} 30V130`,1.2,'#777')).join(''),
    parapara: L('M30 135V55M170 135V55M65 110V35M140 110V35M30 55H170L140 35H65Z')+L('M65 55l25-20M100 55l15-20M135 55l2-20M48 45h106',2,'#777'),
    pergola: L('M40 135V45M160 135V45M65 120V35M140 120V35',7)+L('M28 45H172M50 32H155',7)+seq(55,145,22).map(x=>L(`M${x} 50V28`,4)).join(''),
    dinding: '<rect x="25" y="15" width="150" height="120" fill="#ffccbc"/>'+L('M55 25V130M145 25V130M55 25H145M55 130H145')+L('M55 60l35-35M55 100l75-75M65 130l80-80M105 130l40-40',2),
    pagar: seq(25,175,25).map(x=>L(`M${x} 135V60l0-8`,8)).join('')+L('M20 80H180M20 115H180')+L('M30 135Q60 70 90 100T175 70',3,'#43a047'),
    terowongan: [0,25,50].map(o=>L(`M${30+o} ${135-o/3}V${80-o/2}Q${30+o} ${25-o/4} ${80+o} ${25-o/4}T${130+o} ${80-o/2}V${135-o/3}`,4)).join('')+L('M40 60L90 45M62 35L112 25M122 55l50-15',2,'#66bb6a')
  }[id];
  return `<svg viewBox="0 0 200 150" role="img" aria-label="Desain rambatan" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="150" fill="#f1f8e9"/><path d="M0 135H200V150H0Z" fill="#8d6e63"/>${art}</svg>`;
}

function pruneArt(g) {
  const L = (d,c='#2e7d32',w=5,x='') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" ${x}/>`;
  const cut = (x,y) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#e53935" stroke-width="3"/><path d="M${x-4} ${y-4}l8 8m0-8l-8 8" stroke="#e53935" stroke-width="2"/>`;
  const a = {
    tunggal: L('M100 140V20')+L('M100 110l-30-15M100 85l30-15M100 60l-30-15')+cut(70,95)+cut(130,70)+cut(70,45),
    cabang: L('M100 140V100C100 70 60 70 50 30M100 100V25M100 100C100 70 140 70 150 30')+L('M100 125l-35-5M100 118l35-8','#a1887f')+cut(65,120)+cut(135,110),
    parapara: L('M20 40H180','#a1723f')+L('M100 140V40C100 20 60 45 30 30M100 40c0-20 40 10 70-12')+L('M100 110l-30-12M100 80l30-12')+cut(70,98)+cut(130,68),
    pucuk: L('M100 140V35M100 100l-35-25M100 75l35-25')+L('M100 35V12','#a1887f')+cut(100,33),
    lengan: L('M100 140V75H25M100 75h75')+L('M45 75V40M75 75V40M125 75V40M155 75V40','#66bb6a')+cut(45,60)+cut(155,60),
    payung: L('M100 140V30','#a1723f',9)+L('M100 30C70 10 40 40 45 90M100 30c30-20 60 10 55 60M100 30C85 25 75 55 78 95')+cut(45,90)+cut(100,110),
    jalar: L('M20 120q30-30 60 0t60 0t45-20')+L('M60 108l-5-25M120 110l8-28','#66bb6a')+'<path d="M50 60h95m-15-12l18 12l-18 12" stroke="#1976d2" stroke-width="4" fill="none"/>',
    rumpun: L('M100 120l-25-55M100 120V55M100 120l25-55')+L('M100 120q45-30 75 10','#e57373')+'<path d="M55 125h90" stroke="#8d6e63" stroke-width="12"/>'+cut(145,108)
  }[g];
  return `<svg viewBox="0 0 200 150" role="img" aria-label="Ilustrasi pemangkasan" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="150" fill="#f1f8e9"/>${a}</svg>`;
}
