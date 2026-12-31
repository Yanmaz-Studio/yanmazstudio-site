# 3D gezegen

Ana sayfanın üstündeki gezegenin kaynağı. Çıktısı `assets/js/gezegen3d.js`; o dosya elle düzenlenmez.

    npm install
    npm run build

Sahnenin görünüşü değişirse açılış resimleri de yenilenir (`assets/img/gezegen/acilis-*.avif`, 3D gelene kadar görünen kare).
Tarayıcı konsolunda `YS_GEZEGEN.afis(480, -1.3, 2.1, -1.1, 2.8)` geniş ekranın, telefon boyutunda
`YS_GEZEGEN.afis(440, -1.15, 1.15, .2, 2.8)` dar ekranın ham noktalarını verir (alttan üste, çarpılmış saydamlık).

- `modeller.js`: oteller, ağaçlar, minibüs (Lobby Rush sembollerinin sadeleştirilmiş hâli)
- `gezegen.js`: sahne, ışık, gündüz-gece geçişi
