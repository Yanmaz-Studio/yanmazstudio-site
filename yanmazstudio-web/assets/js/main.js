document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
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

  // 2. Spotlight Mouse-Tracking Glow on Bento & Form Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    }, { passive: true });
  });

  // 3. Interactive SpeakTrek Learn Language Bridge Widget
  const pairData = {
    'tr-es': {
      src: 'Kahve siparişi nasıl verilir?',
      tgt: '¿Me pones un café, por favor?'
    },
    'en-jp': {
      src: 'Where is the nearest station?',
      tgt: '一番近い駅はどこですか？'
    },
    'de-fr': {
      src: 'Ich möchte ein Ticket kaufen.',
      tgt: 'Je voudrais acheter un billet.'
    }
  };

  const pairTabs = document.getElementById('speaktrekPairs');
  const previewBox = document.getElementById('speaktrekPreview');

  if (pairTabs && previewBox) {
    pairTabs.querySelectorAll('.pair-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        pairTabs.querySelectorAll('.pair-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const key = tab.getAttribute('data-pair');
        const item = pairData[key];
        if (item) {
          previewBox.innerHTML = `
            <div class="bubble bubble-src">${item.src}</div>
            <div class="bubble bubble-tgt">${item.tgt}</div>
          `;
        }
      });
    });
  }

  // 4. Interactive Lobby Rush Hotel Floor Upgrade Simulator
  const upgradeBtn = document.getElementById('lobbyUpgradeBtn');
  const floorsEl = document.getElementById('lobbyFloors');
  const staffEl = document.getElementById('lobbyStaff');
  const ratingEl = document.getElementById('lobbyRating');

  if (upgradeBtn && floorsEl && staffEl && ratingEl) {
    let floor = 2;
    upgradeBtn.addEventListener('click', () => {
      floor = floor >= 5 ? 1 : floor + 1;
      const staff = floor * 2 - 1;
      const rating = (4.0 + floor * 0.2).toFixed(1);
      floorsEl.textContent = `${floor} / 5`;
      staffEl.textContent = `${staff} Active`;
      ratingEl.textContent = `★ ${rating}`;
    });
  }

  // 5. Contact Topic Pill Selectors
  const topicPills = document.getElementById('topicPills');
  const topicInput = document.getElementById('topicInput');

  if (topicPills && topicInput) {
    topicPills.querySelectorAll('.pill-btn').forEach((pill) => {
      pill.addEventListener('click', () => {
        topicPills.querySelectorAll('.pill-btn').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        topicInput.value = pill.getAttribute('data-topic') || 'SpeakTrek Learn';
      });
    });
  }

  // 6. Help Center (support.html) Filter Tabs & URL Query Pre-select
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
      btn.addEventListener('click', () => {
        applyFaqFilter(btn.getAttribute('data-filter'));
      });
    });

    const params = new URLSearchParams(window.location.search);
    const appParam = params.get('app');
    if (appParam) {
      applyFaqFilter(appParam);
    }
  }

  // 7. Circular Scroll-to-Top Progress Button
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const progressCircle = document.getElementById('progressCircle');
  const circumference = 2 * Math.PI * 21; // r=21 -> ~131.95

  if (scrollTopBtn && progressCircle) {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      const offset = circumference - progress * circumference;

      progressCircle.style.strokeDashoffset = String(offset);
      scrollTopBtn.classList.toggle('visible', scrollTop > 220);
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 8. GSAP Entrance & ScrollReveal + Magnetic Buttons
  if (typeof gsap !== 'undefined') {
    gsap.from('.gsap-hero', {
      y: 24,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out'
    });

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      document.querySelectorAll('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          },
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out'
        });
      });
    }

    // Magnetic Button Pull on Desktop
    if (window.innerWidth >= 1024) {
      document.querySelectorAll('.magnetic-btn').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
          gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
        });
        btn.addEventListener('mouseleave', () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: 'elastic.out(1, 0.5)' });
        });
      });
    }
  }
});
