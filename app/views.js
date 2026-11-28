// Halaman-halaman situs: setiap rute hash merender satu bagian statistik.
// Semua angka berasal dari data.js dan selalu disertai sumber + tahun.
import { DATA } from './data.js';
import { lineChart, barChart, donutChart, pyramidChart } from './charts.js';

const fmt = (n) => n.toLocaleString('id-ID');

function kpiCards(items) {
  return `<div class="kpi-grid">${items.map((k) => `
    <article class="kpi"><div class="kpi-label">${k.label}</div>
    <div class="kpi-value">${k.value}</div>
    <div class="kpi-note">${k.note}</div><p>${k.desc}</p></article>`).join('')}</div>`;
}

function card(title, sub, body) {
  return `<section class="card"><h2>${title}</h2><p class="card-sub">${sub}</p>${body}</section>`;
}

function pageHead(title, intro) {
  return `<div class="page-head"><h1>${title}</h1><p>${intro}</p></div>`;
}

// ---- Beranda ----
export function home() {
  const pop = lineChart(DATA.populasiTren.map((p) => ({ label: String(p.tahun), value: p.juta })), { unit: ' jt' });
  const pdb = lineChart(DATA.pdbTren.map((p) => ({ label: String(p.tahun), value: p.usd })), { color: '#c0392b', unit: '' });
  const top5 = [...DATA.provinsi].sort((a, b) => b.populasi - a.populasi).slice(0, 5);
  return `
  <div class="hero">
    <div><p class="eyebrow">Statistik Nasional &middot; Indonesia</p>
    <h1>Indonesia dalam angka</h1>
    <p class="lede">Penduduk, ekonomi, kesehatan, dan pendidikan dari 38 provinsi — angka resmi yang diberi label sumber dan tahun, dalam satu tempat.</p>
    <p class="hero-links"><a class="btn" href="#/penduduk">Lihat penduduk</a> <a class="btn ghost" href="#/provinsi">Tabel 38 provinsi</a></p></div>
    <div class="hero-facts">${DATA.fakta.map((f) => `<div><b>${f.v}</b><span>${f.k} &middot; ${f.s}</span></div>`).join('')}</div>
  </div>
  ${kpiCards(DATA.kpi)}
  <div class="grid2">
    ${card('Pertumbuhan penduduk', 'Populasi Indonesia, 2010–2024 &middot; Sumber: BPS', pop)}
    ${card('Pertumbuhan ekonomi', 'PDB dalam miliar dolar AS, 2018–2024 &middot; Sumber: World Bank', pdb)}
  </div>
  ${card('Provinsi terpadat', 'Lima provinsi dengan penduduk terbanyak &middot; Sumber: BPS 2024',
    `<ol class="ranked">${top5.map((p, i) => `<li><span class="rank">${i + 1}</span><b>${p.nama}</b><span class="num">${fmt(p.populasi)} jt jiwa</span></li>`).join('')}</ol>
     <p class="more"><a href="#/provinsi">Lihat semua 38 provinsi &rarr;</a></p>`)}
  <p class="src-note">Semua angka dibulatkan. Rincian sumber ada di <a href="#/tentang">halaman Tentang</a>.</p>`;
}

// ---- Penduduk ----
export function penduduk() {
  const top10 = [...DATA.provinsi].sort((a, b) => b.populasi - a.populasi).slice(0, 10);
  const tren = barChart(DATA.populasiTren.slice(2).map((p) => ({ label: String(p.tahun), value: p.juta })), { unit: ' jt' });
  return `
  ${pageHead('Penduduk', '283,5 juta jiwa (BPS 2024) — negara keempat terpadat di dunia. Lebih dari separuh penduduk tinggal di Pulau Jawa.')}
  ${kpiCards([
    { label: 'Populasi', value: '283,5 jt', note: 'BPS 2024', desc: 'Tumbuh ~0,8% per tahun' },
    { label: 'Kepadatan', value: '149 /km²', note: 'BPS 2024', desc: 'Jawa: ~1.100/km², Papua: ~10/km²' },
    { label: 'Usia median', value: '30 th', note: 'BPS 2024', desc: 'Bonus demografi: usia produktif dominan' },
    { label: 'Perkotaan', value: '58%', note: 'BPS 2024', desc: 'Penduduk tinggal di daerah perkotaan' },
  ])}
  <div class="grid2">
    ${card('Struktur umur', 'Persen penduduk per kelompok umur, 2024 &middot; Sumber: BPS', pyramidChart(DATA.piramida))}
    ${card('Tren pertumbuhan', 'Populasi dalam juta jiwa, 2020–2024 &middot; Sumber: BPS', tren)}
  </div>
  ${card('10 provinsi terpadat', 'Populasi dalam juta jiwa &middot; Sumber: BPS 2024',
    `<table class="tbl"><thead><tr><th>#</th><th>Provinsi</th><th>Populasi</th><th>Ibu kota</th></tr></thead><tbody>
    ${top10.map((p, i) => `<tr><td>${i + 1}</td><td>${p.nama}</td><td>${fmt(p.populasi)} jt</td><td>${p.ibuKota}</td></tr>`).join('')}
    </tbody></table>`)}`;
}

// ---- Ekonomi ----
export function ekonomi() {
  const donat = donutChart(DATA.sektor.map((s) => ({ label: s.nama, value: s.persen })));
  const pdb = barChart(DATA.pdbTren.map((p) => ({ label: String(p.tahun).slice(2), value: p.usd })), { color: '#c0392b', unit: '' });
  return `
  ${pageHead('Ekonomi', 'PDB sekitar US$ 1,4 triliun (World Bank 2024) — ekonomi terbesar di Asia Tenggara, tumbuh sekitar 5% per tahun.')}
  ${kpiCards(DATA.ekonomi)}
  <div class="grid2">
    ${card('PDB per sektor', 'Pangsa sektor terhadap PDB, 2024 &middot; Sumber: BPS', donat)}
    ${card('PDB 2018–2024', 'Miliar dolar AS &middot; Sumber: World Bank', pdb)}
  </div>
  ${card('Perdagangan luar negeri', 'Neraca perdagangan barang, 2024 &middot; Sumber: BPS',
    `<p>Indonesia mencatat <b>surplus perdagangan sekitar US$ 39 miliar</b> pada 2024: ekspor US$ 265 miliar berbanding impor US$ 226 miliar. Komoditas utama ekspor: batu bara, minyak sawit, nikel olahan, dan produk elektronik. Mitra dagang terbesar: Tiongkok, Amerika Serikat, dan Jepang.</p>
     <p>Inflasi terjaga di <b>1,6%</b> (BPS 2024), di bawah sasaran Bank Indonesia, sementara rupiah dan cadangan devisa US$ 155 miliar (Bank Indonesia 2024) menopang stabilitas.</p>`)}`;
}

// ---- Kesehatan ----
export function kesehatan() {
  return `
  ${pageHead('Kesehatan', 'Harapan hidup 74 tahun (BPS 2024) dan hampir seluruh penduduk terdaftar dalam Jaminan Kesehatan Nasional.')}
  ${kpiCards(DATA.kesehatan)}
  <div class="grid2">
    ${card('Jaminan Kesehatan Nasional', 'Cakupan BPJS Kesehatan &middot; Sumber: BPJS 2024',
      `<p>Sebanyak <b>277 juta jiwa (~98% penduduk)</b> terdaftar sebagai peserta JKN pada 2024 — salah satu program jaminan kesehatan terbesar di dunia. Peserta berobat di fasilitas kesehatan tingkat pertama (puskesmas dan klinik) lalu dirujuk ke rumah sakit bila perlu.</p>
       <p>Tantangan utama: distribusi dokter dan fasilitas di luar Jawa masih timpang — rasio dokter nasional 0,7 per 1.000 penduduk (Kemenkes 2024), jauh di bawah standar WHO 1 per 1.000.</p>`)}
    ${card('Apa yang membaik', 'Tren kesehatan &middot; Sumber: BPS / Kemenkes',
      `<ul class="ticks">
        <li>Harapan hidup naik dari 71 tahun (2010) menjadi 74 tahun (2024).</li>
        <li>Kematian bayi turun ke 17 per 1.000 kelahiran hidup (2023).</li>
        <li>Stunting turun ke sekitar 19,8% balita (2024), dari 30,8% (2018).</li>
        <li>Puskesmas kini 10.300+ unit, menjangkau hampir semua kecamatan.</li>
      </ul>`)}
  </div>`;
}

// ---- Pendidikan ----
export function pendidikan() {
  return `
  ${pageHead('Pendidikan', 'Melek huruf 96% (BPS 2024) — hampir semua anak bersekolah dasar, dan 9,3 juta mahasiswa aktif di perguruan tinggi.')}
  ${kpiCards(DATA.pendidikan)}
  <div class="grid2">
    ${card('Dari SD ke perguruan tinggi', 'Partisipasi sekolah &middot; Sumber: BPS 2024',
      `<p>Partisipasi sekolah dasar mencapai <b>99%</b>, namun turun di jenjang menengah: partisipasi SMA sekitar <b>64%</b>. Rata-rata lama sekolah penduduk usia 25+ adalah <b>9,1 tahun</b> — setara kelas 3 SMP — dan pemerintah menargetkan 12 tahun.</p>
       <p>Di perguruan tinggi, <b>4.300+ kampus</b> menampung 9,3 juta mahasiswa (Kemendikbud 2024). Program Merdeka Belajar dan beasiswa KIP Kuliah menjadi jalur utama bagi mahasiswa dari keluarga kurang mampu.</p>`)}
    ${card('Angka yang perlu diperhatikan', 'Kesenjangan pendidikan &middot; Sumber: BPS 2024',
      `<ul class="ticks">
        <li>Melek huruf perkotaan ~98%, perdesaan ~94%.</li>
        <li>Partisipasi SMA di Papua jauh di bawah rata-rata nasional.</li>
        <li>Guru: sekitar 3,3 juta guru, sebagian besar di sekolah negeri.</li>
        <li>Anggaran pendidikan 20% APBN sesuai amanat konstitusi.</li>
      </ul>`)}
  </div>`;
}

// ---- Provinsi: tabel yang bisa diurutkan + cari ----
let sortKey = 'populasi';
let sortDir = -1;
let query = '';

export function provinsi() {
  return `
  ${pageHead('38 provinsi', 'Semua provinsi Indonesia: populasi (BPS 2024), PDRB (BPS 2023), dan ibu kota. Klik judul kolom untuk mengurutkan, ketik untuk mencari.')}
  <div class="toolbar">
    <label>Cari provinsi / ibu kota <input id="cari" type="search" placeholder="mis. Jawa, Makassar…" value="${query}" autocomplete="off"></label>
    <span id="hitung" class="count"></span>
  </div>
  <div class="table-wrap"><table class="tbl sortable">
    <thead><tr>
      <th data-k="nama">Provinsi</th>
      <th data-k="populasi">Populasi (jt)</th>
      <th data-k="pdrb">PDRB (T Rp)</th>
      <th data-k="ibuKota">Ibu kota</th>
    </tr></thead>
    <tbody id="tbody"></tbody>
  </table></div>
  <p class="src-note">Populasi: BPS 2024 (dibulatkan). PDRB: BPS 2023 (dibulatkan, triliun rupiah). Total populasi 38 provinsi ≈ 283,5 juta jiwa.</p>`;
}

export function renderProvinsiRows() {
  const tbody = document.getElementById('tbody');
  if (!tbody) return;
  const q = query.trim().toLowerCase();
  let rows = DATA.provinsi.filter((p) => !q || p.nama.toLowerCase().includes(q) || p.ibuKota.toLowerCase().includes(q));
  rows = [...rows].sort((a, b) => {
    const va = a[sortKey], vb = b[sortKey];
    const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), 'id');
    return cmp * sortDir;
  });
  tbody.innerHTML = rows.map((p) => `<tr><td>${p.nama}</td><td>${fmt(p.populasi)}</td><td>${fmt(p.pdrb)}</td><td>${p.ibuKota}</td></tr>`).join('')
    || `<tr><td colspan="4">Tidak ada provinsi yang cocok dengan “${query}”.</td></tr>`;
  const hitung = document.getElementById('hitung');
  if (hitung) hitung.textContent = `${rows.length} dari 38 provinsi`;
  document.querySelectorAll('.sortable th').forEach((th) => {
    const k = th.getAttribute('data-k');
    th.classList.toggle('sorted', k === sortKey);
    th.textContent = th.textContent.replace(/ [▲▼]$/, '') + (k === sortKey ? (sortDir === 1 ? ' ▲' : ' ▼') : '');
  });
}

export function bindProvinsi() {
  const input = document.getElementById('cari');
  if (input) input.addEventListener('input', () => { query = input.value; renderProvinsiRows(); });
  document.querySelectorAll('.sortable th').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.getAttribute('data-k');
      if (k === sortKey) sortDir = -sortDir; else { sortKey = k; sortDir = k === 'nama' || k === 'ibuKota' ? 1 : -1; }
      renderProvinsiRows();
    });
  });
  renderProvinsiRows();
}

// ---- Tentang ----
export function tentang() {
  return `
  ${pageHead('Tentang & sumber', 'Situs ini merangkum angka-angka resmi Indonesia dalam bahasa yang mudah dibaca.')}
  <div class="grid2">
    ${card('Metodologi', 'Bagaimana angka dipilih',
      `<ul class="ticks">
        <li>Semua angka dibulatkan ke tingkat yang bisa dipertahankan — tanpa desimal palsu.</li>
        <li>Setiap kartu angka mencantumkan sumber dan tahunnya.</li>
        <li>Angka provinsi adalah perkiraan resmi yang dibulatkan (BPS).</li>
        <li>Tidak ada data yang diambil dari internet saat halaman dibuka: situs ini sepenuhnya statis.</li>
      </ul>`)}
    ${card('Catatan', 'Yang perlu diketahui',
      `<p>Angka bisa berubah saat BPS merilis pembaruan. Untuk angka paling mutakhir, kunjungi sumber aslinya. Situs ini dibuat sebagai ringkasan visual, bukan pengganti publikasi resmi.</p>`)}
  </div>
  ${card('Sumber data', 'Lembaga resmi yang angkanya dikutip',
    `<table class="tbl"><thead><tr><th>Lembaga</th><th>Alamat</th><th>Data yang dikutip</th></tr></thead><tbody>
    ${DATA.sumber.map((s) => `<tr><td>${s.nama}</td><td>${s.url}</td><td>${s.ket}</td></tr>`).join('')}
    </tbody></table>`)}
  <p class="src-note">Dibuat untuk kompetisi make.fun “Make the best national statistics site”. Situs statis, tanpa pelacak, tanpa permintaan jaringan.</p>`;
}

export function notFound() {
  return `${pageHead('Halaman tidak ditemukan', 'Tautan yang Anda buka tidak ada di situs ini.')}
  <p><a class="btn" href="#/">Kembali ke Beranda</a></p>`;
}
