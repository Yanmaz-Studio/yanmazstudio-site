(function () {
  const DEFAULT_LANG = 'en';
  let currentLang = localStorage.getItem('ys_lang') || DEFAULT_LANG;

  function getNestedValue(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  async function loadLanguage(lang) {
    try {
      const response = await fetch(`assets/locales/${lang}.json`);
      if (!response.ok) return;
      const translations = await response.json();

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const value = getNestedValue(translations, key);
        if (value) {
          el.textContent = value;
        }
      });

      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        const value = getNestedValue(translations, key);
        if (value) {
          el.setAttribute('placeholder', value);
        }
      });

      document.documentElement.lang = lang;
      localStorage.setItem('ys_lang', lang);
      currentLang = lang;
      window.YS_CURRENT_LANG = lang;

      document.querySelectorAll('.lang-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
      });
    } catch (err) {
      console.error('Language load error:', err);
    }
  }

  window.YS_CURRENT_LANG = currentLang;

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-lang');
        if (selected !== currentLang) {
          loadLanguage(selected);
        }
      });
    });

    if (currentLang !== DEFAULT_LANG) {
      loadLanguage(currentLang);
    }
  });
})();
