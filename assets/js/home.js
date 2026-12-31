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

// Giristeki gezegen: once ayni sahnenin resmi gorunur, 3D hali arkada kurulup yerine gecer.
// Veri tasarrufu aciksa ya da WebGL yoksa resim kalir.
const giris = document.getElementById('giris');
if (giris && !navigator.connection?.saveData) {
  const ucBoyut = () => import('./gezegen3d.js').then((m) => m.baslat(giris)).then((d) => { window.YS_GEZEGEN = d; }).catch(() => {});
  // Ilk cizimi bekletmesin
  requestAnimationFrame(() => setTimeout(ucBoyut, 0));
}
