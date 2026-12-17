// Ana sayfa etkilesimleri: mobil menu, ust cubuk golgesi, belirme, manifesto kelimeleri,
// urun seridinin dikey kaydirmayla yatay kaymasi, SpeakTrek kelime dongusu.
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobil menu
const menu = document.getElementById('menu');
const menuAc = document.getElementById('menuAc');
menuAc?.addEventListener('click', () => {
  const acik = menu.classList.toggle('acik');
  menuAc.setAttribute('aria-expanded', String(acik));
  document.body.style.overflow = acik ? 'hidden' : '';
});
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  menu.classList.remove('acik');
  menuAc.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}));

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
