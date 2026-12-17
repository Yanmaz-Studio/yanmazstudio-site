import { getLang } from './i18n.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Spotlight Hover Glow
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }, { passive: true });
  });

  // 3. SpeakTrek Learn Language Bridge Widget
  const pairData = {
    'tr-es': { src: 'Kahve siparişi nasıl verilir?', tgt: '¿Me pones un café, por favor?' },
    'en-jp': { src: 'Where is the nearest station?', tgt: '一番近い駅はどこですか？' },
    'de-fr': { src: 'Ich möchte ein Ticket kaufen.', tgt: 'Je voudrais acheter un billet.' }
  };

  const pairTabs = document.getElementById('speaktrekPairs');
  const previewBox = document.getElementById('speaktrekPreview');

  if (pairTabs && previewBox) {
    pairTabs.querySelectorAll('.pair-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        pairTabs.querySelectorAll('.pair-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const item = pairData[tab.getAttribute('data-pair')];
        if (item) {
          previewBox.innerHTML = `
            <div class="bubble bubble-src">${item.src}</div>
            <div class="bubble bubble-tgt">${item.tgt}</div>
          `;
        }
      });
    });
  }

  // 4. Lobby Rush Hotel Floor Upgrade Simulator
  const upgradeBtn = document.getElementById('lobbyUpgradeBtn');
  const floorsEl = document.getElementById('lobbyFloors');
  const staffEl = document.getElementById('lobbyStaff');
  const ratingEl = document.getElementById('lobbyRating');

  if (upgradeBtn && floorsEl && staffEl && ratingEl) {
    let floor = 2;
    upgradeBtn.addEventListener('click', () => {
      floor = floor >= 5 ? 1 : floor + 1;
      floorsEl.textContent = `${floor} / 5`;
      staffEl.textContent = `${floor * 2 - 1} Active`;
      ratingEl.textContent = `★ ${(4.0 + floor * 0.2).toFixed(1)}`;
    });
  }

  // 5. Contact Topic Pills & Copy Email
  const topicPills = document.getElementById('topicPills');
  const topicInput = document.getElementById('topicInput');
  if (topicPills && topicInput) {
    topicPills.querySelectorAll('.pill-btn').forEach((pill) => {
      pill.setAttribute('role', 'radio');
      pill.setAttribute('aria-checked', String(pill.classList.contains('active')));
      pill.addEventListener('click', () => {
        topicPills.querySelectorAll('.pill-btn').forEach((p) => { p.classList.remove('active'); p.setAttribute('aria-checked', 'false'); });
        pill.classList.add('active');
        pill.setAttribute('aria-checked', 'true');
        topicInput.value = pill.getAttribute('data-topic') || 'SpeakTrek Learn';
      });
    });
  }

  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const span = copyBtn.querySelector('span');
      const old = span.textContent;
      const tr = getLang() === 'tr';
      try {
        await navigator.clipboard.writeText('iletisim@yanmazstudio.com');
        span.textContent = tr ? 'Kopyalandı' : 'Copied';
      } catch {
        span.textContent = tr ? 'Kopyalanamadı' : 'Could not copy';
      }
      setTimeout(() => { span.textContent = old; }, 2000);
    });
  }

  // 6. Help Center (support.html) Filter Tabs
  const faqFilters = document.getElementById('faqFilters');
  const faqList = document.getElementById('faqList');
  if (faqFilters && faqList) {
    const applyFaqFilter = (filter) => {
      faqFilters.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-filter') === filter);
      });
      faqList.querySelectorAll('.faq-item').forEach((item) => {
        const cat = item.getAttribute('data-cat');
        item.style.display = (filter === 'all' || cat === filter) ? 'block' : 'none';
      });
    };

    faqFilters.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyFaqFilter(btn.getAttribute('data-filter')));
    });

    const appParam = new URLSearchParams(window.location.search).get('app');
    if (appParam) applyFaqFilter(appParam);
  }

  // 7. Circular Scroll-to-Top Progress Button
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const progressCircle = document.getElementById('progressCircle');
  const circumference = 2 * Math.PI * 21;

  if (scrollTopBtn && progressCircle) {
    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      progressCircle.style.strokeDashoffset = String(circumference - progress * circumference);
      scrollTopBtn.classList.toggle('visible', scrollTop > 220);
      // Koyu bolumlerin (iletisim, footer) ustune gelince dugme acik renge doner
      const r = scrollTopBtn.getBoundingClientRect();
      const orta = r.top + r.height / 2;
      const koyuda = [...document.querySelectorAll('.iletisim, .alt, .serit')].some((b) => {
        const k = b.getBoundingClientRect();
        return orta >= k.top && orta <= k.bottom;
      });
      scrollTopBtn.classList.toggle('koyuda', koyuda);
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    updateScroll();

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 8. Contact Form Submission
  const form = document.getElementById('contactForm');
  const messageInput = document.getElementById('messageInput');
  const charCount = document.getElementById('charCount');
  const feedback = document.getElementById('formFeedback');
  const successBox = document.getElementById('contactSuccess');
  const resetBtn = document.getElementById('resetFormBtn');
  const submitBtn = document.getElementById('submitBtn');

  if (messageInput && charCount) {
    messageInput.addEventListener('input', () => {
      charCount.textContent = String(messageInput.value.length);
    });
  }

  // Iletisim servisi (contact-api, Coolify). Mesaji Hostinger SMTP ile iletisim@yanmazstudio.com'a yollar.
  const ILETISIM_API = 'https://form.yanmazstudio.com/api/contact';
  const formAcilis = Date.now();

  if (form) {
    form.addEventListener('input', () => {
      if (feedback.classList.contains('error')) { feedback.textContent = ''; feedback.className = 'form-feedback'; }
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedback.textContent = '';
      feedback.className = 'form-feedback';

      const hp = document.getElementById('website').value.trim();
      if (hp) return;

      const name = document.getElementById('nameInput').value.trim();
      const email = document.getElementById('emailInput').value.trim();
      const topic = document.getElementById('topicInput').value.trim();
      const message = messageInput.value.trim();
      const isTr = getLang() === 'tr';

      const emailOk = document.getElementById('emailInput').checkValidity() && /@[^@\s]+\.[^@\s]+$/.test(email);
      if (name.length < 2 || !emailOk || message.length < 15) {
        feedback.textContent = isTr
          ? 'Lütfen adınızı, geçerli e-posta adresinizi ve en az 15 karakterlik mesajınızı girin.'
          : 'Please enter your name, a valid email address, and a message of at least 15 characters.';
        feedback.classList.add('error');
        return;
      }

      submitBtn.disabled = true;
      const sendLabel = submitBtn.textContent;
      submitBtn.textContent = isTr ? 'Gönderiliyor…' : 'Sending…';

      try {
        // 15 sn icinde cevap gelmezse istegi kes, kullanici beklemede kalmasin.
        const kesici = new AbortController();
        const zamanAsimi = setTimeout(() => kesici.abort(), 15000);
        const res = await fetch(ILETISIM_API, {
          signal: kesici.signal,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, topic, message, website: '', lang: getLang(), elapsed_seconds: Math.round((Date.now() - formAcilis) / 1000) })
        });
        clearTimeout(zamanAsimi);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok !== true) throw new Error('Failed');

        form.hidden = true;
        successBox.hidden = false;
        form.reset();
        if (charCount) charCount.textContent = '0';
      } catch {
        feedback.textContent = isTr
          ? 'Mesaj şu an gönderilemedi. E-posta uygulamanız mesajınızla açılıyor.'
          : 'The message could not be sent right now. Opening your email app with your message.';
        feedback.classList.add('error');
        setTimeout(() => {
          window.location.href = `mailto:iletisim@yanmazstudio.com?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(message)}`;
        }, 1200);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = sendLabel;
      }
    });
  }

  if (resetBtn && form && successBox) {
    resetBtn.addEventListener('click', () => {
      successBox.hidden = true;
      form.hidden = false;
    });
  }
});
