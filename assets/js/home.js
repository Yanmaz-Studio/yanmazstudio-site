// Ana sayfa etkilesimleri: mobil menu, ust cubuk golgesi, belirme, manifesto kelimeleri,
// urun seridinin dikey kaydirmayla yatay kaymasi, SpeakTrek kelime dongusu.
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobil menu
const menu = document.getElementById('menu');
const menuAc = document.getElementById('menuAc');
const ustCubuk = document.querySelector('.ust');
// Ust cubuktaki bulaniklik (backdrop-filter) tam ekran menuyu cubugun icine hapsediyordu;
// menu acikken cubuga 'menu-acik' sinifi verilip bulaniklik kapatiliyor.
const menuAyarla = (acik) => {
  menu.classList.toggle('acik', acik);
  ustCubuk?.classList.toggle('menu-acik', acik);
  menuAc.setAttribute('aria-expanded', String(acik));
  document.body.style.overflow = acik ? 'hidden' : '';
};
menuAc?.addEventListener('click', () => menuAyarla(!menu.classList.contains('acik')));
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menuAyarla(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.classList.contains('acik')) menuAyarla(false); });

// Belirme
const belirler = document.querySelectorAll('.bolum-baslik, .urun-bilgi, .ilke, .iletisim-sol, .iletisim-form-kutu');
belirler.forEach((e) => e.classList.add('belir'));
const gozcu = new IntersectionObserver((girdiler) => {
  for (const g of girdiler) if (g.isIntersecting) { g.target.classList.add('gorunur'); gozcu.unobserve(g.target); }
}, { threshold: 0.15 });
belirler.forEach((e) => gozcu.observe(e));

// Manifesto: metni kelimelere bol (dil degisince yeniden)
const manifesto = document.getElementById('manifestoMetin');
function kelimele() {
  if (!manifesto) return;
  const metin = manifesto.textContent;
  manifesto.replaceChildren(...metin.split(/(\s+)/).map((p) => {
    if (/^\s+$/.test(p)) return document.createTextNode(p);
    const s = document.createElement('span');
    s.className = 'k';
    s.textContent = p;
    return s;
  }));
}
document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => setTimeout(() => { kelimele(); kaydirildi(); }, 0)));
setTimeout(kelimele, 0);

const ust = document.getElementById('ust');
const urunler = document.getElementById('urunler');
const serit = document.getElementById('urunSerit');
const ilerleme = document.getElementById('urunIlerleme');
const masaustu = matchMedia('(min-width: 821px)');

function kaydirildi() {
  const y = window.scrollY;
  ust?.classList.toggle('dolu', y > 30);
  const h = window.innerHeight;
  // Manifesto kelimeleri
  if (manifesto) {
    const r = manifesto.getBoundingClientRect();
    const oran = Math.min(1, Math.max(0, (h * 0.85 - r.top) / (r.height + h * 0.35)));
    const k = manifesto.querySelectorAll('.k');
    const sinir = Math.round(oran * k.length);
    k.forEach((s, i) => s.classList.toggle('yandi', azHareket || i < sinir));
  }
  // Urun seridi (sadece masaustu: mobilde parmakla yatay kaydirilir)
  if (urunler && serit && masaustu.matches) {
    const r = urunler.getBoundingClientRect();
    const yol = urunler.offsetHeight - h;
    const oran = Math.min(1, Math.max(0, -r.top / yol));
    const tasma = serit.scrollWidth - window.innerWidth;
    serit.style.transform = `translate3d(${-oran * Math.max(0, tasma)}px,0,0)`;
    if (ilerleme) ilerleme.style.width = `${oran * 100}%`;
  }
}
let bekliyor = false;
window.addEventListener('scroll', () => {
  if (bekliyor) return;
  bekliyor = true;
  requestAnimationFrame(() => { bekliyor = false; kaydirildi(); });
}, { passive: true });
window.addEventListener('resize', kaydirildi);
kaydirildi();

// Urun seridi oklari: masaustunde sayfayi kart kart kaydirir, mobilde seridi yatay kaydirir.
const geriOk = document.getElementById('seritGeri');
const ileriOk = document.getElementById('seritIleri');
const kartlar = serit ? serit.querySelectorAll('.urun-kart') : [];
function seritOrani() {
  if (!serit) return 0;
  if (masaustu.matches) {
    const yol = urunler.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -urunler.getBoundingClientRect().top / yol));
  }
  const tasma = serit.scrollWidth - serit.clientWidth;
  return tasma > 0 ? serit.scrollLeft / tasma : 0;
}
function oklariGuncelle() {
  if (!geriOk || !ileriOk) return;
  const o = seritOrani();
  geriOk.disabled = o <= 0.01;
  ileriOk.disabled = o >= 0.99;
}
function seritKaydir(yon) {
  if (!serit || kartlar.length < 2) return;
  ileriOk?.classList.remove('durt');
  const adim = 1 / (kartlar.length - 1);
  if (masaustu.matches) {
    const hedef = Math.min(1, Math.max(0, (Math.round(seritOrani() / adim) + yon) * adim));
    const yol = urunler.offsetHeight - window.innerHeight;
    const top = Math.round(urunler.offsetTop + hedef * yol + 1);
    window.scrollTo({ top, behavior: azHareket ? 'auto' : 'smooth' });
    // Yumusak kaydirma bazen yarida kalir: hedefe varilmadiysa dogrudan git.
    setTimeout(() => { if (Math.abs(window.scrollY - top) > 4) window.scrollTo(0, top); oklariGuncelle(); }, 900);
  } else {
    // Ortadaki karti bul, bir yandakini ortala (scroll-snap ile cakismasin diye tam hedefe gidilir).
    const sr = serit.getBoundingClientRect();
    const orta = sr.left + sr.width / 2;
    let simdiki = 0, enYakin = Infinity;
    kartlar.forEach((k, i) => { const r = k.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - orta); if (d < enYakin) { enYakin = d; simdiki = i; } });
    const hedefKart = kartlar[Math.min(kartlar.length - 1, Math.max(0, simdiki + yon))];
    const kr = hedefKart.getBoundingClientRect();
    const sol = Math.round(Math.min(serit.scrollWidth - serit.clientWidth, Math.max(0, serit.scrollLeft + (kr.left - sr.left) - (sr.width - kr.width) / 2)));
    serit.scrollTo({ left: sol, behavior: azHareket ? 'auto' : 'smooth' });
    setTimeout(() => { if (Math.abs(serit.scrollLeft - sol) > 4) serit.scrollLeft = sol; oklariGuncelle(); }, 900);
  }
}
geriOk?.addEventListener('click', () => seritKaydir(-1));
ileriOk?.addEventListener('click', () => seritKaydir(1));
if (!azHareket) ileriOk?.classList.add('durt');
serit?.addEventListener('scroll', () => { ileriOk?.classList.remove('durt'); oklariGuncelle(); }, { passive: true });
window.addEventListener('scroll', oklariGuncelle, { passive: true });
window.addEventListener('resize', oklariGuncelle);
oklariGuncelle();

// SpeakTrek maketi: kelime dongusu
const kelimeler = [['die Reise', 'EN → DE'], ['el viaje', 'EN → ES'], ['yolculuk', 'EN → TR']];
const ornek = document.getElementById('ornekKelime');
let ks = 0;
if (ornek && !azHareket) {
  setInterval(() => {
    ks = (ks + 1) % kelimeler.length;
    ornek.textContent = kelimeler[ks][0];
    ornek.previousElementSibling.textContent = kelimeler[ks][1];
  }, 2600);
}
