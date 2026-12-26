/* ============================================================
   KREDZA - Full Multi-Step Loan Application Engine
   Used by Personal Loan & Business Loan detail pages
   Flow:
     hero (mobile) -> step 2 (name, mobile, amount) ->
     step 3 (OTP) -> step 4 (auto-filled + email, income, purpose,
     pincode API city/state, PAN) -> step 5 (bank offers) ->
     step 6 (₹999 Get Loan Agent pricing) -> step 7 (Payment Gateway) ->
     step 8 (Thank You + WhatsApp Channel) OR step 9 (Failed + Try Again)
   ============================================================ */

(function (window) {
  'use strict';

  const UI = window.KredzaUI;
  const Store = window.KredzaStore;

  const PURPOSES = {
    personal: [
      'Wedding / Marriage Expenses',
      'Home Renovation',
      'Medical Emergency',
      'Travel / Vacation',
      'Debt Consolidation',
      'Higher Education',
      'Consumer Durables / Gadget',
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

  function initLoanFlow(config) {
    const slug = config.productSlug; // 'personal' | 'business'
    const label = config.productLabel; // 'Personal Loan' | 'Business Loan'
    const minAmt = config.minAmount || 50000;
    const maxAmt = config.maxAmount || (slug === 'business' ? 10000000 : 5000000);
    const defaultAmt = config.defaultAmount || (slug === 'business' ? 1000000 : 500000);

    const heroForm = document.getElementById('heroMobileForm');
    const heroMobile = document.getElementById('heroMobileInput');
    const flowSection = document.getElementById('loanFlowSection');
    const flowContainer = document.getElementById('loanFlowContainer');
    const heroSection = document.getElementById('productHeroSection');
    const detailContent = document.getElementById('productDetailContent');

    if (!flowContainer) return;

    const settings = Store.getSettings();
    let otpTimer = null;

    let state = {
      step: 0, // 0 = hero landing, 2..9 = active flow steps
      productSlug: slug,
      product: label,
      appId: '',
      orderId: '',
      mobile: '',
      name: '',
      amount: defaultAmt,
      otpCode: '4829',
      otpVerified: false,
      email: '',
      monthlyIncome: slug === 'business' ? 120000 : 45000,
      purpose: PURPOSES[slug][0],
      pincode: '',
      city: '',
      state: '',
      pan: '',
      tenure: 60,
      sortBy: 'rate',
      selectedBank: null,
      feeAmount: Number(settings.agentFee) || 999,
      paymentStatus: 'Unpaid',
      transactionId: '',
      failureReason: ''
    };

    function persist() {
      Store.setFlowState(slug, state);
    }

    function openFlowStep(stepNum, scrollTop = true) {
      state.step = stepNum;
      persist();
      if (flowSection) flowSection.classList.remove('kz-hidden');
      if (heroSection && stepNum >= 2) heroSection.classList.add('kz-flow-active');
      if (detailContent && stepNum >= 2) detailContent.classList.add('kz-flow-compact');
      renderStep();
      if (scrollTop && flowSection) {
        const y = flowSection.getBoundingClientRect().top + window.scrollY - 82;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }

    function exitToLanding() {
      if (otpTimer) clearInterval(otpTimer);
      state.step = 0;
      persist();
      if (flowSection) flowSection.classList.add('kz-hidden');
      if (heroSection) heroSection.classList.remove('kz-flow-active');
      if (detailContent) detailContent.classList.remove('kz-flow-compact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Bind Hero mobile form (Step 1)
    if (heroForm && heroMobile) {
      heroMobile.addEventListener('input', () => {
        heroMobile.value = heroMobile.value.replace(/\D/g, '').slice(0, 10);
      });
      heroForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const mob = heroMobile.value.trim();
        if (!UI.isValidMobile(mob)) {
          UI.showToast('Please enter a valid 10-digit Indian mobile number.', 'error');
          heroMobile.focus();
          return;
        }
        state.mobile = mob;
        state.appId = state.appId || '';
        state.feeAmount = Number(Store.getSettings().agentFee) || 999;
        UI.showToast('Great! Let’s complete your basic details.', 'success');
        openFlowStep(2);
      });
    }

    // Secondary CTA buttons on the page to jump to hero mobile input
    document.querySelectorAll('[data-start-loan]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (heroMobile) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(() => heroMobile.focus(), 420);
        }
      });
    });

    function buildStepper(currentStep) {
      const steps = [
        { num: 2, label: 'Basic Info' },
        { num: 3, label: 'OTP Verify' },
        { num: 4, label: 'Full Details' },
        { num: 5, label: 'Bank Offers' },
        { num: 6, label: 'Agent Plan' },
        { num: 8, label: 'Done' }
      ];
      const mapStep = currentStep === 7 ? 6 : (currentStep === 9 ? 6 : currentStep);
      return `
        <div class="kz-stepper" aria-label="Application progress">
          ${steps.map((s, idx) => {
            const cls = mapStep > s.num ? 'done' : (mapStep === s.num ? 'active' : '');
            return `
              <div class="kz-step-item ${cls}">
                <div class="kz-step-dot">${mapStep > s.num ? '✓' : idx + 1}</div>
                <span>${s.label}</span>
              </div>`;
          }).join('')}
        </div>
      `;
    }

    function renderStep() {
      if (otpTimer) {
        clearInterval(otpTimer);
        otpTimer = null;
      }

      switch (state.step) {
        case 2: return renderStep2Basic();
        case 3: return renderStep3OTP();
        case 4: return renderStep4FullForm();
        case 5: return renderStep5Offers();
        case 6: return renderStep6Pricing();
        case 7: return renderStep7Gateway();
        case 8: return renderStep8ThankYou();
        case 9: return renderStep9Failed();
        default: break;
      }
    }

    /* ---------------- STEP 2: Name, Mobile, Loan Amount ---------------- */
    function renderStep2Basic() {
      flowContainer.innerHTML = `
        <div class="kz-flow-card">
          <div class="kz-flow-head">
            <button type="button" class="kz-link-btn" id="kzBackHome">← Back to ${UI.escapeHtml(label)}</button>
            <span class="kz-pill kz-pill-lime">Step 2 of 6</span>
          </div>
          ${buildStepper(2)}
          <div class="kz-flow-body">
            <h2>Tell us a bit about your ${UI.escapeHtml(label.toLowerCase())}</h2>
            <p class="kz-flow-sub">Takes less than 2 minutes. No impact on your CIBIL score.</p>

            <form id="kzStep2Form" class="kz-form-grid" novalidate>
              <div class="kz-field kz-col-2">
                <label for="s2Name">Full Name (as per PAN)</label>
                <input type="text" id="s2Name" class="kz-input" placeholder="e.g. Rohan Patel" value="${UI.escapeHtml(state.name)}" required />
              </div>

              <div class="kz-field">
                <label for="s2Mobile">Mobile Number</label>
                <div class="kz-input-prefix">
                  <span>+91</span>
                  <input type="tel" id="s2Mobile" maxlength="10" placeholder="10-digit mobile" value="${UI.escapeHtml(state.mobile)}" required />
                </div>
              </div>

              <div class="kz-field">
                <label for="s2Amount">Required Loan Amount</label>
                <div class="kz-input-prefix">
                  <span>₹</span>
                  <input type="number" id="s2Amount" min="${minAmt}" max="${maxAmt}" step="10000" value="${state.amount}" required />
                </div>
              </div>

              <div class="kz-field kz-col-2">
                <div class="kz-range-head">
                  <span>Slide to adjust amount</span>
                  <strong id="s2AmountBadge">${UI.formatINR(state.amount)}</strong>
                </div>
                <input type="range" id="s2AmountRange" class="kz-range" min="${minAmt}" max="${maxAmt}" step="10000" value="${state.amount}" />
                <div class="kz-range-marks">
                  <span>${UI.formatCompactINR(minAmt)}</span>
                  <span>${UI.formatCompactINR(maxAmt)}</span>
                </div>
              </div>

              <div class="kz-form-actions kz-col-2">
                <button type="submit" class="kz-btn kz-btn-primary kz-btn-lg">
                  Continue to OTP Verification →
                </button>
                <p class="kz-secure-note">256-bit TLS encrypted &bull; Your data stays private with Kredza</p>
              </div>
            </form>
          </div>
        </div>
      `;

      document.getElementById('kzBackHome').addEventListener('click', exitToLanding);

      const s2Mob = document.getElementById('s2Mobile');
      const s2Amt = document.getElementById('s2Amount');
      const s2Range = document.getElementById('s2AmountRange');
      const s2Badge = document.getElementById('s2AmountBadge');

      s2Mob.addEventListener('input', () => {
        s2Mob.value = s2Mob.value.replace(/\D/g, '').slice(0, 10);
      });
      s2Range.addEventListener('input', () => {
        s2Amt.value = s2Range.value;
        s2Badge.textContent = UI.formatINR(s2Range.value);
      });
      s2Amt.addEventListener('input', () => {
        const val = Math.max(minAmt, Math.min(maxAmt, Number(s2Amt.value) || minAmt));
        s2Range.value = val;
        s2Badge.textContent = UI.formatINR(Number(s2Amt.value) || 0);
      });

      document.getElementById('kzStep2Form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('s2Name').value.trim();
        const mob = s2Mob.value.trim();
        const amt = Number(s2Amt.value);

        if (name.length < 3) {
          UI.showToast('Please enter your full name (at least 3 characters).', 'error');
          return;
        }
        if (!UI.isValidMobile(mob)) {
          UI.showToast('Please enter a valid 10-digit mobile number.', 'error');
          return;
        }
        if (!amt || amt < minAmt || amt > maxAmt) {
          UI.showToast(`Loan amount must be between ${UI.formatINR(minAmt)} and ${UI.formatINR(maxAmt)}.`, 'error');
          return;
        }

        state.name = name;
        state.mobile = mob;
        state.amount = amt;
        state.otpCode = String(Math.floor(1000 + Math.random() * 9000));
        UI.showToast(`Demo OTP sent to +91 ${mob}: ${state.otpCode}`, 'info');
        openFlowStep(3);
      });
    }

    /* ---------------- STEP 3: OTP Verification ---------------- */
    function renderStep3OTP() {
      let countdown = 30;
      flowContainer.innerHTML = `
        <div class="kz-flow-card kz-flow-card-narrow">
          <div class="kz-flow-head">
            <button type="button" class="kz-link-btn" id="kzBackS2">← Edit Details</button>
            <span class="kz-pill kz-pill-lime">Step 3 of 6</span>
          </div>
          ${buildStepper(3)}
          <div class="kz-flow-body kz-center">
            <div class="kz-otp-badge-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg></div>
            <h2>Verify your mobile number</h2>
            <p class="kz-flow-sub">We sent a 4-digit OTP to <strong>+91 ${UI.escapeHtml(state.mobile)}</strong></p>

            <div class="kz-demo-otp-banner">
              <span>Demo Mode OTP:</span>
              <strong id="kzDemoOtpCode">${state.otpCode}</strong>
              <button type="button" class="kz-mini-btn" id="kzAutoFillOtp">Auto-fill</button>
            </div>

            <form id="kzOtpForm">
              <div class="kz-otp-inputs" id="kzOtpInputs">
                <input type="text" inputmode="numeric" maxlength="1" class="kz-otp-box" aria-label="OTP Digit 1" />
                <input type="text" inputmode="numeric" maxlength="1" class="kz-otp-box" aria-label="OTP Digit 2" />
                <input type="text" inputmode="numeric" maxlength="1" class="kz-otp-box" aria-label="OTP Digit 3" />
                <input type="text" inputmode="numeric" maxlength="1" class="kz-otp-box" aria-label="OTP Digit 4" />
              </div>

              <div class="kz-otp-meta">
                <span id="kzOtpCountdown">Resend OTP in <strong>${countdown}s</strong></span>
                <button type="button" class="kz-link-btn" id="kzResendOtp" disabled>Resend OTP</button>
              </div>

              <button type="submit" class="kz-btn kz-btn-primary kz-btn-lg kz-btn-block">
                Verify &amp; Continue →
              </button>
            </form>
          </div>
        </div>
      `;

      document.getElementById('kzBackS2').addEventListener('click', () => openFlowStep(2));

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

      document.getElementById('kzAutoFillOtp').addEventListener('click', () => {
        state.otpCode.split('').forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
      });

      const resendBtn = document.getElementById('kzResendOtp');
      const countEl = document.getElementById('kzOtpCountdown');
      otpTimer = setInterval(() => {
        countdown -= 1;
        if (countdown <= 0) {
          clearInterval(otpTimer);
          otpTimer = null;
          countEl.textContent = "Didn't receive OTP?";
          resendBtn.disabled = false;
        } else {
          countEl.innerHTML = `Resend OTP in <strong>${countdown}s</strong>`;
        }
      }, 1000);

      resendBtn.addEventListener('click', () => {
        state.otpCode = String(Math.floor(1000 + Math.random() * 9000));
        document.getElementById('kzDemoOtpCode').textContent = state.otpCode;
        boxes.forEach(b => b.value = '');
        boxes[0].focus();
        UI.showToast(`New Demo OTP: ${state.otpCode}`, 'info');
        resendBtn.disabled = true;
        renderStep3OTP();
      });

      document.getElementById('kzOtpForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const entered = boxes.map(b => b.value).join('');
        if (entered.length < 4) {
          UI.showToast('Please enter the 4-digit OTP.', 'error');
          return;
        }
        if (entered !== state.otpCode && entered !== '1234') {
          UI.showToast(`Invalid OTP. Use demo OTP: ${state.otpCode}`, 'error');
          return;
        }
        state.otpVerified = true;
        UI.showToast('Mobile number verified successfully!', 'success');
        openFlowStep(4);
      });
    }

    /* ---------------- STEP 4: Full Application Form (Auto-filled + Pincode API + PAN) ---------------- */
    function renderStep4FullForm() {
      const purposes = PURPOSES[slug] || PURPOSES.personal;
      flowContainer.innerHTML = `
        <div class="kz-flow-card">
          <div class="kz-flow-head">
            <button type="button" class="kz-link-btn" id="kzBackS3">← Back</button>
            <span class="kz-pill kz-pill-lime">Step 4 of 6</span>
          </div>
          ${buildStepper(4)}
          <div class="kz-flow-body">
            <h2>Complete your profile to unlock bank offers</h2>
            <p class="kz-flow-sub">Your basic details are auto-filled below. Enter your pincode to automatically detect City &amp; State.</p>

            <form id="kzStep4Form" class="kz-form-grid" novalidate>
              <div class="kz-field">
                <label for="s4Name">Full Name <span class="kz-auto-tag">Auto-filled</span></label>
                <input type="text" id="s4Name" class="kz-input is-prefilled" value="${UI.escapeHtml(state.name)}" required />
              </div>

              <div class="kz-field">
                <label for="s4Mobile">Mobile Number <span class="kz-verified-tag">✓ OTP Verified</span></label>
                <div class="kz-input-prefix is-prefilled">
                  <span>+91</span>
                  <input type="tel" id="s4Mobile" maxlength="10" value="${UI.escapeHtml(state.mobile)}" readonly />
                </div>
              </div>

              <div class="kz-field">
                <label for="s4Amount">Loan Amount <span class="kz-auto-tag">Auto-filled</span></label>
                <div class="kz-input-prefix is-prefilled">
                  <span>₹</span>
                  <input type="number" id="s4Amount" min="${minAmt}" max="${maxAmt}" step="10000" value="${state.amount}" required />
                </div>
              </div>

              <div class="kz-field">
                <label for="s4Email">Email ID *</label>
                <input type="email" id="s4Email" class="kz-input" placeholder="you@example.com" value="${UI.escapeHtml(state.email)}" required />
              </div>

              <div class="kz-field">
                <label for="s4Income">${slug === 'business' ? 'Monthly Business Income (₹) *' : 'Monthly Income (₹) *'}</label>
                <div class="kz-input-prefix">
                  <span>₹</span>
                  <input type="number" id="s4Income" min="10000" step="1000" placeholder="e.g. 50000" value="${state.monthlyIncome}" required />
                </div>
              </div>

              <div class="kz-field">
                <label for="s4Purpose">Loan Purpose *</label>
                <select id="s4Purpose" class="kz-input" required>
                  ${purposes.map(p => `<option value="${UI.escapeHtml(p)}" ${state.purpose === p ? 'selected' : ''}>${UI.escapeHtml(p)}</option>`).join('')}
                </select>
              </div>

              <div class="kz-field">
                <label for="s4Pincode">Pincode (Auto-fill City &amp; State) *</label>
                <input type="tel" id="s4Pincode" class="kz-input" maxlength="6" placeholder="e.g. 380015" value="${UI.escapeHtml(state.pincode)}" required />
                <small id="s4PinStatus" class="kz-field-hint">Enter 6-digit pincode to auto-fill City &amp; State</small>
              </div>

              <div class="kz-field">
                <label for="s4Pan">PAN Number *</label>
                <input type="text" id="s4Pan" class="kz-input" maxlength="10" style="text-transform:uppercase" placeholder="ABCDE1234F" value="${UI.escapeHtml(state.pan)}" required />
                <small class="kz-field-hint">Format: 5 letters, 4 digits, 1 letter</small>
              </div>

              <div class="kz-field">
                <label for="s4City">City *</label>
                <input type="text" id="s4City" class="kz-input" placeholder="Auto-filled from pincode" value="${UI.escapeHtml(state.city)}" required />
              </div>

              <div class="kz-field">
                <label for="s4State">State *</label>
                <input type="text" id="s4State" class="kz-input" placeholder="Auto-filled from pincode" value="${UI.escapeHtml(state.state)}" required />
              </div>

              <div class="kz-form-actions kz-col-2">
                <button type="submit" class="kz-btn kz-btn-primary kz-btn-lg">
                  Submit &amp; View Matched Bank Offers →
                </button>
                <p class="kz-secure-note">✓ Soft check only &bull; Instant eligibility across 8+ partner banks</p>
              </div>
            </form>
          </div>
        </div>
      `;

      document.getElementById('kzBackS3').addEventListener('click', () => openFlowStep(2));

      const pinInput = document.getElementById('s4Pincode');
      const cityInput = document.getElementById('s4City');
      const stateInput = document.getElementById('s4State');
      const pinStatus = document.getElementById('s4PinStatus');
      UI.bindPincodeAutoFill({ pinInput, cityInput, stateInput, statusEl: pinStatus });

      const panInput = document.getElementById('s4Pan');
      panInput.addEventListener('input', () => {
        panInput.value = panInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
      });

      document.getElementById('kzStep4Form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('s4Name').value.trim();
        const amt = Number(document.getElementById('s4Amount').value);
        const email = document.getElementById('s4Email').value.trim();
        const income = Number(document.getElementById('s4Income').value);
        const purpose = document.getElementById('s4Purpose').value;
        const pincode = pinInput.value.trim();
        const city = cityInput.value.trim();
        const st = stateInput.value.trim();
        const pan = panInput.value.trim().toUpperCase();

        if (name.length < 3) return UI.showToast('Enter a valid full name.', 'error');
        if (!UI.isValidEmail(email)) return UI.showToast('Enter a valid email address.', 'error');
        if (!income || income < 10000) return UI.showToast('Enter monthly income of at least ₹10,000.', 'error');
        if (!UI.isValidPincode(pincode)) return UI.showToast('Enter a valid 6-digit pincode.', 'error');
        if (!city || !st) return UI.showToast('City and State are required.', 'error');
        if (!UI.isValidPAN(pan)) return UI.showToast('Enter a valid PAN number (e.g. ABCDE1234F).', 'error');

        state.name = name;
        state.amount = amt;
        state.email = email;
        state.monthlyIncome = income;
        state.purpose = purpose;
        state.pincode = pincode;
        state.city = city;
        state.state = st;
        state.pan = pan;

        // Save application into KredzaStore (visible immediately in Admin Panel)
        const saved = Store.saveApplication({
          id: state.appId || undefined,
          product: label,
          productSlug: slug,
          name: state.name,
          mobile: state.mobile,
          email: state.email,
          amount: state.amount,
          monthlyIncome: state.monthlyIncome,
          purpose: state.purpose,
          pincode: state.pincode,
          city: state.city,
          state: state.state,
          pan: state.pan,
          tenure: state.tenure,
          feeAmount: Number(Store.getSettings().agentFee) || 999,
          paymentStatus: state.paymentStatus || 'Unpaid',
          status: 'New'
        });
        state.appId = saved.id;

        UI.showToast('Details submitted! Matching best bank offers for you...', 'success');
        openFlowStep(5);
      });
    }

    /* ---------------- STEP 5: Matched Bank Offers ---------------- */
    function computeOffers() {
      const banks = Store.getBankOffers(slug);
      const income = Number(state.monthlyIncome) || 25000;
      const requested = Number(state.amount) || defaultAmt;

      let computed = banks.map(b => {
        const baseRate = slug === 'business' ? Number(b.rateBusiness) : Number(b.ratePersonal);
        const maxCap = slug === 'business' ? Number(b.maxAmountBusiness) : Number(b.maxAmountPersonal);
        // Slightly reward higher income with better effective rate
        const rateAdj = income >= 100000 ? -0.35 : (income >= 50000 ? -0.15 : 0.15);
        const finalRate = Math.max(8.5, Number((baseRate + rateAdj).toFixed(2)));
        const multiplier = slug === 'business' ? 18 : 22;
        const eligibleMax = Math.min(maxCap, Math.max(requested, Math.round((income * multiplier) / 10000) * 10000));
        const meetsIncome = income >= (Number(b.minIncome) || 15000);
        const approvalScore = meetsIncome ? Math.min(97, Math.round(78 + (income / 10000) * 1.4 + (b.rating - 4.3) * 10)) : 62;
        const emi = UI.calcEMI(requested, finalRate, state.tenure);

        return Object.assign({}, b, {
          finalRate,
          eligibleMax,
          emi,
          approvalScore,
          eligible: meetsIncome
        });
      });

      if (state.sortBy === 'emi') computed.sort((a, b) => a.emi - b.emi);
      else if (state.sortBy === 'approval') computed.sort((a, b) => b.approvalScore - a.approvalScore);
      else computed.sort((a, b) => a.finalRate - b.finalRate);

      return computed;
    }

    function renderStep5Offers() {
      const offers = computeOffers();
      const fee = Number(Store.getSettings().agentFee) || 999;

      flowContainer.innerHTML = `
        <div class="kz-flow-card">
          <div class="kz-flow-head">
            <button type="button" class="kz-link-btn" id="kzEditS4">← Edit Application</button>
            <span class="kz-pill kz-pill-lime">${offers.length} Matched Offers</span>
          </div>
          ${buildStepper(5)}
          <div class="kz-flow-body">
            <div class="kz-offer-summary-bar">
              <div>
                <span class="kz-mini-label">Applicant</span>
                <strong>${UI.escapeHtml(state.name)}</strong>
              </div>
              <div>
                <span class="kz-mini-label">Loan Amount</span>
                <strong>${UI.formatINR(state.amount)}</strong>
              </div>
              <div>
                <span class="kz-mini-label">Monthly Income</span>
                <strong>${UI.formatINR(state.monthlyIncome)}</strong>
              </div>
              <div>
                <span class="kz-mini-label">Location</span>
                <strong>${UI.escapeHtml(state.city)}, ${UI.escapeHtml(state.state)}</strong>
              </div>
              <div>
                <span class="kz-mini-label">App ID</span>
                <strong>${UI.escapeHtml(state.appId)}</strong>
              </div>
            </div>

            <div class="kz-offers-toolbar">
              <div>
                <h2>Congratulations, ${UI.escapeHtml(state.name.split(' ')[0])}! Here are your bank offers</h2>
                <p class="kz-flow-sub">Select a preferred bank to proceed with your dedicated Loan Agent (₹${fee}).</p>
              </div>
              <div class="kz-toolbar-controls">
                <label class="kz-inline-ctrl">
                  <span>Tenure</span>
                  <select id="kzOfferTenure" class="kz-select-sm">
                    ${[12, 24, 36, 48, 60, 72].map(m => `<option value="${m}" ${state.tenure === m ? 'selected' : ''}>${m} months (${m / 12} yr)</option>`).join('')}
                  </select>
                </label>
                <label class="kz-inline-ctrl">
                  <span>Sort</span>
                  <select id="kzOfferSort" class="kz-select-sm">
                    <option value="rate" ${state.sortBy === 'rate' ? 'selected' : ''}>Lowest Interest Rate</option>
                    <option value="emi" ${state.sortBy === 'emi' ? 'selected' : ''}>Lowest Monthly EMI</option>
                    <option value="approval" ${state.sortBy === 'approval' ? 'selected' : ''}>Highest Approval Chance</option>
                  </select>
                </label>
              </div>
            </div>

            <div class="kz-offers-list">
              ${offers.map(bank => `
                <div class="kz-offer-card ${bank.eligible ? '' : 'is-soft'}">
                  <div class="kz-offer-bank">
                    <div class="kz-bank-avatar" style="background:${UI.escapeHtml(bank.color)}">${UI.escapeHtml(bank.shortCode)}</div>
                    <div>
                      <div class="kz-offer-name-row">
                        <h3>${UI.escapeHtml(bank.name)}</h3>
                        <span class="kz-tag-soft">${UI.escapeHtml(bank.tag || 'Partner Bank')}</span>
                      </div>
                      <p class="kz-offer-meta">${bank.rating}/5 Rating &bull; Disbursal in ${UI.escapeHtml(bank.disbursalTime)} &bull; Fee: ${UI.escapeHtml(bank.processingFee)}</p>
                    </div>
                  </div>
                  <div class="kz-offer-metrics">
                    <div>
                      <span>Interest Rate</span>
                      <strong>${bank.finalRate}% <small>p.a.</small></strong>
                    </div>
                    <div>
                      <span>Est. EMI (${state.tenure}m)</span>
                      <strong>${UI.formatINR(bank.emi)}<small>/mo</small></strong>
                    </div>
                    <div>
                      <span>Max Eligible</span>
                      <strong>${UI.formatCompactINR(bank.eligibleMax)}</strong>
                    </div>
                    <div>
                      <span>Approval Chance</span>
                      <strong class="${bank.approvalScore >= 85 ? 'kz-txt-green' : 'kz-txt-amber'}">${bank.approvalScore}%</strong>
                    </div>
                  </div>
                  <div class="kz-offer-cta">
                    <button type="button" class="kz-btn kz-btn-primary kz-apply-bank-btn" data-bank-id="${UI.escapeHtml(bank.id)}">
                      Apply →
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      document.getElementById('kzEditS4').addEventListener('click', () => openFlowStep(4));
      document.getElementById('kzOfferTenure').addEventListener('change', (e) => {
        state.tenure = Number(e.target.value);
        persist();
        renderStep5Offers();
      });
      document.getElementById('kzOfferSort').addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        persist();
        renderStep5Offers();
      });

      document.querySelectorAll('.kz-apply-bank-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const bankId = btn.getAttribute('data-bank-id');
          const picked = offers.find(o => o.id === bankId);
          if (!picked) return;
          state.selectedBank = picked;
          state.feeAmount = Number(Store.getSettings().agentFee) || 999;
          state.orderId = state.orderId || ('ORD-' + Date.now().toString().slice(-7));
          if (state.appId) {
            Store.updateApplication(state.appId, {
              selectedBank: picked.name,
              selectedBankRate: picked.finalRate,
              estimatedEmi: picked.emi,
              tenure: state.tenure,
              feeAmount: state.feeAmount,
              status: 'Offer Selected'
            });
          }
          openFlowStep(6);
        });
      });
    }

    /* ---------------- STEP 6: ₹999 Get Loan Agent Pricing Page ---------------- */
    function renderStep6Pricing() {
      const s = Store.getSettings();
      const fee = Number(s.agentFee) || 999;
      state.feeAmount = fee;
      const bank = state.selectedBank;

      flowContainer.innerHTML = `
        <div class="kz-flow-card">
          <div class="kz-flow-head">
            <button type="button" class="kz-link-btn" id="kzBackS5">← Change Bank</button>
            <span class="kz-pill kz-pill-lime">Agent Concierge Plan</span>
          </div>
          ${buildStepper(6)}
          <div class="kz-flow-body">
            <div class="kz-pricing-grid">
              <div class="kz-pricing-left">
                <span class="kz-eyebrow">SELECTED BANK OFFER</span>
                <div class="kz-selected-bank-box">
                  <div class="kz-bank-avatar lg" style="background:${UI.escapeHtml(bank ? bank.color : '#4b45ff')}">${UI.escapeHtml(bank ? bank.shortCode : 'KZ')}</div>
                  <div>
                    <h3>${UI.escapeHtml(bank ? bank.name : 'Partner Bank')}</h3>
                    <p>${UI.escapeHtml(label)} &bull; App ID: <strong>${UI.escapeHtml(state.appId)}</strong></p>
                  </div>
                </div>

                <div class="kz-kv-list">
                  <div><span>Loan Amount</span><strong>${UI.formatINR(state.amount)}</strong></div>
                  <div><span>Interest Rate</span><strong>${bank ? bank.finalRate : '10.50'}% p.a.</strong></div>
                  <div><span>Estimated Monthly EMI</span><strong>${bank ? UI.formatINR(bank.emi) : '—'} / mo</strong></div>
                  <div><span>Selected Tenure</span><strong>${state.tenure} Months</strong></div>
                  <div><span>Applicant</span><strong>${UI.escapeHtml(state.name)}</strong></div>
                  <div><span>Location</span><strong>${UI.escapeHtml(state.city)}, ${UI.escapeHtml(state.state)}</strong></div>
                </div>

                <div class="kz-trust-strip">
                  <span>✓ Dedicated Relationship Manager</span>
                  <span>✓ Direct Bank Desk Login</span>
                  <span>✓ Priority Support on WhatsApp</span>
                </div>
              </div>

              <div class="kz-pricing-card">
                <div class="kz-pricing-badge">MOST POPULAR</div>
                <h3>${UI.escapeHtml(s.agentPlanTitle || 'Get Loan Agent')}</h3>
                <p class="kz-pricing-sub">${UI.escapeHtml(s.agentPlanSubtitle || 'Dedicated loan advisor for fast-track approval & documentation.')}</p>

                <div class="kz-price-display">
                  <span class="kz-price-amt">₹${fee}</span>
                  <span class="kz-price-note">one-time service fee ${s.gstIncluded ? '(incl. GST)' : ''}</span>
                </div>

                <ul class="kz-check-list">
                  <li>Dedicated Loan Agent assigned within 15 minutes</li>
                  <li>Priority bank file submission with ${UI.escapeHtml(bank ? bank.name : 'selected bank')}</li>
                  <li>Complete document verification &amp; CIBIL guidance</li>
                  <li>Negotiation support for lowest possible ROI</li>
                  <li>Instant WhatsApp Channel updates &amp; tracking</li>
                  <li>Backup offer assistance from 7+ other partner banks</li>
                </ul>

                <button type="button" class="kz-btn kz-btn-lime kz-btn-lg kz-btn-block" id="kzProceedPaymentBtn">
                  Proceed to Pay ₹${fee} →
                </button>
                <p class="kz-pricing-footnote">256-bit Encrypted Checkout &bull; Instant Confirmation &amp; Receipt</p>
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('kzBackS5').addEventListener('click', () => openFlowStep(5));
      document.getElementById('kzProceedPaymentBtn').addEventListener('click', () => {
        state.orderId = state.orderId || ('ORD-' + Date.now().toString().slice(-7));
        openFlowStep(7);
      });
    }

    /* ---------------- STEP 7: Simulated Payment Gateway ---------------- */
    function renderStep7Gateway() {
      const fee = Number(Store.getSettings().agentFee) || 999;
      const bank = state.selectedBank;

      flowContainer.innerHTML = `
        <div class="kz-pg-shell">
          <div class="kz-pg-card">
            <div class="kz-pg-header">
              <div class="kz-pg-merchant">
                <img src="assets/img/kredza-logo.png" alt="Kredza" class="kz-pg-logo" />
                <div>
                  <strong>Kredza Checkout</strong>
                  <span>Order #${UI.escapeHtml(state.orderId)} &bull; ${UI.escapeHtml(bank ? bank.name : label)}</span>
                </div>
              </div>
              <div class="kz-pg-amount">
                <span>Payable</span>
                <strong>₹${fee}.00</strong>
              </div>
            </div>

            <div class="kz-pg-body">
              <div class="kz-pg-methods" role="tablist">
                <button type="button" class="kz-pg-tab active" data-method="upi">UPI / QR</button>
                <button type="button" class="kz-pg-tab" data-method="card">Card</button>
                <button type="button" class="kz-pg-tab" data-method="netbank">Net Banking</button>
                <button type="button" class="kz-pg-tab" data-method="wallet">Wallets</button>
              </div>

              <div class="kz-pg-pane" id="kzPgPane">
                <!-- Dynamic payment tab content -->
              </div>

              <div class="kz-pg-demo-bar">
                <span class="kz-pill kz-pill-indigo">Demo Gateway Mode</span>
                <p>Test both outcomes requested in your flow:</p>
                <div class="kz-pg-actions">
                  <button type="button" class="kz-btn kz-btn-primary kz-btn-lg" id="kzPaySuccessBtn">
                    Pay ₹${fee} Now (Success)
                  </button>
                  <button type="button" class="kz-btn kz-btn-danger-outline" id="kzPayFailBtn">
                    Simulate Payment Failed
                  </button>
                </div>
              </div>

              <div class="kz-pg-footer-meta">
                <span>256-bit TLS Encrypted</span>
                <button type="button" class="kz-link-btn" id="kzCancelPg">← Back to Pricing</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const pane = document.getElementById('kzPgPane');
      const panes = {
        upi: `
          <div class="kz-pg-form">
            <label>Pay via UPI ID (Google Pay, PhonePe, Paytm, BHIM)</label>
            <input type="text" class="kz-input" value="kredza.user@okaxis" placeholder="yourname@upi" />
            <div class="kz-upi-chips">
              <span>GPay</span><span>PhonePe</span><span>Paytm</span><span>BHIM</span>
            </div>
          </div>`,
        card: `
          <div class="kz-pg-form">
            <label>Card Number</label>
            <input type="text" class="kz-input" value="4111 •••• •••• 1111" placeholder="1234 5678 9012 3456" />
            <div class="kz-pg-row">
              <div><label>Expiry</label><input type="text" class="kz-input" value="08/29" /></div>
              <div><label>CVV</label><input type="password" class="kz-input" value="123" maxlength="3" /></div>
            </div>
          </div>`,
        netbank: `
          <div class="kz-pg-form">
            <label>Select Your Bank</label>
            <select class="kz-input">
              <option>HDFC Bank NetBanking</option>
              <option>ICICI Bank NetBanking</option>
              <option>State Bank of India</option>
              <option>Axis Bank</option>
              <option>Kotak Mahindra Bank</option>
            </select>
          </div>`,
        wallet: `
          <div class="kz-pg-form">
            <label>Choose Wallet</label>
            <div class="kz-upi-chips">
              <span>Amazon Pay</span><span>Paytm Wallet</span><span>PhonePe</span><span>MobiKwik</span>
            </div>
          </div>`
      };

      pane.innerHTML = panes.upi;
      document.querySelectorAll('.kz-pg-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.kz-pg-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          pane.innerHTML = panes[tab.dataset.method] || panes.upi;
        });
      });

      document.getElementById('kzCancelPg').addEventListener('click', () => openFlowStep(6));

      function processPayment(isSuccess) {
        const sBtn = document.getElementById('kzPaySuccessBtn');
        const fBtn = document.getElementById('kzPayFailBtn');
        sBtn.disabled = true;
        fBtn.disabled = true;
        sBtn.innerHTML = `<span class="kz-spinner"></span> Processing Payment...`;

        setTimeout(() => {
          if (isSuccess) {
            state.paymentStatus = 'Paid';
            state.transactionId = 'PAY_KRZ' + Math.floor(1000000 + Math.random() * 9000000);
            state.failureReason = '';
            if (state.appId) {
              Store.updateApplication(state.appId, {
                paymentStatus: 'Paid',
                transactionId: state.transactionId,
                feeAmount: fee,
                status: 'Agent Assigned'
              });
            }
            UI.showToast('Payment of ₹' + fee + ' successful!', 'success');
            openFlowStep(8);
          } else {
            state.paymentStatus = 'Failed';
            state.transactionId = 'PAY_FAIL_' + Math.floor(10000 + Math.random() * 90000);
            state.failureReason = 'Bank server did not respond in time (Simulated UPI/Card timeout).';
            if (state.appId) {
              Store.updateApplication(state.appId, {
                paymentStatus: 'Failed',
                transactionId: state.transactionId,
                feeAmount: fee,
                status: 'Payment Pending'
              });
            }
            UI.showToast('Payment failed. You can try again safely.', 'error');
            openFlowStep(9);
          }
        }, 1100);
      }

      document.getElementById('kzPaySuccessBtn').addEventListener('click', () => processPayment(true));
      document.getElementById('kzPayFailBtn').addEventListener('click', () => processPayment(false));
    }

    /* ---------------- STEP 8: Payment Success -> Thank You Page + WhatsApp Channel ---------------- */
    function renderStep8ThankYou() {
      const s = Store.getSettings();
      const bank = state.selectedBank;

      flowContainer.innerHTML = `
        <div class="kz-flow-card kz-flow-card-narrow">
          <div class="kz-flow-body kz-center kz-result-body">
            <div class="kz-result-icon is-success">✓</div>
            <span class="kz-pill kz-pill-green">Payment Successful</span>
            <h2>Thank You, ${UI.escapeHtml(state.name)}!</h2>
            <p class="kz-flow-sub">Your payment of <strong>₹${state.feeAmount}</strong> is confirmed and a dedicated Kredza Loan Agent has been assigned to your ${UI.escapeHtml(label)} application.</p>

            <div class="kz-receipt-box">
              <div><span>Application ID</span><strong>${UI.escapeHtml(state.appId)}</strong></div>
              <div><span>Transaction ID</span><strong>${UI.escapeHtml(state.transactionId)}</strong></div>
              <div><span>Selected Bank</span><strong>${UI.escapeHtml(bank ? bank.name : 'Partner Bank')}</strong></div>
              <div><span>Loan Amount</span><strong>${UI.formatINR(state.amount)}</strong></div>
              <div><span>Amount Paid</span><strong>₹${state.feeAmount}.00</strong></div>
              <div><span>Status</span><strong class="kz-txt-green">Agent Assigned</strong></div>
            </div>

            <div class="kz-wa-cta-box">
              <div class="kz-wa-title">Get Instant Approval Updates &amp; Daily Offers</div>
              <p>Join our official Kredza WhatsApp Channel for live loan tips, bank rate drops, and priority updates.</p>
              <a href="${UI.escapeHtml(s.whatsappChannelUrl)}" target="_blank" rel="noopener" class="kz-btn kz-btn-whatsapp kz-btn-lg kz-btn-block">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.67-1.42 1.28-1.95 1.36-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.14.31-.29.48-.14.17-.3.38-.43.5-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.36z"/></svg>
                Join Our WhatsApp Channel
              </a>
            </div>

            <div class="kz-result-actions">
              <button type="button" class="kz-btn kz-btn-outline" onclick="window.print()">Print Receipt</button>
              <a href="index.html" class="kz-btn kz-btn-dark" id="kzStartFreshBtn">Back to Home</a>
            </div>
          </div>
        </div>
      `;

      document.getElementById('kzStartFreshBtn').addEventListener('click', () => {
        Store.clearFlowState(slug);
      });
    }

    /* ---------------- STEP 9: Payment Failed -> Failed Page + Try Again ---------------- */
    function renderStep9Failed() {
      const s = Store.getSettings();
      flowContainer.innerHTML = `
        <div class="kz-flow-card kz-flow-card-narrow">
          <div class="kz-flow-body kz-center kz-result-body">
            <div class="kz-result-icon is-failed">✕</div>
            <span class="kz-pill kz-pill-red">Payment Failed</span>
            <h2>Oops! Your payment couldn’t go through</h2>
            <p class="kz-flow-sub">${UI.escapeHtml(state.failureReason || 'The transaction was interrupted. No money has been deducted from your account.')}</p>

            <div class="kz-receipt-box is-failed">
              <div><span>Order ID</span><strong>${UI.escapeHtml(state.orderId)}</strong></div>
              <div><span>Attempt Ref</span><strong>${UI.escapeHtml(state.transactionId)}</strong></div>
              <div><span>Application ID</span><strong>${UI.escapeHtml(state.appId)}</strong></div>
              <div><span>Selected Bank</span><strong>${UI.escapeHtml(state.selectedBank ? state.selectedBank.name : 'Partner Bank')}</strong></div>
              <div><span>Amount</span><strong>₹${state.feeAmount}.00</strong></div>
              <div><span>Status</span><strong class="kz-txt-red">Failed</strong></div>
            </div>

            <p class="kz-flow-sub-sm">Don't worry — your application and selected bank offer are safely saved.</p>

            <div class="kz-result-actions">
              <button type="button" class="kz-btn kz-btn-primary kz-btn-lg" id="kzTryAgainBtn">
                ↻ Try Again (Open Payment Gateway)
              </button>
              <button type="button" class="kz-btn kz-btn-outline" id="kzBackToPricing">
                View Plan Details
              </button>
            </div>
            <p class="kz-secure-note" style="margin-top:16px">Need help? Call ${UI.escapeHtml(s.supportPhone)} or email ${UI.escapeHtml(s.supportEmail)}</p>
          </div>
        </div>
      `;

      // Clicking "Try Again" re-opens the Payment Gateway directly!
      document.getElementById('kzTryAgainBtn').addEventListener('click', () => {
        UI.showToast('Re-opening Payment Gateway...', 'info');
        openFlowStep(7);
      });
      document.getElementById('kzBackToPricing').addEventListener('click', () => openFlowStep(6));
    }

    // Resume flow if user just returned or refreshed mid-payment/mid-form
    const savedState = Store.getFlowState(slug);
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset') === '1') {
      Store.clearFlowState(slug);
    } else if (savedState && savedState.step >= 2 && savedState.step <= 9) {
      // Show subtle resume banner instead of abruptly hiding the landing page
      const resumeBar = document.createElement('div');
      resumeBar.className = 'kz-resume-bar';
      resumeBar.innerHTML = `
        <div class="kz-container kz-resume-inner">
          <span>You have an in-progress <strong>${UI.escapeHtml(label)}</strong> application (${UI.escapeHtml(savedState.name || savedState.mobile)}).</span>
          <div class="kz-resume-btns">
            <button type="button" class="kz-btn kz-btn-lime kz-btn-sm" id="kzResumeFlowBtn">Resume Application</button>
            <button type="button" class="kz-btn kz-btn-ghost-light kz-btn-sm" id="kzDiscardFlowBtn">Start New</button>
          </div>
        </div>`;
      if (heroSection && heroSection.parentNode) {
        heroSection.parentNode.insertBefore(resumeBar, heroSection);
      }
      document.getElementById('kzResumeFlowBtn').addEventListener('click', () => {
        state = Object.assign(state, savedState);
        resumeBar.remove();
        openFlowStep(state.step);
      });
      document.getElementById('kzDiscardFlowBtn').addEventListener('click', () => {
        Store.clearFlowState(slug);
        resumeBar.remove();
      });
    }
  }

  window.KredzaLoanFlow = { init: initLoanFlow };
})(window);
