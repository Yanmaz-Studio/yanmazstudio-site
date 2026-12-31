// Ana sayfa etkilesimleri: mobil menu, ust cubuk, giristeki gezegen.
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

// Ust cubuk: giristen sonra dolu zemin
const ust = document.getElementById('ust');
const kaydirildi = () => ust?.classList.toggle('dolu', window.scrollY > 30);
window.addEventListener('scroll', kaydirildi, { passive: true });
kaydirildi();

// Gezegen: bes otel ve aralarinda agac, cicek. Aci derece cinsinden.
const gezegen = document.getElementById('gezegen');
if (gezegen) {
  const koy = (ad, aci, sinif) => {
    const i = new Image();
    i.src = `assets/img/gezegen/${ad}.webp`;
    i.alt = '';
    i.className = sinif;
    i.style.setProperty('--aci', `${aci}deg`);
    gezegen.append(i);
  };
  for (let n = 0; n < 5; n++) {
    const a = n * 72 - 32;
    koy(`otel${n + 1}`, a, 'bina');
    koy('palmiye', a + 17, 'sus');
    koy('cicek', a + 30, 'sus');
    koy('palmiye', a + 45, 'sus');
    koy('cicek', a + 56, 'sus');
  }
  // 3D hali sayfa acildiktan sonra arkadan gelir; veri tasarrufu aciksa ya da WebGL yoksa bu iki boyutlu hal kalir
  const ucBoyut = () => import('./gezegen3d.js').then((m) => m.baslat(document.getElementById('giris'))).then((d) => { window.YS_GEZEGEN = d; }).catch(() => {});
  if (!navigator.connection?.saveData) {
    if (document.readyState === 'complete') ucBoyut(); else addEventListener('load', ucBoyut, { once: true });
  }
  // Ekranda degilken donmesin
  const giris = document.getElementById('giris');
  new IntersectionObserver(([g]) => giris.classList.toggle('dur', !g.isIntersecting)).observe(giris);
}
