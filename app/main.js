// Router hash + bootstrap. Rute: #/ #/penduduk #/ekonomi #/kesehatan
// #/pendidikan #/provinsi #/tentang. window.__shotReady menandai halaman siap
// difoto oleh skrip screenshot.
import { home, penduduk, ekonomi, kesehatan, pendidikan, provinsi, bindProvinsi, tentang, notFound } from './views.js';

const app = document.getElementById('app');
const navLinks = document.querySelectorAll('nav a');

const routes = {
  '': home,
  'penduduk': penduduk,
  'ekonomi': ekonomi,
  'kesehatan': kesehatan,
  'pendidikan': pendidikan,
  'provinsi': provinsi,
  'tentang': tentang,
};

const titles = {
  '': 'Indonesia dalam Angka — Statistik Nasional',
  'penduduk': 'Penduduk | Indonesia dalam Angka',
  'ekonomi': 'Ekonomi | Indonesia dalam Angka',
  'kesehatan': 'Kesehatan | Indonesia dalam Angka',
  'pendidikan': 'Pendidikan | Indonesia dalam Angka',
  'provinsi': '38 Provinsi | Indonesia dalam Angka',
  'tentang': 'Tentang & Sumber | Indonesia dalam Angka',
};

function render() {
  window.__shotReady = false;
  const route = location.hash.replace(/^#\/?/, '').split('/')[0];
  const view = routes[route] ?? null;
  document.title = titles[route] ?? 'Indonesia dalam Angka';
  app.innerHTML = view ? view() : notFound();
  navLinks.forEach((a) => {
    const r = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('active', r === route);
    a.setAttribute('aria-current', r === route ? 'page' : 'false');
  });
  if (route === 'provinsi') bindProvinsi();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
