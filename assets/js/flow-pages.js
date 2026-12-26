/* ============================================================
   KREDZA - Dedicated Multi-Page Loan Application Controller
   Each step runs on its own real HTML page with shared localStorage state
   Pages:
     personal-loan.html / business-loan.html  (Step 1: Hero Mobile)
     apply-details.html                       (Step 2: Name, Mobile, Amount)
     apply-otp.html                           (Step 3: OTP Verify)
     apply-profile.html                       (Step 4: Full Form + Pincode API + PAN)
     bank-offers.html                         (Step 5: Dynamic Bank Offers)
     pricing.html                             (Step 6: ₹999 Get Loan Agent)
     payment-gateway.html                     (Step 7: Payment Gateway)
     payment-success.html                     (Step 8: Thank You + WhatsApp Channel)
     payment-failed.html                      (Step 9: Failed + Try Again -> Gateway)
   ============================================================ */

(function (window) {
  'use strict';

  const Store = window.KredzaStore;
  const UI = window.KredzaUI;
  const ACTIVE_KEY = 'kredza_active_loan_flow_v2';

  const PURPOSES = {
    personal: [
      'Wedding / Marriage Expenses',
      'Home Renovation',
      'Medical Emergency',
      'Travel / Vacation',
      'Debt Consolidation',
      'Higher Education',
      'Consumer Durables',
      'Other Personal Need'
    ],
    business: [
      'Working Capital',
      'Business Expansion',
      'Inventory / Stock Purchase',
      'Office Setup / Renovation',
      'Machinery / Equipment',
      'Marketing & Growth',
      'Vendor / Cashflow Bridge',
      'Other Business Need'
    ]
  };

  function getFlow() {
    try {
      const raw = localStorage.getItem(ACTIVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveFlow(patch) {
    const cur = getFlow() || {
      productSlug: 'personal',
      product: 'Personal Loan',
      amount: 500000,
      tenure: 60,
      sortBy: 'rate'
    };
    const next = Object.assign({}, cur, patch);
    localStorage.setItem(ACTIVE_KEY, JSON.stringify(next));
    return next;
  }

  function startFromHero(productSlug, productLabel, mobile, defaultAmount) {
    const settings = Store.getSettings();
    saveFlow({
      productSlug,
      product: productLabel,
      mobile,
      amount: defaultAmount || (productSlug === 'business' ? 1000000 : 500000),
      appId: '',
      orderId: '',
      otpVerified: false,
      selectedBank: null,
      feeAmount: Number(settings.agentFee) || 999,
      paymentStatus: 'Unpaid',
      transactionId: '',
      failureReason: ''
    });
    window.location.href = `apply-details.html?type=${encodeURIComponent(productSlug)}`;
  }

  function renderHeaderAndSteps(activeStepNum) {
    const settings = Store.getSettings();
    const headerMount = document.getElementById('flowHeaderMount');
    if (headerMount) {
      headerMount.innerHTML = `
        <header class="kz-flow-topbar">
          <div class="kz-flow-topbar-inner">
            <a href="index.html" aria-label="Kredza Home"><img src="assets/img/kredza-logo.png" alt="Kredza" class="kz-flow-topbar-logo" /></a>
            <div class="kz-flow-topbar-right">
              <span class="kz-help-phone">Support: ${UI.escapeHtml(settings.supportPhone)}</span>
              <span class="kz-secure-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                256-bit SSL Secured
              </span>
            </div>
          </div>
        </header>
        <div class="kz-progress-shell">
          <div class="kz-progress-inner">
            <div class="kz-pg-steps">
              ${[
                { n: 1, label: 'Basic Info', href: 'apply-details.html' },
                { n: 2, label: 'OTP Verify', href: 'apply-otp.html' },
                { n: 3, label: 'Full Details', href: 'apply-profile.html' },
                { n: 4, label: 'Bank Offers', href: 'bank-offers.html' },
                { n: 5, label: 'Agent Plan', href: 'pricing.html' },
                { n: 6, label: 'Payment', href: 'payment-gateway.html' }
              ].map(s => {
                const cls = activeStepNum > s.n ? 'done' : (activeStepNum === s.n ? 'active' : '');
                return `<div class="kz-pg-step ${cls}"><div class="kz-pg-step-num">${activeStepNum > s.n ? '✓' : s.n}</div><span>${s.label}</span></div>`;
              }).join('')}
            </div>
          </div>
        </div>`;
    }

    const footMount = document.getElementById('flowFooterMount');
    if (footMount) {
      footMount.innerHTML = `<footer class="kz-flow-foot">© ${new Date().getFullYear()} Kredza Financial Services &bull; Your data is encrypted and shared only with RBI-regulated lending partners you select.</footer>`;
    }
  }

  function renderTrustRail(mountId, flow) {
    const el = document.getElementById(mountId);
    if (!el) return;
    const rows = [
      ['Product', flow.product || 'Personal Loan'],
      ['Mobile', flow.mobile ? `+91 ${flow.mobile}${flow.otpVerified ? ' ✓' : ''}` : 'Pending'],
      ['Applicant', flow.name || '—'],
      ['Loan Amount', flow.amount ? UI.formatINR(flow.amount) : '—']
    ];
    if (flow.city && flow.state) rows.push(['Location', `${flow.city}, ${flow.state}`]);
    if (flow.selectedBank) rows.push(['Selected Bank', flow.selectedBank.name]);
    if (flow.appId) rows.push(['Application ID', flow.appId]);

    el.innerHTML = `
      <aside class="kz-trust-rail">
        <span class="kz-trust-rail-tag">${UI.escapeHtml(flow.product || 'Loan Application')}</span>
        <h2>Application Summary</h2>
        <p>Every detail is safely saved as you move between steps.</p>
        <div class="kz-rail-summary">
          ${rows.map(([k, v]) => `<div class="kz-rail-summary-row"><span>${k}</span><strong>${UI.escapeHtml(v)}</strong></div>`).join('')}
        </div>
        <ul class="kz-rail-points">
          <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg><span>Soft eligibility check — zero impact on CIBIL score</span></li>
          <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg><span>Offers matched across 50+ RBI-regulated banks &amp; NBFCs</span></li>
          <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg><span>Optional dedicated Loan Agent for ₹${Number(Store.getSettings().agentFee) || 999}</span></li>
        </ul>
        <div class="kz-rail-rating">
          <span>Trusted by borrowers across India</span>
          <strong>4.8/5 ★</strong>
        </div>
      </aside>`;
  }

  function renderMissingGuard(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="kz-guard-card">
        <h2 style="margin:0 0 8px;color:#111318">Start Your Loan Application</h2>
        <p style="color:#6B7280;margin:0 0 22px;font-size:14px">Please choose Personal Loan or Business Loan first and enter your mobile number to continue.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <a href="personal-loan.html" class="kz-btn kz-btn-dark">Personal Loan</a>
          <a href="business-loan.html" class="kz-btn kz-btn-outline">Business Loan</a>
        </div>
      </div>`;
  }

  function bindHeroStart(config) {
    const form = document.getElementById('heroMobileForm');
    const input = document.getElementById('heroMobileInput');
    if (!form || !input) return;
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, 10); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const mob = input.value.trim();
      if (!UI.isValidMobile(mob)) {
        UI.showToast('Please enter a valid 10-digit Indian mobile number.', 'error');
        input.focus();
        return;
      }
      startFromHero(config.productSlug, config.productLabel, mob, config.defaultAmount);
    });
    document.querySelectorAll('[data-start-loan]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => input.focus(), 400);
      });
    });
  }

  /* ---------- PAGE 2: apply-details.html ---------- */
  function initStepDetails() {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    let flow = getFlow();
    if (typeParam === 'business' || typeParam === 'personal') {
      flow = saveFlow({
        productSlug: typeParam,
        product: typeParam === 'business' ? 'Business Loan' : 'Personal Loan',
        amount: (flow && flow.productSlug === typeParam && flow.amount) ? flow.amount : (typeParam === 'business' ? 1000000 : 500000)
      });
    }
    if (!flow) flow = saveFlow({ productSlug: 'personal', product: 'Personal Loan', amount: 500000 });

    renderHeaderAndSteps(1);
    renderTrustRail('flowTrustRail', flow);

    const isBiz = flow.productSlug === 'business';
    const minAmt = isBiz ? 100000 : 50000;
    const maxAmt = isBiz ? 10000000 : 5000000;

    document.getElementById('flowBackLink').href = isBiz ? 'business-loan.html' : 'personal-loan.html';
    document.getElementById('flowBackLink').textContent = `← Back to ${flow.product}`;
    document.getElementById('s2Title').textContent = `Basic ${flow.product} Details`;

    const nameEl = document.getElementById('s2Name');
    const mobEl = document.getElementById('s2Mobile');
    const amtEl = document.getElementById('s2Amount');
    const rngEl = document.getElementById('s2Range');
    const badgeEl = document.getElementById('s2AmountBadge');

    nameEl.value = flow.name || '';
    mobEl.value = flow.mobile || '';
    amtEl.min = minAmt; amtEl.max = maxAmt; amtEl.value = flow.amount || (isBiz ? 1000000 : 500000);
    rngEl.min = minAmt; rngEl.max = maxAmt; rngEl.value = amtEl.value;
    badgeEl.textContent = UI.formatINR(amtEl.value);
    document.getElementById('s2MinMark').textContent = UI.formatCompactINR(minAmt);
    document.getElementById('s2MaxMark').textContent = UI.formatCompactINR(maxAmt);

    mobEl.addEventListener('input', () => { mobEl.value = mobEl.value.replace(/\D/g, '').slice(0, 10); });
    rngEl.addEventListener('input', () => { amtEl.value = rngEl.value; badgeEl.textContent = UI.formatINR(rngEl.value); });
    amtEl.addEventListener('input', () => {
      const v = Math.max(minAmt, Math.min(maxAmt, Number(amtEl.value) || minAmt));
      rngEl.value = v; badgeEl.textContent = UI.formatINR(Number(amtEl.value) || 0);
    });

    document.getElementById('stepDetailsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameEl.value.trim();
      const mobile = mobEl.value.trim();
      const amount = Number(amtEl.value);
      const consent = document.getElementById('s2Consent').checked;

      if (name.length < 3) return UI.showToast('Please enter your full name as per PAN.', 'error');
      if (!UI.isValidMobile(mobile)) return UI.showToast('Please enter a valid 10-digit mobile number.', 'error');
      if (!amount || amount < minAmt || amount > maxAmt) return UI.showToast(`Loan amount must be between ${UI.formatINR(minAmt)} and ${UI.formatINR(maxAmt)}.`, 'error');
      if (!consent) return UI.showToast('Please accept the privacy consent to proceed.', 'error');

      const otpCode = String(Math.floor(1000 + Math.random() * 9000));
      saveFlow({ name, mobile, amount, otpCode });
      window.location.href = 'apply-otp.html';
    });
  }

  /* ---------- PAGE 3: apply-otp.html ---------- */
  function initStepOtp() {
    const flow = getFlow();
    if (!flow || !flow.mobile) { renderHeaderAndSteps(2); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(2);
    renderTrustRail('flowTrustRail', flow);

    document.getElementById('otpMobileText').textContent = `+91 ${flow.mobile}`;
    let currentOtp = flow.otpCode || String(Math.floor(1000 + Math.random() * 9000));
    document.getElementById('demoOtpCode').textContent = currentOtp;

    const boxes = Array.from(document.querySelectorAll('.kz-otp-box'));
    boxes[0].focus();
    boxes.forEach((box, idx) => {
      box.addEventListener('input', () => {
        box.value = box.value.replace(/\D/g, '').slice(0, 1);
        if (box.value && idx < boxes.length - 1) boxes[idx + 1].focus();
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !box.value && idx > 0) boxes[idx - 1].focus();
      });
      box.addEventListener('paste', (e) => {
        const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 4);
        if (text.length) {
          e.preventDefault();
          text.split('').forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
          boxes[Math.min(text.length, 3)].focus();
        }
      });
    });

    document.getElementById('btnAutoFillOtp').addEventListener('click', () => {
      currentOtp.split('').forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
    });

    let sec = 30;
    const countEl = document.getElementById('otpCountText');
    const resendBtn = document.getElementById('btnResendOtp');
    function startTimer() {
      sec = 30; resendBtn.disabled = true;
      const t = setInterval(() => {
        sec--;
        if (sec <= 0) { clearInterval(t); countEl.textContent = "Didn't receive code?"; resendBtn.disabled = false; }
        else { countEl.innerHTML = `Resend OTP in <strong>${sec}s</strong>`; }
      }, 1000);
    }
    startTimer();

    resendBtn.addEventListener('click', () => {
      currentOtp = String(Math.floor(1000 + Math.random() * 9000));
      saveFlow({ otpCode: currentOtp });
      document.getElementById('demoOtpCode').textContent = currentOtp;
      boxes.forEach(b => b.value = '');
      boxes[0].focus();
      UI.showToast(`New Demo OTP: ${currentOtp}`, 'info');
      startTimer();
    });

    document.getElementById('stepOtpForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = boxes.map(b => b.value).join('');
      if (entered.length < 4) return UI.showToast('Please enter the 4-digit OTP.', 'error');
      if (entered !== currentOtp && entered !== '1234') return UI.showToast(`Invalid OTP. Use demo OTP: ${currentOtp}`, 'error');
      saveFlow({ otpVerified: true });
      window.location.href = 'apply-profile.html';
    });
  }

  /* ---------- PAGE 4: apply-profile.html ---------- */
  function initStepProfile() {
    const flow = getFlow();
    if (!flow || !flow.mobile) { renderHeaderAndSteps(3); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(3);
    renderTrustRail('flowTrustRail', flow);

    const slug = flow.productSlug || 'personal';
    const purposes = PURPOSES[slug] || PURPOSES.personal;

    const nameEl = document.getElementById('s4Name');
    const mobEl = document.getElementById('s4Mobile');
    const amtEl = document.getElementById('s4Amount');
    const emailEl = document.getElementById('s4Email');
    const incEl = document.getElementById('s4Income');
    const purpEl = document.getElementById('s4Purpose');
    const pinEl = document.getElementById('s4Pincode');
    const cityEl = document.getElementById('s4City');
    const stateEl = document.getElementById('s4State');
    const panEl = document.getElementById('s4Pan');

    nameEl.value = flow.name || '';
    mobEl.value = flow.mobile || '';
    amtEl.value = flow.amount || 500000;
    emailEl.value = flow.email || '';
    incEl.value = flow.monthlyIncome || (slug === 'business' ? 120000 : 45000);
    purpEl.innerHTML = purposes.map(p => `<option value="${UI.escapeHtml(p)}" ${flow.purpose === p ? 'selected' : ''}>${UI.escapeHtml(p)}</option>`).join('');
    pinEl.value = flow.pincode || '';
    cityEl.value = flow.city || '';
    stateEl.value = flow.state || '';
    panEl.value = flow.pan || '';

    document.getElementById('s4IncomeLabel').textContent = slug === 'business' ? 'Monthly Business Income (₹) *' : 'Monthly Income (₹) *';

    UI.bindPincodeAutoFill({ pinInput: pinEl, cityInput: cityEl, stateInput: stateEl, statusEl: document.getElementById('s4PinStatus') });
    panEl.addEventListener('input', () => { panEl.value = panEl.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); });

    document.getElementById('stepProfileForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameEl.value.trim();
      const amount = Number(amtEl.value);
      const email = emailEl.value.trim();
      const monthlyIncome = Number(incEl.value);
      const purpose = purpEl.value;
      const pincode = pinEl.value.trim();
      const city = cityEl.value.trim();
      const state = stateEl.value.trim();
      const pan = panEl.value.trim().toUpperCase();

      if (name.length < 3) return UI.showToast('Enter a valid full name.', 'error');
      if (!UI.isValidEmail(email)) return UI.showToast('Enter a valid email address.', 'error');
      if (!monthlyIncome || monthlyIncome < 10000) return UI.showToast('Enter monthly income of at least ₹10,000.', 'error');
      if (!UI.isValidPincode(pincode)) return UI.showToast('Enter a valid 6-digit pincode.', 'error');
      if (!city || !state) return UI.showToast('City and State are required.', 'error');
      if (!UI.isValidPAN(pan)) return UI.showToast('Enter a valid PAN number (e.g. ABCDE1234F).', 'error');

      const savedApp = Store.saveApplication({
        id: flow.appId || undefined,
        product: flow.product,
        productSlug: slug,
        name, mobile: flow.mobile, email, amount, monthlyIncome,
        purpose, pincode, city, state, pan,
        tenure: flow.tenure || 60,
        feeAmount: Number(Store.getSettings().agentFee) || 999,
        paymentStatus: flow.paymentStatus || 'Unpaid',
        status: 'New'
      });

      saveFlow({ appId: savedApp.id, name, amount, email, monthlyIncome, purpose, pincode, city, state, pan });
      window.location.href = 'bank-offers.html';
    });
  }

  /* ---------- PAGE 5: bank-offers.html ---------- */
  function initBankOffersPage() {
    const flow = getFlow();
    if (!flow || !flow.appId) { renderHeaderAndSteps(4); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(4);

    let tenure = Number(flow.tenure) || 60;
    let sortBy = flow.sortBy || 'rate';
    const slug = flow.productSlug || 'personal';
    const income = Number(flow.monthlyIncome) || 35000;
    const requested = Number(flow.amount) || 500000;

    document.getElementById('offerSummaryBar').innerHTML = `
      <div><span class="kz-mini-label">Applicant</span><strong>${UI.escapeHtml(flow.name)}</strong></div>
      <div><span class="kz-mini-label">Loan Amount</span><strong>${UI.formatINR(requested)}</strong></div>
      <div><span class="kz-mini-label">Monthly Income</span><strong>${UI.formatINR(income)}</strong></div>
      <div><span class="kz-mini-label">Location</span><strong>${UI.escapeHtml(flow.city)}, ${UI.escapeHtml(flow.state)}</strong></div>
      <div><span class="kz-mini-label">Application ID</span><strong>${UI.escapeHtml(flow.appId)}</strong></div>
    `;
    document.getElementById('offersHeading').textContent = `Congratulations, ${flow.name.split(' ')[0]} — Your Matched Bank Offers`;

    const tenureSel = document.getElementById('offerTenure');
    const sortSel = document.getElementById('offerSort');
    tenureSel.value = String(tenure);
    sortSel.value = sortBy;

    function draw() {
      const banks = Store.getBankOffers(slug);
      let computed = banks.map(b => {
        const base = slug === 'business' ? Number(b.rateBusiness) : Number(b.ratePersonal);
        const cap = slug === 'business' ? Number(b.maxAmountBusiness) : Number(b.maxAmountPersonal);
        const adj = income >= 100000 ? -0.35 : (income >= 50000 ? -0.15 : 0.15);
        const finalRate = Math.max(8.5, Number((base + adj).toFixed(2)));
        const eligibleMax = Math.min(cap, Math.max(requested, Math.round((income * (slug === 'business' ? 18 : 22)) / 10000) * 10000));
        const meets = income >= (Number(b.minIncome) || 15000);
        const approvalScore = meets ? Math.min(97, Math.round(78 + (income / 10000) * 1.4 + (b.rating - 4.3) * 10)) : 62;
        return Object.assign({}, b, { finalRate, eligibleMax, emi: UI.calcEMI(requested, finalRate, tenure), approvalScore, eligible: meets });
      });
      if (sortBy === 'emi') computed.sort((a, b) => a.emi - b.emi);
      else if (sortBy === 'approval') computed.sort((a, b) => b.approvalScore - a.approvalScore);
      else computed.sort((a, b) => a.finalRate - b.finalRate);

      document.getElementById('offersCountPill').textContent = `${computed.length} Verified Offers`;
      document.getElementById('offersListWrap').innerHTML = computed.map(bank => `
        <div class="kz-offer-card ${bank.eligible ? '' : 'is-soft'}">
          <div class="kz-offer-bank">
            <div class="kz-bank-avatar" style="background:${UI.escapeHtml(bank.color)}">${UI.escapeHtml(bank.shortCode)}</div>
            <div>
              <div class="kz-offer-name-row"><h3>${UI.escapeHtml(bank.name)}</h3><span class="kz-tag-soft">${UI.escapeHtml(bank.tag || 'Partner Bank')}</span></div>
              <p class="kz-offer-meta">${bank.rating}/5 Rating &bull; Disbursal in ${UI.escapeHtml(bank.disbursalTime)} &bull; Fee: ${UI.escapeHtml(bank.processingFee)}</p>
            </div>
          </div>
          <div class="kz-offer-metrics">
            <div><span>Interest Rate</span><strong class="kz-txt-indigo">${bank.finalRate}% <small>p.a.</small></strong></div>
            <div><span>Est. EMI (${tenure}m)</span><strong>${UI.formatINR(bank.emi)}<small>/mo</small></strong></div>
            <div><span>Max Eligible</span><strong>${UI.formatCompactINR(bank.eligibleMax)}</strong></div>
            <div><span>Approval Odds</span><strong class="${bank.approvalScore >= 85 ? 'kz-txt-green' : 'kz-txt-amber'}">${bank.approvalScore}%</strong></div>
          </div>
          <div>
            <button type="button" class="kz-btn kz-btn-dark" data-apply-bank="${UI.escapeHtml(bank.id)}">Apply →</button>
          </div>
        </div>
      `).join('');

      document.querySelectorAll('[data-apply-bank]').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = computed.find(c => c.id === btn.dataset.applyBank);
          if (!picked) return;
          const fee = Number(Store.getSettings().agentFee) || 999;
          const orderId = flow.orderId || ('ORD-' + Date.now().toString().slice(-7));
          Store.updateApplication(flow.appId, {
            selectedBank: picked.name,
            selectedBankRate: picked.finalRate,
            estimatedEmi: picked.emi,
            tenure,
            feeAmount: fee,
            status: 'Offer Selected'
          });
          saveFlow({ selectedBank: picked, tenure, sortBy, feeAmount: fee, orderId });
          window.location.href = 'pricing.html';
        });
      });
    }

    tenureSel.addEventListener('change', () => { tenure = Number(tenureSel.value); saveFlow({ tenure }); draw(); });
    sortSel.addEventListener('change', () => { sortBy = sortSel.value; saveFlow({ sortBy }); draw(); });
    draw();
  }

  /* ---------- PAGE 6: pricing.html (₹999 Get Loan Agent) ---------- */
  function initPricingPage() {
    const flow = getFlow();
    if (!flow || !flow.selectedBank) { renderHeaderAndSteps(5); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(5);
    const s = Store.getSettings();
    const fee = Number(s.agentFee) || 999;
    const bank = flow.selectedBank;

    document.getElementById('priceAmountText').textContent = `₹${fee}`;
    document.getElementById('priceTitleText').textContent = s.agentPlanTitle || 'Get Dedicated Loan Agent';
    document.getElementById('priceSubText').textContent = s.agentPlanSubtitle || 'Priority bank desk login, documentation help & end-to-end disbursal tracking.';
    document.getElementById('priceCtaBtn').textContent = `Proceed to Secure Payment — ₹${fee}`;
    document.getElementById('priceBankHighlight').textContent = bank.name;

    document.getElementById('selectedBankSummary').innerHTML = `
      <div class="kz-selected-bank-box">
        <div class="kz-bank-avatar lg" style="background:${UI.escapeHtml(bank.color)}">${UI.escapeHtml(bank.shortCode)}</div>
        <div><h3>${UI.escapeHtml(bank.name)}</h3><p>${UI.escapeHtml(flow.product)} &bull; App ID: <strong>${UI.escapeHtml(flow.appId)}</strong></p></div>
      </div>
      <div class="kz-kv-list">
        <div><span>Loan Amount</span><strong>${UI.formatINR(flow.amount)}</strong></div>
        <div><span>Interest Rate</span><strong>${bank.finalRate}% p.a.</strong></div>
        <div><span>Estimated EMI</span><strong>${UI.formatINR(bank.emi)} / mo</strong></div>
        <div><span>Tenure</span><strong>${flow.tenure} Months</strong></div>
        <div><span>Applicant</span><strong>${UI.escapeHtml(flow.name)}</strong></div>
        <div><span>Location</span><strong>${UI.escapeHtml(flow.city)}, ${UI.escapeHtml(flow.state)}</strong></div>
      </div>`;

    document.getElementById('priceCtaBtn').addEventListener('click', () => {
      saveFlow({ feeAmount: fee, orderId: flow.orderId || ('ORD-' + Date.now().toString().slice(-7)) });
      window.location.href = 'payment-gateway.html';
    });
  }

  /* ---------- PAGE 7: payment-gateway.html ---------- */
  function initPaymentGatewayPage() {
    const flow = getFlow();
    if (!flow || !flow.selectedBank) { renderHeaderAndSteps(6); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(6);
    const fee = Number(Store.getSettings().agentFee) || 999;
    const orderId = flow.orderId || ('ORD-' + Date.now().toString().slice(-7));
    saveFlow({ orderId, feeAmount: fee });

    document.getElementById('pgOrderMeta').textContent = `Order #${orderId} • ${flow.selectedBank.name}`;
    document.getElementById('pgAmount').textContent = `₹${fee}.00`;
    document.getElementById('pgSuccessBtn').textContent = `Pay ₹${fee} Now (Success)`;

    const panes = {
      upi: `<div class="kz-pg-form"><label>Pay via UPI ID (GPay, PhonePe, Paytm, BHIM)</label><input type="text" class="kz-input" value="kredza.user@okaxis" /><div class="kz-upi-chips"><span>GPay</span><span>PhonePe</span><span>Paytm</span><span>BHIM</span></div></div>`,
      card: `<div class="kz-pg-form"><label>Card Number</label><input type="text" class="kz-input" value="4111 •••• •••• 1111" /><div class="kz-pg-row"><div><label>Expiry</label><input type="text" class="kz-input" value="08/29" /></div><div><label>CVV</label><input type="password" class="kz-input" value="123" maxlength="3" /></div></div></div>`,
      netbank: `<div class="kz-pg-form"><label>Select Bank</label><select class="kz-input"><option>HDFC Bank NetBanking</option><option>ICICI Bank NetBanking</option><option>State Bank of India</option><option>Axis Bank</option><option>Kotak Mahindra Bank</option></select></div>`,
      wallet: `<div class="kz-pg-form"><label>Choose Wallet</label><div class="kz-upi-chips"><span>Amazon Pay</span><span>Paytm Wallet</span><span>PhonePe</span><span>MobiKwik</span></div></div>`
    };
    const pane = document.getElementById('pgPane');
    pane.innerHTML = panes.upi;
    document.querySelectorAll('.kz-pg-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.kz-pg-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        pane.innerHTML = panes[tab.dataset.method] || panes.upi;
      });
    });

    function runPay(isSuccess) {
      const sBtn = document.getElementById('pgSuccessBtn');
      const fBtn = document.getElementById('pgFailBtn');
      sBtn.disabled = true; fBtn.disabled = true;
      sBtn.innerHTML = `<span class="kz-spinner"></span> Processing Secure Payment...`;

      setTimeout(() => {
        if (isSuccess) {
          const txn = 'PAY_KRZ' + Math.floor(1000000 + Math.random() * 9000000);
          Store.updateApplication(flow.appId, { paymentStatus: 'Paid', transactionId: txn, feeAmount: fee, status: 'Agent Assigned' });
          saveFlow({ paymentStatus: 'Paid', transactionId: txn, failureReason: '' });
          window.location.href = 'payment-success.html';
        } else {
          const txn = 'PAY_FAIL_' + Math.floor(10000 + Math.random() * 90000);
          const reason = 'Bank server did not respond in time (Simulated UPI/Card timeout).';
          Store.updateApplication(flow.appId, { paymentStatus: 'Failed', transactionId: txn, feeAmount: fee, status: 'Payment Pending' });
          saveFlow({ paymentStatus: 'Failed', transactionId: txn, failureReason: reason });
          window.location.href = 'payment-failed.html';
        }
      }, 950);
    }

    document.getElementById('pgSuccessBtn').addEventListener('click', () => runPay(true));
    document.getElementById('pgFailBtn').addEventListener('click', () => runPay(false));
  }

  /* ---------- PAGE 8: payment-success.html ---------- */
  function initSuccessPage() {
    const flow = getFlow();
    if (!flow || flow.paymentStatus !== 'Paid') { renderHeaderAndSteps(6); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(7);
    const s = Store.getSettings();
    document.getElementById('tyTitle').textContent = `Thank You, ${flow.name}!`;
    document.getElementById('tySub').textContent = `Your payment of ₹${flow.feeAmount} is confirmed. A dedicated Kredza Loan Agent has been assigned to your ${flow.product} application.`;
    document.getElementById('tyReceipt').innerHTML = `
      <div><span>Application ID</span><strong>${UI.escapeHtml(flow.appId)}</strong></div>
      <div><span>Transaction ID</span><strong>${UI.escapeHtml(flow.transactionId)}</strong></div>
      <div><span>Selected Bank</span><strong>${UI.escapeHtml(flow.selectedBank ? flow.selectedBank.name : 'Partner Bank')}</strong></div>
      <div><span>Loan Amount</span><strong>${UI.formatINR(flow.amount)}</strong></div>
      <div><span>Amount Paid</span><strong>₹${flow.feeAmount}.00</strong></div>
      <div><span>Status</span><strong class="kz-txt-green">Agent Assigned</strong></div>`;
    document.getElementById('waChannelBtn').href = s.whatsappChannelUrl;
  }

  /* ---------- PAGE 9: payment-failed.html ---------- */
  function initFailedPage() {
    const flow = getFlow();
    if (!flow || !flow.orderId) { renderHeaderAndSteps(6); return renderMissingGuard('flowMain'); }

    renderHeaderAndSteps(6);
    const s = Store.getSettings();
    document.getElementById('failReasonText').textContent = flow.failureReason || 'The payment attempt could not be completed. No money was deducted.';
    document.getElementById('failReceipt').innerHTML = `
      <div><span>Order ID</span><strong>${UI.escapeHtml(flow.orderId)}</strong></div>
      <div><span>Attempt Ref</span><strong>${UI.escapeHtml(flow.transactionId || '—')}</strong></div>
      <div><span>Application ID</span><strong>${UI.escapeHtml(flow.appId)}</strong></div>
      <div><span>Selected Bank</span><strong>${UI.escapeHtml(flow.selectedBank ? flow.selectedBank.name : 'Partner Bank')}</strong></div>
      <div><span>Amount</span><strong>₹${flow.feeAmount || 999}.00</strong></div>
      <div><span>Status</span><strong class="kz-txt-red">Failed</strong></div>`;
    document.getElementById('failSupportText').textContent = `Need help? Call ${s.supportPhone} or email ${s.supportEmail}`;
  }

  window.KredzaPages = {
    bindHeroStart,
    initStepDetails,
    initStepOtp,
    initStepProfile,
    initBankOffersPage,
    initPricingPage,
    initPaymentGatewayPage,
    initSuccessPage,
    initFailedPage
  };
})(window);
