/* ============================================================
   KREDZA - Lead Generation Forms + EMI Calculator Engine
   Used by Home Loan, Mortgage Loan, Machinery Loan,
   Balance Transfer, Become Partner, and Homepage EMI Widget
   ============================================================ */

(function (window) {
  'use strict';

  const UI = window.KredzaUI;
  const Store = window.KredzaStore;

  function initLeadForm(options) {
    const form = document.getElementById(options.formId || 'kzLeadForm');
    if (!form) return;

    const pinInput = form.querySelector('[name="pincode"]');
    const cityInput = form.querySelector('[name="city"]');
    const stateInput = form.querySelector('[name="state"]');
    const pinStatus = form.querySelector('.kz-pin-status');
    const mobileInput = form.querySelector('[name="mobile"]');

    if (mobileInput) {
      mobileInput.addEventListener('input', () => {
        mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
      });
    }

    if (pinInput && cityInput && stateInput) {
      UI.bindPincodeAutoFill({ pinInput, cityInput, stateInput, statusEl: pinStatus });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const mobile = String(fd.get('mobile') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const pincode = String(fd.get('pincode') || '').trim();
      const city = String(fd.get('city') || '').trim();
      const state = String(fd.get('state') || '').trim();

      if (name.length < 3) return UI.showToast('Please enter your full name.', 'error');
      if (!UI.isValidMobile(mobile)) return UI.showToast('Please enter a valid 10-digit mobile number.', 'error');
      if (email && !UI.isValidEmail(email)) return UI.showToast('Please enter a valid email address.', 'error');

      let record;
      if (options.type === 'partner') {
        record = Store.addPartnerLead({
          name,
          mobile,
          email,
          pincode,
          city,
          state,
          partnerType: String(fd.get('partnerType') || 'DSA / Loan Consultant'),
          monthlyVolume: String(fd.get('monthlyVolume') || '₹10L - ₹25L / month'),
          panGst: String(fd.get('panGst') || '').trim().toUpperCase()
        });
      } else {
        record = Store.addLead({
          product: options.productName,
          name,
          mobile,
          email,
          amount: Number(fd.get('amount')) || 0,
          pincode,
          city,
          state,
          extra: String(fd.get('extra') || '').trim()
        });
      }

      const wrap = form.closest('.kz-lead-card') || form.parentElement;
      const waUrl = Store.getSettings().whatsappChannelUrl;
      wrap.innerHTML = `
        <div class="kz-lead-success">
          <div class="kz-result-icon is-success">✓</div>
          <h3>Request Received!</h3>
          <p>Thank you, <strong>${UI.escapeHtml(name)}</strong>. Our ${options.type === 'partner' ? 'Partner Onboarding' : UI.escapeHtml(options.productName)} specialist will call you on <strong>+91 ${UI.escapeHtml(mobile)}</strong> shortly.</p>
          <div class="kz-lead-ref">Reference ID: <strong>${UI.escapeHtml(record.id)}</strong></div>
          <div class="kz-lead-success-actions">
            <a href="${UI.escapeHtml(waUrl)}" target="_blank" rel="noopener" class="kz-btn kz-btn-whatsapp kz-btn-block">Join WhatsApp Channel</a>
            <button type="button" class="kz-btn kz-btn-outline kz-btn-block" onclick="window.location.reload()">Submit Another Inquiry</button>
          </div>
        </div>
      `;
      UI.showToast(`${options.type === 'partner' ? 'Partner inquiry' : 'Lead'} submitted (${record.id})!`, 'success');
    });
  }

  function initEMICalculator(cfg) {
    const root = document.getElementById(cfg.rootId || 'kzEmiCalc');
    if (!root) return;

    const amtR = root.querySelector('[data-emi="amount"]');
    const rateR = root.querySelector('[data-emi="rate"]');
    const tenR = root.querySelector('[data-emi="tenure"]');

    const amtV = root.querySelector('[data-out="amount"]');
    const rateV = root.querySelector('[data-out="rate"]');
    const tenV = root.querySelector('[data-out="tenure"]');

    const emiOut = root.querySelector('[data-out="emi"]');
    const intOut = root.querySelector('[data-out="interest"]');
    const totOut = root.querySelector('[data-out="total"]');
    const donut = root.querySelector('[data-out="donut"]');

    function update() {
      const P = Number(amtR.value);
      const R = Number(rateR.value);
      const Y = Number(tenR.value);
      const N = Y * 12;

      const emi = UI.calcEMI(P, R, N);
      const total = emi * N;
      const interest = Math.max(0, total - P);
      const pPct = total > 0 ? Math.round((P / total) * 100) : 50;

      if (amtV) amtV.textContent = UI.formatINR(P);
      if (rateV) rateV.textContent = R.toFixed(2) + '%';
      if (tenV) tenV.textContent = Y + (Y === 1 ? ' Year' : ' Years');
      if (emiOut) emiOut.textContent = UI.formatINR(emi);
      if (intOut) intOut.textContent = UI.formatINR(interest);
      if (totOut) totOut.textContent = UI.formatINR(total);
      if (donut) {
        donut.style.background = `conic-gradient(#4b45ff 0% ${pPct}%, #d9ff54 ${pPct}% 100%)`;
      }
    }

    [amtR, rateR, tenR].forEach(el => {
      if (el) el.addEventListener('input', update);
    });
    update();
  }

  window.KredzaLead = { initLeadForm, initEMICalculator };
})(window);
