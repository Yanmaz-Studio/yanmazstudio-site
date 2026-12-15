(function () {
  const API_ENDPOINT = 'https://api.yanmazstudio.com/api/contact';

  const MESSAGES = {
    en: {
      invalidName: 'Please enter your name (2–60 characters).',
      invalidEmail: 'Please enter a valid email address.',
      invalidMessage: 'Please write at least 15 characters (maximum 1500).',
      tooFast: 'Please take a moment before submitting the form.',
      rateLimit: 'Too many requests. Please try again later.',
      networkError: 'Connection failed. You can reach us directly at iletisim@yanmazstudio.com.',
      copied: 'Copied'
    },
    tr: {
      invalidName: 'Lütfen adınızı girin (2–60 karakter).',
      invalidEmail: 'Lütfen geçerli bir e-posta adresi girin.',
      invalidMessage: 'Lütfen en az 15 karakter yazın (en fazla 1500).',
      tooFast: 'Lütfen formu göndermeden önce birkaç saniye bekleyin.',
      rateLimit: 'Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin.',
      networkError: 'Bağlantı kurulamadı. Doğrudan iletisim@yanmazstudio.com adresine yazabilirsiniz.',
      copied: 'Kopyalandı'
    }
  };

  function getMsg(key) {
    const lang = window.YS_CURRENT_LANG || 'en';
    return (MESSAGES[lang] && MESSAGES[lang][key]) || MESSAGES.en[key];
  }

  document.addEventListener('DOMContentLoaded', () => {
    const pageLoadedAt = Date.now();
    const form = document.getElementById('contactForm');
    const successBox = document.getElementById('contactSuccess');
    const resetBtn = document.getElementById('resetFormBtn');
    const feedback = document.getElementById('formFeedback');
    const submitBtn = document.getElementById('submitBtn');
    const messageInput = document.getElementById('messageInput');
    const charCount = document.getElementById('charCount');
    const copyBtn = document.getElementById('copyEmailBtn');

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText('iletisim@yanmazstudio.com');
          const labelSpan = copyBtn.querySelector('span');
          const originalText = labelSpan.textContent;
          labelSpan.textContent = getMsg('copied');
          setTimeout(() => {
            labelSpan.textContent = originalText;
          }, 2000);
        } catch (err) {
          console.error('Copy failed:', err);
        }
      });
    }

    if (messageInput && charCount) {
      messageInput.addEventListener('input', () => {
        charCount.textContent = messageInput.value.length;
      });
    }

    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedback.textContent = '';
      feedback.className = 'form-feedback';

      const honeypot = document.getElementById('website').value.trim();
      const topic = document.getElementById('topicInput').value.trim();
      const name = document.getElementById('nameInput').value.trim();
      const email = document.getElementById('emailInput').value.trim();
      const message = messageInput.value.trim();

      if (name.length < 2 || name.length > 60) {
        feedback.textContent = getMsg('invalidName');
        feedback.classList.add('error');
        return;
      }

      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(email)) {
        feedback.textContent = getMsg('invalidEmail');
        feedback.classList.add('error');
        return;
      }

      if (message.length < 15 || message.length > 1500) {
        feedback.textContent = getMsg('invalidMessage');
        feedback.classList.add('error');
        return;
      }

      const elapsedSeconds = (Date.now() - pageLoadedAt) / 1000;
      if (elapsedSeconds < 3) {
        feedback.textContent = getMsg('tooFast');
        feedback.classList.add('error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.classList.add('loading');

      try {
        const response = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            topic,
            message,
            website: honeypot,
            elapsed_seconds: Math.round(elapsedSeconds)
          })
        });

        if (response.status === 429) {
          feedback.textContent = getMsg('rateLimit');
          feedback.classList.add('error');
          return;
        }

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          feedback.textContent = errData.detail || getMsg('networkError');
          feedback.classList.add('error');
          return;
        }

        form.hidden = true;
        successBox.hidden = false;
        form.reset();
        if (charCount) charCount.textContent = '0';
      } catch (err) {
        feedback.textContent = getMsg('networkError');
        feedback.classList.add('error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        successBox.hidden = true;
        form.hidden = false;
        feedback.textContent = '';
      });
    }
  });
})();
