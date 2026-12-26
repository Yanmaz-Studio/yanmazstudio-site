const DICT = {
  en: {
    "nav.products": "Products",
    "nav.approach": "Approach",
    "nav.support": "Support",
    "nav.contact": "Contact",
    "hero.badge": "Independent App & Game Studio",
    "hero.title": "Crafting intelligent apps and tactile 3D worlds.",
    "hero.subtitle": "We build AI-assisted multilingual learning tools and responsive arcade simulations engineered for speed, clarity, and daily utility.",
    "hero.ctaPrimary": "Explore Studio Work",
    "hero.ctaSecondary": "Get in Touch",
    "hero.m1": "Core Focus",
    "hero.m2": "Fluid Native Feel",
    "hero.m3": "Cross-Platform",
    "products.kicker": "STUDIO LINEUP",
    "products.title": "Products built with precision",
    "products.subtitle": "Interactive previews of our flagship applications in active development.",
    "products.statusDev": "In Development",
    "products.supportLink": "Support",
    "products.privacyLink": "Privacy →",
    "products.speaktrek.cat": "Multilingual AI Learning",
    "products.speaktrek.desc": "Learn any language through another language you already speak. Powered by adaptive AI conversation scenarios, instant corrections, and cross-lingual practice loops.",
    "products.speaktrek.widgetTitle": "LIVE LANGUAGE BRIDGE",
    "products.lobby.cat": "3D Arcade Simulation",
    "products.lobby.desc": "Build and scale a bustling 3D hotel from a single lobby desk. Check in guests, clean suites, hire staff, and unlock upper floors in a crisp, tactile arcade loop.",
    "products.lobby.widgetTitle": "HOTEL EXPANSION LOOP",
    "products.lobby.upgradeBtn": "+ Upgrade Floor",
    "products.lobby.statFloor": "Floors",
    "products.lobby.statStaff": "Staff",
    "products.lobby.statRating": "Rating",
    "approach.kicker": "ENGINEERING & DESIGN",
    "approach.title": "How we craft software",
    "approach.p1.title": "Performance Without Compromise",
    "approach.p1.desc": "Lightweight memory footprints, instant cold starts, and smooth 60fps interaction across both entry-level and flagship devices.",
    "approach.p2.title": "Purposeful AI Architecture",
    "approach.p2.desc": "AI is integrated where it unlocks real utility—such as cross-language dialogue coaching—paired with deterministic fallback rules.",
    "approach.p3.title": "Privacy by Default",
    "approach.p3.desc": "Zero personal data resale, encrypted transport, and clear self-service account deletion options built directly into our workflow.",
    "contact.kicker": "CONTACT & SUPPORT",
    "contact.title": "Direct Studio Inbox",
    "contact.desc": "Need help with SpeakTrek Learn or Lobby Rush, store verification, or business inquiries? Send a message directly to our inbox.",
    "contact.directLabel": "OFFICIAL EMAIL",
    "contact.copyBtn": "Copy",
    "contact.note1": "Average response time: 24–48 hours",
    "contact.note2": "Account & data deletion completed within 14 business days",
    "contact.form.topicLabel": "Topic",
    "contact.form.t1": "SpeakTrek Learn",
    "contact.form.t2": "Lobby Rush",
    "contact.form.t3": "Privacy & Data",
    "contact.form.t4": "General / Store",
    "contact.form.nameLabel": "Your Name",
    "contact.form.emailLabel": "Email Address",
    "contact.form.msgLabel": "Message",
    "contact.form.submitBtn": "Send Message",
    "contact.success.title": "Message Delivered",
    "contact.success.desc": "Thank you for reaching out. Your message has been sent to iletisim@yanmazstudio.com and we will respond shortly.",
    "contact.success.newBtn": "Send Another Message",
    "support.kicker": "HELP CENTER",
    "support.title": "App Support & Frequently Asked Questions",
    "support.subtitle": "Find quick answers for SpeakTrek Learn, Lobby Rush (Otelcim) and Finansım, manage account data, or report a technical issue.",
    "support.fAll": "All Products",
    "support.fSpeaktrek": "SpeakTrek Learn",
    "support.fLobby": "Lobby Rush (Otelcim)",
    "support.fAccount": "Account & Data",
    "support.q1.q": "How does cross-language learning work in SpeakTrek Learn?",
    "support.q1.a": "SpeakTrek Learn allows you to choose any base language you already know and practice a target language through structured AI dialogue scenarios, vocabulary bridges, and real-time feedback.",
    "support.q2.q": "Can I sync my learning progress across multiple devices?",
    "support.q2.a": "Your progress is stored locally on your device by default. If you create an optional account in the app, your progress is securely synced to our cloud server so you can continue on another device.",
    "support.q3.q": "My game progress in Lobby Rush didn't restore after reinstalling. What should I do?",
    "support.q3.a": "Offline guest progress is stored locally on your device and removed when the app is uninstalled. If you linked a cloud profile or Google Play Games / Game Center account, sign back in from Settings → Restore Progress.",
    "support.q4.q": "How do I report a bug or performance issue in Lobby Rush?",
    "support.q4.a": "Please send your device model, OS version, and a short description of the issue via our contact form or email iletisim@yanmazstudio.com so we can reproduce and fix it in the next patch.",
    "support.q5.q": "How do I permanently delete my account and personal data?",
    "support.q5.a": "Send an email to iletisim@yanmazstudio.com with the subject 'Data Deletion Request', specifying the app name (SpeakTrek Learn, Lobby Rush or Finansım) and your registered email address. All server-side records are permanently deleted within 14 business days.",
    "support.q6.q": "Where does Finansım keep my records?",
    "support.q6.a": "If you use it without an account, your records stay on your device. If you sign in with Google and turn on backup, a copy is kept on our server so you can sync your devices. Anything you share in the Home area is also on the server.",
    "support.q7.q": "Does Finansım connect to my bank?",
    "support.q7.a": "No. You enter the records yourself. Finansım does not connect to your bank account and never asks for a card number or bank password.",
    "support.ctaTitle": "Still need assistance?",
    "support.ctaDesc": "Reach our studio team directly and we will get back to you within 24–48 hours.",
    "support.ctaBtn": "Open Contact Form",
    "footer.privacy": "Privacy Policy",
    "footer.deletion": "Data Deletion",
    "footer.support": "Help Center",
    "legal.kicker": "LEGAL & STORE COMPLIANCE",
    "legal.title": "Privacy Policy",
    "legal.updated": "Last updated: December 15, 2026 • Yanmaz Studio",
    "legal.intro": "This policy covers the apps developed by Yanmaz Studio (SpeakTrek Learn and Lobby Rush / Otelcim).",
    "legal.s1.title": "Information we collect",
    "legal.s1.li1": "Data stored on your device: game progress, settings, and learning progress are stored on your device.",
    "legal.s1.li2": "Account information: if you create an account in an app, your email address and progress may be stored on a secure server to provide the service.",
    "legal.s1.li3": "Notifications: if you allow notifications, the technical information needed to send reminders is used.",
    "legal.s2.title": "How we use information",
    "legal.s2.p1": "We use information only to run the apps, save your progress, and improve the apps. All data transmitted between our apps and servers is encrypted in transit (HTTPS/TLS). We do not sell your personal data or share it with third parties for advertising.",
    "legal.s3.title": "Third-party services",
    "legal.s3.p1": "The apps may use trusted service providers for hosting and data storage. These providers process data only to provide the service under strict security standards.",
    "legal.s4.title": "Children's privacy",
    "legal.s4.p1": "Our apps do not knowingly collect personal data from children under 13.",
    "legal.s5.title": "Deleting your data",
    "legal.s5.p1": "To request permanent deletion of your account and server-stored data without installing the app, email iletisim@yanmazstudio.com with the subject 'Data Deletion Request' along with the app name and your registered email address. Eligible data is permanently deleted within 14 business days. Data stored locally on your device is removed immediately when you uninstall the app.",
    "legal.s6.title": "Changes",
    "legal.s6.p1": "We may update this policy. The current version is always on this page.",
    "legal.s7.title": "Contact"
  },
  tr: {
    "nav.products": "Ürünler",
    "nav.approach": "Yaklaşım",
    "nav.support": "Destek",
    "nav.contact": "İletişim",
    "hero.badge": "Bağımsız Uygulama & Oyun Stüdyosu",
    "hero.title": "Akıllı uygulamalar ve akıcı 3D dünyalar geliştiriyoruz.",
    "hero.subtitle": "Hız, sadelik ve günlük kullanım faydası odağında yapay zekâ destekli çok dilli öğrenme araçları ve modern arcade simülasyonlar üretiyoruz.",
    "hero.ctaPrimary": "Ürünleri İncele",
    "hero.ctaSecondary": "İletişime Geç",
    "hero.m1": "Ana Odak",
    "hero.m2": "Akıcı Deneyim",
    "hero.m3": "Çoklu Platform",
    "products.kicker": "STÜDYO ÜRÜNLERİ",
    "products.title": "Özenle geliştirilen uygulamalar",
    "products.subtitle": "Aktif geliştirme sürecindeki amiral gemisi ürünlerimizin etkileşimli önizlemeleri.",
    "products.statusDev": "Geliştiriliyor",
    "products.supportLink": "Destek",
    "products.privacyLink": "Gizlilik →",
    "products.speaktrek.cat": "Çok Dilli Yapay Zekâ Öğrenimi",
    "products.speaktrek.desc": "Bildiğiniz herhangi bir dil üzerinden hedeflediğiniz dili öğrenin. Uyarlanabilir yapay zekâ diyalog senaryoları, anlık düzeltmeler ve diller arası pratik döngüleriyle desteklenir.",
    "products.speaktrek.widgetTitle": "CANLI DİL KÖPRÜSÜ",
    "products.lobby.cat": "3D Arcade Simülasyon",
    "products.lobby.desc": "Tek bir resepsiyon masasından başlayarak büyük bir 3D otel kurun ve büyütün. Misafirleri karşılayın, odaları hazırlayın, personel alın ve üst katların kilidini açın.",
    "products.lobby.widgetTitle": "OTEL GELİŞİM DÖNGÜSÜ",
    "products.lobby.upgradeBtn": "+ Kat Yükselt",
    "products.lobby.statFloor": "Katlar",
    "products.lobby.statStaff": "Personel",
    "products.lobby.statRating": "Puan",
    "approach.kicker": "MÜHENDİSLİK & TASARIM",
    "approach.title": "Nasıl geliştiriyoruz",
    "approach.p1.title": "Ödünsüz Performans",
    "approach.p1.desc": "Giriş seviyesi cihazlardan amiral gemilerine kadar düşük bellek tüketimi, anında açılış ve akıcı 60fps etkileşim.",
    "approach.p2.title": "Amaca Yönelik Yapay Zekâ",
    "approach.p2.desc": "Yapay zekâyı süs olarak değil, diller arası diyalog koçluğu gibi gerçek fayda sağladığı noktalarda deterministik kurallarla birlikte kullanıyoruz.",
    "approach.p3.title": "Varsayılan Olarak Gizlilik",
    "approach.p3.desc": "Kişisel verilerin satılmaması, şifreli veri iletimi ve doğrudan erişilebilen hesap/veri silme süreçleri.",
    "contact.kicker": "İLETİŞİM & DESTEK",
    "contact.title": "Doğrudan Stüdyo İletişimi",
    "contact.desc": "SpeakTrek Learn veya Lobby Rush desteği, mağaza doğrulama süreçleri ya da iş birlikleri için doğrudan mesaj gönderebilirsiniz.",
    "contact.directLabel": "RESMİ E-POSTA",
    "contact.copyBtn": "Kopyala",
    "contact.note1": "Ortalama yanıt süresi: 24–48 saat",
    "contact.note2": "Hesap ve veri silme talepleri 14 iş günü içinde tamamlanır",
    "contact.form.topicLabel": "Konu",
    "contact.form.t1": "SpeakTrek Learn",
    "contact.form.t2": "Lobby Rush (Otelcim)",
    "contact.form.t3": "Gizlilik & Veri",
    "contact.form.t4": "Genel / Mağaza",
    "contact.form.nameLabel": "Adınız",
    "contact.form.emailLabel": "E-posta Adresiniz",
    "contact.form.msgLabel": "Mesajınız",
    "contact.form.submitBtn": "Mesajı Gönder",
    "contact.success.title": "Mesajınız İletildi",
    "contact.success.desc": "İletişime geçtiğiniz için teşekkürler. Mesajınız iletisim@yanmazstudio.com adresine ulaştı, en kısa sürede dönüş yapacağız.",
    "contact.success.newBtn": "Yeni Mesaj Gönder",
    "support.kicker": "YARDIM MERKEZİ",
    "support.title": "Uygulama Desteği ve Sıkça Sorulan Sorular",
    "support.subtitle": "SpeakTrek Learn, Lobby Rush (Otelcim) ve Finansım hakkında hızlı yanıtlar bulun, hesap verilerinizi yönetin veya teknik sorun bildirin.",
    "support.fAll": "Tüm Ürünler",
    "support.fSpeaktrek": "SpeakTrek Learn",
    "support.fLobby": "Lobby Rush (Otelcim)",
    "support.fAccount": "Hesap & Veri",
    "support.q1.q": "SpeakTrek Learn'de diller arası öğrenme nasıl çalışır?",
    "support.q1.a": "SpeakTrek Learn, halihazırda bildiğiniz bir dili temel alarak hedeflediğiniz dili yapılandırılmış yapay zekâ diyalog senaryoları, kelime köprüleri ve anlık geri bildirimlerle pratik etmenizi sağlar.",
    "support.q2.q": "Öğrenme ilerlememi farklı cihazlarda eşitleyebilir miyim?",
    "support.q2.a": "İlerlemeniz varsayılan olarak cihazınızda saklanır. Uygulama içinde isteğe bağlı bir hesap oluşturursanız ilerlemeniz güvenli sunucumuzda eşitlenir ve başka bir cihazdan devam edebilirsiniz.",
    "support.q3.q": "Lobby Rush'ı silip tekrar yüklediğimde oyun ilerlemem geri gelmedi, ne yapmalıyım?",
    "support.q3.a": "Çevrimdışı misafir ilerlemesi cihazınızda tutulur ve uygulama kaldırıldığında silinir. Bulut profili veya Google Play Oyunlar / Game Center hesabı bağladıysanız Ayarlar → İlerlemeyi Geri Yükle bölümünden tekrar giriş yapabilirsiniz.",
    "support.q4.q": "Lobby Rush'ta bir hatayı veya performans sorununu nasıl bildirebilirim?",
    "support.q4.a": "Cihaz modelinizi, işletim sistemi sürümünüzü ve sorunun kısa açıklamasını iletişim formumuz üzerinden veya iletisim@yanmazstudio.com adresine iletebilirsiniz.",
    "support.q5.q": "Hesabımı ve kişisel verilerimi kalıcı olarak nasıl silebilirim?",
    "support.q5.a": "iletisim@yanmazstudio.com adresine 'Veri Silme Talebi' konu başlığıyla uygulama adını (SpeakTrek Learn, Lobby Rush veya Finansım) ve kayıtlı e-posta adresinizi göndermeniz yeterlidir. Sunucudaki tüm kayıtlar 14 iş günü içinde kalıcı olarak silinir.",
    "support.q6.q": "Finansım kayıtlarımı nerede saklar?",
    "support.q6.a": "Hesap açmadan kullanırsanız kayıtlarınız cihazınızda kalır. Google ile giriş yapıp yedeklemeyi açarsanız, cihazlarınız arasında eşitlemek için bir kopyası sunucumuzda tutulur. Ev alanında paylaştıklarınız da sunucudadır.",
    "support.q7.q": "Finansım banka hesabıma bağlanır mı?",
    "support.q7.a": "Hayır. Kayıtları siz girersiniz. Finansım banka hesabınıza bağlanmaz, kart numarası veya banka şifresi istemez.",
    "support.ctaTitle": "Hâlâ yardıma mı ihtiyacınız var?",
    "support.ctaDesc": "Stüdyo ekibimize doğrudan ulaşın, 24–48 saat içinde dönüş yapalım.",
    "support.ctaBtn": "İletişim Formunu Aç",
    "footer.privacy": "Gizlilik Politikası",
    "footer.deletion": "Veri Silme",
    "footer.support": "Yardım Merkezi",
    "legal.kicker": "YASAL & MAĞAZA UYUMLULUĞU",
    "legal.title": "Gizlilik Politikası",
    "legal.updated": "Son güncelleme: 15 Aralık 2026 • Yanmaz Studio",
    "legal.intro": "Bu politika, Yanmaz Studio tarafından geliştirilen uygulamaları (SpeakTrek Learn ve Lobby Rush / Otelcim) kapsar.",
    "legal.s1.title": "Topladığımız bilgiler",
    "legal.s1.li1": "Cihazda saklanan veriler: Oyun ilerlemesi, ayarlar ve öğrenme ilerlemesi gibi bilgiler cihazınızda saklanır.",
    "legal.s1.li2": "Hesap bilgileri: Bir uygulamada hesap oluşturursanız e-posta adresiniz ve ilerlemeniz, hizmeti sunmak için güvenli bir sunucuda saklanabilir.",
    "legal.s1.li3": "Bildirimler: Bildirimlere izin verirseniz, size hatırlatma göndermek için gereken teknik bilgiler kullanılır.",
    "legal.s2.title": "Bilgileri nasıl kullanıyoruz",
    "legal.s2.p1": "Bilgileri yalnızca uygulamaları çalıştırmak, ilerlemenizi kaydetmek ve uygulamaları geliştirmek için kullanırız. Uygulamalar ile sunucular arasındaki tüm veri aktarımı şifrelenir (HTTPS/TLS). Kişisel verilerinizi satmayız ve reklam amacıyla üçüncü taraflarla paylaşmayız.",
    "legal.s3.title": "Üçüncü taraf hizmetler",
    "legal.s3.p1": "Uygulamalar, barındırma ve veri saklama için güvenilir hizmet sağlayıcılar kullanabilir. Bu sağlayıcılar verileri yalnızca hizmeti sunmak için işler.",
    "legal.s4.title": "Çocukların gizliliği",
    "legal.s4.p1": "Uygulamalarımız 13 yaşın altındaki çocuklardan bilerek kişisel veri toplamaz.",
    "legal.s5.title": "Verilerinizi silme",
    "legal.s5.p1": "Uygulamayı yüklemeden hesabınızın ve sunucuda saklanan verilerinizin kalıcı olarak silinmesini istiyorsanız, uygulama adını ve kayıtlı e-posta adresinizi belirterek iletisim@yanmazstudio.com adresine 'Veri Silme Talebi' başlığıyla yazabilirsiniz. Uygun veriler 14 iş günü içinde kalıcı olarak silinir. Cihazda saklanan veriler uygulamayı kaldırdığınızda silinir.",
    "legal.s6.title": "Değişiklikler",
    "legal.s6.p1": "Bu politikayı güncelleyebiliriz. Güncel sürüm her zaman bu sayfada yer alır.",
    "legal.s7.title": "İletişim"
  }
};

export function getLang() {
  return localStorage.getItem('ys_lang') === 'tr' ? 'tr' : 'en';
}

export function applyLanguage(lang) {
  const activeLang = lang === 'tr' ? 'tr' : 'en';
  localStorage.setItem('ys_lang', activeLang);
  document.documentElement.lang = activeLang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const ek = window.YS_EK_SOZLUK && window.YS_EK_SOZLUK[activeLang];
    const metin = (ek && ek[key]) || (DICT[activeLang] && DICT[activeLang][key]);
    if (metin) el.textContent = metin;
  });
  // Yer tutucu metinler (placeholder) icin data-i18n-ph
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    const key = el.getAttribute('data-i18n-ph');
    const ek = window.YS_EK_SOZLUK && window.YS_EK_SOZLUK[activeLang];
    const metin = (ek && ek[key]) || (DICT[activeLang] && DICT[activeLang][key]);
    if (metin) el.setAttribute('placeholder', metin);
  });

  // Gorsel aciklamalari icin data-i18n-alt
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const metin = window.YS_EK_SOZLUK?.[activeLang]?.[el.getAttribute('data-i18n-alt')];
    if (metin) el.setAttribute('alt', metin);
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === activeLang);
  });
  window.YS_CURRENT_LANG = activeLang;
}

document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(getLang());

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-lang'));
    });
  });
});
