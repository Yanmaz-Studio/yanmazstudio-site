const translations = {
  en: {
    nav_projects: "Projects",
    nav_capabilities: "Capabilities",
    nav_contact: "Contact",
    hero_eyebrow: "Independent Web & Mobile Studio",
    hero_title: "Crafting fast, interactive digital products.",
    hero_desc: "We design and engineer modern web applications, cross-platform mobile tools, and spatial interfaces built for clarity and speed.",
    hero_cta_primary: "Explore Work",
    hero_cta_secondary: "Start a Conversation",
    stage_hint: "Drag to rotate · Scroll to zoom",
    projects_eyebrow: "Selected Work",
    projects_title: "Products built in-house",
    project_spektrek_desc: "A multi-language exchange platform where people learn different languages mutually through structured practice and real-time interaction.",
    project_georehber_desc: "Interactive geographic utilities, spatial analysis workflows, and fast browser-based tools engineered for clean data visualization.",
    cap_eyebrow: "What We Do",
    cap_title: "Focused engineering & design",
    cap_1_title: "Web Applications",
    cap_1_desc: "Responsive, modular web interfaces with lightweight 3D integration and sub-second load performance.",
    cap_2_title: "Mobile Apps",
    cap_2_desc: "End-to-end Android and cross-platform product development published and maintained on Google Play.",
    cap_3_title: "Spatial & Data Tools",
    cap_3_desc: "Custom mapping interfaces, remote-sensing pipelines, and interactive data utilities.",
    contact_eyebrow: "Contact",
    contact_title: "Get in touch",
    contact_desc: "Have a project or collaboration in mind? Send a message directly to iletisim@yanmazstudio.com.",
    form_name: "Name",
    form_email: "Email",
    form_message: "Message",
    form_submit: "Send Message",
    form_sending: "Sending...",
    form_success: "Message sent. We will get back to you shortly.",
    form_error: "Could not send automatically. Opening your email client...",
    form_cooldown: "Please wait a moment before sending another message."
  },
  tr: {
    nav_projects: "Projeler",
    nav_capabilities: "Yetenekler",
    nav_contact: "İletişim",
    hero_eyebrow: "Bağımsız Web & Mobil Stüdyo",
    hero_title: "Hızlı ve etkileşimli dijital ürünler geliştiriyoruz.",
    hero_desc: "Netlik ve hız odaklı modern web uygulamaları, mobil ürünler ve mekansal arayüzler tasarlayıp geliştiriyoruz.",
    hero_cta_primary: "Projeleri İncele",
    hero_cta_secondary: "İletişime Geç",
    stage_hint: "Döndürmek için sürükle · Yakınlaştırmak için kaydır",
    projects_eyebrow: "Seçili İşler",
    projects_title: "Geliştirdiğimiz ürünler",
    project_spektrek_desc: "Kullanıcıların farklı dilleri birbirleriyle karşılıklı olarak pratik yaparak öğrenebildiği çok dilli dil öğrenme platformu.",
    project_georehber_desc: "Temiz veri görselleştirme için geliştirilmiş etkileşimli coğrafi araçlar, mekansal analiz akışları ve hızlı web uygulamaları.",
    cap_eyebrow: "Neler Yapıyoruz",
    cap_title: "Odaklı mühendislik ve tasarım",
    cap_1_title: "Web Uygulamaları",
    cap_1_desc: "Hafif 3D entegrasyonuna ve yüksek yükleme hızına sahip duyarlı, modüler web arayüzleri.",
    cap_2_title: "Mobil Uygulamalar",
    cap_2_desc: "Google Play üzerinde yayınlanan ve sürdürülen uçtan uca Android ve çok platformlu ürün geliştirme.",
    cap_3_title: "Mekansal ve Veri Araçları",
    cap_3_desc: "Özel harita arayüzleri, uzaktan algılama iş akışları ve etkileşimli veri araçları.",
    contact_eyebrow: "İletişim",
    contact_title: "Bize ulaşın",
    contact_desc: "Aklınızda bir proje veya iş birliği mi var? Doğrudan iletisim@yanmazstudio.com adresine mesaj gönderin.",
    form_name: "Adınız",
    form_email: "E-posta",
    form_message: "Mesajınız",
    form_submit: "Mesaj Gönder",
    form_sending: "Gönderiliyor...",
    form_success: "Mesajınız iletildi. En kısa sürede dönüş yapacağız.",
    form_error: "Otomatik gönderilemedi. E-posta uygulamanız açılıyor...",
    form_cooldown: "Yeni bir mesaj göndermeden önce lütfen kısa bir süre bekleyin."
  }
};

let currentLang = localStorage.getItem("ys_lang") || "en";

export function t(key) {
  return translations[currentLang]?.[key] || translations.en[key] || key;
}

export function applyLanguage(lang) {
  currentLang = lang === "tr" ? "tr" : "en";
  localStorage.setItem("ys_lang", currentLang);
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (translations[currentLang][key]) {
      el.textContent = translations[currentLang][key];
    }
  });

  const toggleBtn = document.getElementById("lang-toggle");
  if (toggleBtn) {
    toggleBtn.textContent = currentLang === "en" ? "TR" : "EN";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyLanguage(currentLang);

  const toggleBtn = document.getElementById("lang-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      applyLanguage(currentLang === "en" ? "tr" : "en");
    });
  }
});
