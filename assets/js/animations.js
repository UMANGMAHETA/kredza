/* ============================================================
   KREDZA - Motion Engine (Scroll Reveals, Animated KPI Count-Up,
   Homepage Quick-Start Form Handler)
   ============================================================ */

(function (window) {
  'use strict';

  function initScrollReveals() {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;

    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    els.forEach(el => io.observe(el));

    // Safety fallback: ensure above-the-fold or missed items never stay hidden
    setTimeout(() => {
      els.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.1) el.classList.add('is-revealed');
      });
    }, 350);
  }

  function initCountUps() {
    const counters = Array.from(document.querySelectorAll('[data-count]'));
    if (!counters.length) return;

    function animate(el) {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const decimals = Number(el.dataset.decimals || 0);
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = prefix + (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = prefix + (decimals ? target.toFixed(decimals) : Math.round(target)) + suffix;
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animate);
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    counters.forEach(el => io.observe(el));
  }

  function initHomeQuickStart() {
    const form = document.getElementById('kzHomeQuickStart');
    if (!form) return;
    const typeEl = document.getElementById('qsType');
    const mobEl = document.getElementById('qsMobile');
    mobEl.addEventListener('input', () => { mobEl.value = mobEl.value.replace(/\D/g, '').slice(0, 10); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const mob = mobEl.value.trim();
      const slug = typeEl.value;
      if (!window.KredzaUI.isValidMobile(mob)) {
        window.KredzaUI.showToast('Please enter a valid 10-digit Indian mobile number.', 'error');
        mobEl.focus();
        return;
      }
      const label = slug === 'business' ? 'Business Loan' : 'Personal Loan';
      const defaultAmt = slug === 'business' ? 1000000 : 500000;
      localStorage.setItem('kredza_active_loan_flow_v2', JSON.stringify({
        productSlug: slug,
        product: label,
        mobile: mob,
        amount: defaultAmt,
        appId: '',
        orderId: '',
        otpVerified: false,
        selectedBank: null,
        feeAmount: Number(window.KredzaStore.getSettings().agentFee) || 999,
        paymentStatus: 'Unpaid',
        transactionId: '',
        failureReason: ''
      }));
      window.location.href = `apply-details.html?type=${encodeURIComponent(slug)}`;
    });
  }

  function injectMobileTableHints() {
    document.querySelectorAll('.kz-um-table-scroll').forEach(wrap => {
      if (wrap.previousElementSibling && wrap.previousElementSibling.classList.contains('kz-scroll-hint')) return;
      const hint = document.createElement('div');
      hint.className = 'kz-scroll-hint';
      hint.textContent = 'Swipe horizontally to compare →';
      wrap.parentNode.insertBefore(hint, wrap);
    });
  }

  function initInteractiveJourney() {
    const root = document.getElementById('kzInteractiveJourney');
    const screen = document.getElementById('kzPhoneScreen');
    if (!root || !screen) return;

    const SCREENS = [
      {
        stepLabel: 'Step 1 of 4',
        pct: 25,
        body: `
          <h3 class="kz-ph-title">Basic Loan Details</h3>
          <p class="kz-ph-sub">Takes under 30 seconds</p>
          <div class="kz-ph-field"><span>Full Name</span><strong>Rohan Patel</strong></div>
          <div class="kz-ph-field"><span>Mobile Number</span><strong>+91 98250 12345</strong></div>
          <div class="kz-ph-field is-highlight"><span>Loan Amount</span><strong>₹5,00,000</strong></div>
          <div class="kz-ph-cta">Continue to OTP →</div>
        `
      },
      {
        stepLabel: 'Step 2 of 4',
        pct: 50,
        body: `
          <h3 class="kz-ph-title">Verify Mobile OTP</h3>
          <p class="kz-ph-sub">Sent to +91 98250 12345</p>
          <div class="kz-ph-otp-row">
            <div class="kz-ph-otp-cell">4</div>
            <div class="kz-ph-otp-cell">8</div>
            <div class="kz-ph-otp-cell">2</div>
            <div class="kz-ph-otp-cell">9</div>
          </div>
          <div class="kz-ph-chip-ok">✓ Verified securely in 8 sec</div>
          <div class="kz-ph-cta">Proceed to Profile →</div>
        `
      },
      {
        stepLabel: 'Step 3 of 4',
        pct: 75,
        body: `
          <h3 class="kz-ph-title">Complete Profile</h3>
          <p class="kz-ph-sub">Basic details auto-filled</p>
          <div class="kz-ph-field"><span>Monthly Income</span><strong>₹65,000 / mo</strong></div>
          <div class="kz-ph-field is-highlight"><span>Pincode • Auto-Filled</span><strong>380015 &bull; Ahmedabad, GJ</strong></div>
          <div class="kz-ph-field"><span>PAN Number</span><strong>ABCPP4821K</strong></div>
          <div class="kz-ph-cta">View Bank Offers →</div>
        `
      },
      {
        stepLabel: 'Step 4 of 4',
        pct: 100,
        body: `
          <h3 class="kz-ph-title">Offer Matched!</h3>
          <p class="kz-ph-sub">Dedicated agent assigned</p>
          <div class="kz-ph-offer">
            <div class="kz-ph-offer-top">
              <span class="kz-ph-offer-bank">HDFC Bank</span>
              <span class="kz-ph-offer-tag">₹999 PAID</span>
            </div>
            <div class="kz-ph-offer-grid">
              <div><span>Interest Rate</span><strong>10.50% p.a.</strong></div>
              <div><span>Est. EMI</span><strong>₹10,747/mo</strong></div>
              <div><span>Loan Amount</span><strong>₹5,00,000</strong></div>
              <div><span>Status</span><strong style="color:#86EFAC">Active</strong></div>
            </div>
          </div>
          <div class="kz-ph-cta is-wa">Join WhatsApp Channel</div>
        `
      }
    ];

    const cards = Array.from(root.querySelectorAll('.kz-jstep-card'));
    const dots = Array.from(root.querySelectorAll('#kzPhoneDots button'));
    let activeIdx = 0;
    let autoTimer = null;

    function render(idx) {
      activeIdx = idx;
      const item = SCREENS[idx];
      cards.forEach((c, i) => c.classList.toggle('active', i === idx));
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      screen.innerHTML = `
        <div>
          <div class="kz-ph-status">
            <span>11:48</span>
            <div class="kz-ph-notch"></div>
            <span>5G</span>
          </div>
          <div class="kz-ph-progress">
            <div class="kz-ph-progress-meta"><span>${item.stepLabel}</span><span>${item.pct}%</span></div>
            <div class="kz-ph-bar"><span style="width:${item.pct}%"></span></div>
          </div>
        </div>
        <div class="kz-ph-body">${item.body}</div>
        <div class="kz-ph-foot">256-bit SSL &bull; Kredza App Preview</div>
      `;
    }

    function restartAuto() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        render((activeIdx + 1) % SCREENS.length);
      }, 4500);
    }

    cards.forEach(card => {
      card.addEventListener('click', () => {
        render(Number(card.dataset.jstep));
        restartAuto();
      });
    });
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        render(Number(dot.dataset.jstep));
        restartAuto();
      });
    });

    root.addEventListener('mouseenter', () => { if (autoTimer) clearInterval(autoTimer); });
    root.addEventListener('mouseleave', restartAuto);

    render(0);
    restartAuto();
  }

  function initProductsToggle() {
    const btn = document.getElementById('kzToggleAllProducts');
    const grid = document.getElementById('kzProductsGrid');
    if (!btn || !grid) return;
    const extras = Array.from(grid.querySelectorAll('[data-extra-product]'));
    const title = document.getElementById('kzPbCtaTitle');
    const desc = document.getElementById('kzPbCtaDesc');
    const label = document.getElementById('kzPbCtaLabel');

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      btn.setAttribute('aria-expanded', String(next));
      extras.forEach((card) => {
        if (next) {
          card.classList.remove('is-hidden');
          card.classList.add('is-shown');
        } else {
          card.classList.add('is-hidden');
          card.classList.remove('is-shown');
        }
      });
      if (title) title.textContent = next ? 'All 8 Products Shown' : 'Explore All Products';
      if (desc) desc.textContent = next
        ? 'Showing every loan, credit card & partner solution from Kredza.'
        : 'Discover machinery finance, balance transfer & partner programs.';
      if (label) label.textContent = next ? 'Show Less ↑' : 'View All Products →';
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveals();
    initCountUps();
    initHomeQuickStart();
    initInteractiveJourney();
    initProductsToggle();
    setTimeout(injectMobileTableHints, 120);
  });
})(window);
