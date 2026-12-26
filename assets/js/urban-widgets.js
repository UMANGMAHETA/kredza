/* ============================================================
   KREDZA - Urban Money Depth Widgets (ACKO Visual Polish)
   - Live Bank Comparison Table (PSU/Private/NBFC tabs + Filters + Compare Modal)
   - Advanced EMI Calculator + Year-by-Year Payment Schedule
   - Sticky Section Sub-Nav Tabs
   - Document Switcher Tabs (Salaried / Self-Employed)
   ============================================================ */

(function (window) {
  'use strict';

  const UI = window.KredzaUI;
  const Store = window.KredzaStore;

  const LENDER_META = {
    'bnk-sbi':   { type: 'PSU',     feePct: 0.75, maxPl: '₹20 L', maxBl: '₹50 L',  maxHl: '₹10 Cr', rateHl: 8.40, rateLap: 9.25, rateMach: 10.60, digital: false, quick: false, prePay: 'Nil (floating)' },
    'bnk-hdfc':  { type: 'Private', feePct: 1.50, maxPl: '₹40 L', maxBl: '₹75 L',  maxHl: '₹10 Cr', rateHl: 8.70, rateLap: 9.50, rateMach: 10.90, digital: true,  quick: true,  prePay: 'Nil (floating)' },
    'bnk-icici': { type: 'Private', feePct: 1.25, maxPl: '₹50 L', maxBl: '₹1 Cr',  maxHl: '₹10 Cr', rateHl: 8.75, rateLap: 9.60, rateMach: 11.10, digital: true,  quick: true,  prePay: 'Nil (floating)' },
    'bnk-axis':  { type: 'Private', feePct: 1.50, maxPl: '₹40 L', maxBl: '₹50 L',  maxHl: '₹5 Cr',  rateHl: 8.75, rateLap: 9.75, rateMach: 11.25, digital: true,  quick: true,  prePay: 'Nil (floating)' },
    'bnk-kotak': { type: 'Private', feePct: 2.00, maxPl: '₹35 L', maxBl: '₹75 L',  maxHl: '₹7 Cr',  rateHl: 8.70, rateLap: 9.65, rateMach: 11.00, digital: true,  quick: true,  prePay: 'Zero* select' },
    'bnk-idfc':  { type: 'Private', feePct: 1.00, maxPl: '₹10 L', maxBl: '₹40 L',  maxHl: '₹5 Cr',  rateHl: 8.85, rateLap: 9.90, rateMach: 11.40, digital: true,  quick: true,  prePay: '2% after 6m' },
    'bnk-bajaj': { type: 'NBFC',    feePct: 2.25, maxPl: '₹40 L', maxBl: '₹80 L',  maxHl: '₹10 Cr', rateHl: 8.85, rateLap: 9.95, rateMach: 11.75, digital: true,  quick: true,  prePay: 'Nil (flexi)' },
    'bnk-indus': { type: 'Private', feePct: 1.50, maxPl: '₹50 L', maxBl: '₹1 Cr',  maxHl: '₹5 Cr',  rateHl: 8.95, rateLap: 10.10,rateMach: 11.60, digital: false, quick: false, prePay: '2% - 4%' }
  };

  function getExtendedBanks(productType) {
    const raw = Store ? Store.getBankOffers() : [];
    const list = raw.filter(b => b.active !== false).map(b => {
      const m = LENDER_META[b.id] || {
        type: 'Private', feePct: 1.5, maxPl: UI.formatCompactINR(b.maxAmountPersonal),
        maxBl: UI.formatCompactINR(b.maxAmountBusiness), maxHl: '₹5 Cr',
        rateHl: 8.80, rateLap: 9.75, rateMach: 11.25, digital: true, quick: true, prePay: 'As per lender'
      };
      let rate = b.ratePersonal;
      let maxAmt = m.maxPl || UI.formatCompactINR(b.maxAmountPersonal);
      let tenure = '1 – 5 Years';
      if (productType === 'business') {
        rate = b.rateBusiness;
        maxAmt = m.maxBl || UI.formatCompactINR(b.maxAmountBusiness);
        tenure = '1 – 5 Years';
      } else if (productType === 'home') {
        rate = m.rateHl;
        maxAmt = m.maxHl;
        tenure = 'Up to 30 Years';
      } else if (productType === 'mortgage') {
        rate = m.rateLap;
        maxAmt = '₹10L – ₹10 Cr';
        tenure = 'Up to 15 Years';
      } else if (productType === 'machinery') {
        rate = m.rateMach;
        maxAmt = 'Up to ₹5 Cr';
        tenure = '2 – 7 Years';
      } else if (productType === 'balance') {
        rate = m.rateHl;
        maxAmt = '₹1L – ₹10 Cr';
        tenure = 'Up to 30 Years';
      }
      const emiPerLakh = UI.calcEMI(100000, rate, productType === 'home' || productType === 'balance' ? 240 : (productType === 'mortgage' ? 180 : 60));
      return Object.assign({}, b, m, { displayRate: rate, displayMax: maxAmt, displayTenure: tenure, emiPerLakh });
    });
    return list;
  }

  /* ---------- Sticky Comparison Bar & Modal ---------- */
  function ensureCompareUI() {
    if (document.getElementById('kzCompareBar')) return;
    const bar = document.createElement('div');
    bar.id = 'kzCompareBar';
    bar.className = 'kz-compare-bar kz-hidden';
    bar.innerHTML = `
      <div class="kz-container kz-compare-bar-inner">
        <div id="kzCompareBarText" class="kz-compare-bar-text">0 selected for comparison</div>
        <div class="kz-compare-bar-actions">
          <button type="button" class="kz-btn kz-btn-ghost-light kz-btn-sm" id="kzCompareClearBtn">Clear</button>
          <button type="button" class="kz-btn kz-btn-lime kz-btn-sm" id="kzCompareOpenBtn">Compare Side-by-Side</button>
        </div>
      </div>`;
    document.body.appendChild(bar);

    const modal = document.createElement('div');
    modal.id = 'kzCompareModal';
    modal.className = 'kz-modal-backdrop kz-hidden';
    modal.innerHTML = `
      <div class="kz-modal">
        <div class="kz-modal-head">
          <h3 id="kzCompareModalTitle">Side-by-Side Comparison</h3>
          <button type="button" class="kz-modal-close" id="kzCompareModalClose" aria-label="Close">✕</button>
        </div>
        <div class="kz-modal-body" id="kzCompareModalBody"></div>
      </div>`;
    document.body.appendChild(modal);

    document.getElementById('kzCompareModalClose').addEventListener('click', () => modal.classList.add('kz-hidden'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('kz-hidden'); });
  }

  function initBankTable(options) {
    const root = document.getElementById(options.rootId || 'kzBankTableRoot');
    if (!root) return;
    ensureCompareUI();

    const productType = options.productType || 'personal';
    const ctaHref = options.ctaHref || '#heroMobileInput';
    const ctaLabel = options.ctaLabel || 'Apply Now';

    let activeBankType = 'All';
    let quickFilter = 'All';
    let selectedIds = [];
    const allBanks = getExtendedBanks(productType);

    root.innerHTML = `
      <div class="kz-um-table-card">
        <div class="kz-um-filter-top">
          <div class="kz-um-tabs" role="tablist" data-role="type-tabs">
            ${['All', 'PSU', 'Private', 'NBFC'].map(t => `<button type="button" class="kz-um-tab ${t === 'All' ? 'active' : ''}" data-type="${t}">${t === 'All' ? 'All Lenders' : (t === 'PSU' ? 'Nationalized (PSU)' : (t === 'Private' ? 'Private Bank' : 'NBFC'))}</button>`).join('')}
          </div>
          <div class="kz-um-quick-pills" data-role="quick-pills">
            <button type="button" class="kz-chip active" data-qf="All">All Offers</button>
            <button type="button" class="kz-chip" data-qf="low-rate">Lowest Rate</button>
            <button type="button" class="kz-chip" data-qf="low-fee">Low Processing Fee</button>
            <button type="button" class="kz-chip" data-qf="quick">Quick Disbursal</button>
            <button type="button" class="kz-chip" data-qf="digital">100% Digital</button>
          </div>
        </div>
        <div class="kz-um-table-scroll">
          <table class="kz-um-table">
            <thead>
              <tr>
                <th style="width:42px"></th>
                <th>Bank / NBFC</th>
                <th>Interest Rate (p.a.)</th>
                <th>EMI / Lakh*</th>
                <th>Processing Fee</th>
                <th>Loan Amount</th>
                <th>Tenure</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody data-role="tbody"></tbody>
          </table>
        </div>
        <div class="kz-um-table-foot">
          <span>*Indicative rates &amp; EMIs for comparison. Tick up to 3 lenders to compare side-by-side.</span>
          <span data-role="count"></span>
        </div>
      </div>
    `;

    const tbody = root.querySelector('[data-role="tbody"]');
    const countEl = root.querySelector('[data-role="count"]');

    function updateCompareBar() {
      const bar = document.getElementById('kzCompareBar');
      const txt = document.getElementById('kzCompareBarText');
      if (!selectedIds.length) {
        bar.classList.add('kz-hidden');
        return;
      }
      const names = allBanks.filter(b => selectedIds.includes(b.id)).map(b => b.name).join(', ');
      txt.innerHTML = `<strong>${selectedIds.length}/3 Lenders Selected:</strong> ${UI.escapeHtml(names)}`;
      bar.classList.remove('kz-hidden');

      document.getElementById('kzCompareClearBtn').onclick = () => {
        selectedIds = [];
        draw();
        updateCompareBar();
      };
      document.getElementById('kzCompareOpenBtn').onclick = () => {
        const chosen = allBanks.filter(b => selectedIds.includes(b.id));
        if (chosen.length < 2) return UI.showToast('Select at least 2 banks to compare.', 'info');
        const body = document.getElementById('kzCompareModalBody');
        document.getElementById('kzCompareModalTitle').textContent = 'Side-by-Side Lender Comparison';
        body.innerHTML = `
          <div class="kz-um-table-scroll">
            <table class="kz-um-table kz-compare-matrix">
              <thead>
                <tr><th>Feature</th>${chosen.map(b => `<th><div class="kz-cmp-head"><span class="kz-bank-avatar sm" style="background:${b.color}">${UI.escapeHtml(b.shortCode)}</span><span>${UI.escapeHtml(b.name)}</span></div></th>`).join('')}</tr>
              </thead>
              <tbody>
                <tr><td><strong>Lender Type</strong></td>${chosen.map(b => `<td>${UI.escapeHtml(b.type)}</td>`).join('')}</tr>
                <tr><td><strong>Interest Rate (p.a.)</strong></td>${chosen.map(b => `<td><strong class="kz-txt-indigo">${b.displayRate}%</strong></td>`).join('')}</tr>
                <tr><td><strong>EMI per Lakh*</strong></td>${chosen.map(b => `<td>${UI.formatINR(b.emiPerLakh)}/mo</td>`).join('')}</tr>
                <tr><td><strong>Processing Fee</strong></td>${chosen.map(b => `<td>${UI.escapeHtml(b.processingFee)}</td>`).join('')}</tr>
                <tr><td><strong>Max Loan Limit</strong></td>${chosen.map(b => `<td>${UI.escapeHtml(b.displayMax)}</td>`).join('')}</tr>
                <tr><td><strong>Tenure</strong></td>${chosen.map(b => `<td>${UI.escapeHtml(b.displayTenure)}</td>`).join('')}</tr>
                <tr><td><strong>Prepayment Terms</strong></td>${chosen.map(b => `<td>${UI.escapeHtml(b.prePay)}</td>`).join('')}</tr>
                <tr><td><strong>Disbursal Speed</strong></td>${chosen.map(b => `<td>${UI.escapeHtml(b.disbursalTime)}</td>`).join('')}</tr>
                <tr><td><strong>Min Monthly Income</strong></td>${chosen.map(b => `<td>${UI.formatINR(b.minIncome)}</td>`).join('')}</tr>
                <tr><td><strong>Action</strong></td>${chosen.map(b => `<td><a href="${ctaHref}" class="kz-btn kz-btn-dark kz-btn-sm kz-btn-block" data-close-cmp>${UI.escapeHtml(ctaLabel)}</a></td>`).join('')}</tr>
              </tbody>
            </table>
          </div>`;
        body.querySelectorAll('[data-close-cmp]').forEach(el => el.addEventListener('click', () => {
          document.getElementById('kzCompareModal').classList.add('kz-hidden');
        }));
        document.getElementById('kzCompareModal').classList.remove('kz-hidden');
      };
    }

    function draw() {
      let rows = allBanks.filter(b => {
        if (activeBankType !== 'All' && b.type !== activeBankType) return false;
        if (quickFilter === 'low-fee' && b.feePct > 1.25) return false;
        if (quickFilter === 'quick' && !b.quick) return false;
        if (quickFilter === 'digital' && !b.digital) return false;
        return true;
      });
      if (quickFilter === 'low-rate') rows = rows.slice().sort((a, b) => a.displayRate - b.displayRate);
      else if (quickFilter === 'low-fee') rows = rows.slice().sort((a, b) => a.feePct - b.feePct);

      countEl.textContent = `Showing ${rows.length} of ${allBanks.length} lenders`;
      tbody.innerHTML = rows.length ? rows.map(b => `
        <tr>
          <td>
            <input type="checkbox" class="kz-cmp-check" data-cmp-id="${UI.escapeHtml(b.id)}" ${selectedIds.includes(b.id) ? 'checked' : ''} aria-label="Compare ${UI.escapeHtml(b.name)}" />
          </td>
          <td>
            <div class="kz-um-bank-cell">
              <span class="kz-bank-avatar sm" style="background:${UI.escapeHtml(b.color)}">${UI.escapeHtml(b.shortCode)}</span>
              <div>
                <strong>${UI.escapeHtml(b.name)}</strong>
                <small>${UI.escapeHtml(b.type)} &bull; ${UI.escapeHtml(b.tag || b.disbursalTime)}</small>
              </div>
            </div>
          </td>
          <td><strong class="kz-txt-indigo">${b.displayRate}%</strong></td>
          <td>${UI.formatINR(b.emiPerLakh)}/mo</td>
          <td>${UI.escapeHtml(b.processingFee)}</td>
          <td>${UI.escapeHtml(b.displayMax)}</td>
          <td>${UI.escapeHtml(b.displayTenure)}</td>
          <td><a href="${ctaHref}" class="kz-btn kz-btn-dark kz-btn-sm">${UI.escapeHtml(ctaLabel)}</a></td>
        </tr>
      `).join('') : `<tr><td colspan="8" class="kz-center" style="padding:28px;color:#64748B">No lenders match this filter. Try switching to All Lenders.</td></tr>`;

      tbody.querySelectorAll('.kz-cmp-check').forEach(cb => {
        cb.addEventListener('change', () => {
          const id = cb.dataset.cmpId;
          if (cb.checked) {
            if (selectedIds.length >= 3) {
              cb.checked = false;
              return UI.showToast('You can compare up to 3 lenders at once.', 'info');
            }
            if (!selectedIds.includes(id)) selectedIds.push(id);
          } else {
            selectedIds = selectedIds.filter(x => x !== id);
          }
          updateCompareBar();
        });
      });
    }

    root.querySelectorAll('[data-role="type-tabs"] .kz-um-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeBankType = btn.dataset.type;
        root.querySelectorAll('[data-role="type-tabs"] .kz-um-tab').forEach(t => t.classList.toggle('active', t === btn));
        draw();
      });
    });

    root.querySelectorAll('[data-role="quick-pills"] .kz-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        quickFilter = btn.dataset.qf;
        root.querySelectorAll('[data-role="quick-pills"] .kz-chip').forEach(t => t.classList.toggle('active', t === btn));
        draw();
      });
    });

    draw();
  }

  /* ---------- Advanced EMI Calculator + Year-by-Year Amortization Schedule ---------- */
  function initAmortizationCalc(cfg) {
    const root = document.getElementById(cfg.rootId);
    if (!root) return;

    const minAmt = cfg.minAmt || 50000;
    const maxAmt = cfg.maxAmt || 5000000;
    const stepAmt = cfg.stepAmt || 25000;
    const defAmt = cfg.defaultAmt || 500000;
    const minRate = cfg.minRate || 7;
    const maxRate = cfg.maxRate || 22;
    const defRate = cfg.defaultRate || 10.5;
    const maxYears = cfg.maxYears || 10;
    const defYears = cfg.defaultYears || 5;
    const ctaHref = cfg.ctaHref || '#heroMobileInput';
    const ctaLabel = cfg.ctaLabel || 'Check Exact Bank Offers';

    let mode = 'years'; // 'years' | 'months'

    root.innerHTML = `
      <div class="kz-emi-wrap">
        <div>
          <div class="kz-emi-slider-group">
            <div class="kz-range-head">
              <span>Loan Amount (₹)</span>
              <input type="number" class="kz-emi-num-box" data-num="amount" min="${minAmt}" max="${maxAmt}" step="${stepAmt}" value="${defAmt}" />
            </div>
            <input type="range" class="kz-range" data-rng="amount" min="${minAmt}" max="${maxAmt}" step="${stepAmt}" value="${defAmt}" />
            <div class="kz-range-marks"><span>${UI.formatCompactINR(minAmt)}</span><span>${UI.formatCompactINR(maxAmt)}</span></div>
          </div>

          <div class="kz-emi-slider-group">
            <div class="kz-range-head">
              <span>Interest Rate (% p.a.)</span>
              <input type="number" class="kz-emi-num-box" data-num="rate" min="${minRate}" max="${maxRate}" step="0.1" value="${defRate}" />
            </div>
            <input type="range" class="kz-range" data-rng="rate" min="${minRate}" max="${maxRate}" step="0.1" value="${defRate}" />
            <div class="kz-range-marks"><span>${minRate}%</span><span>${maxRate}%</span></div>
          </div>

          <div class="kz-emi-slider-group">
            <div class="kz-range-head">
              <span>Loan Tenure</span>
              <div style="display:flex;align-items:center;gap:8px">
                <div class="kz-unit-toggle">
                  <button type="button" class="active" data-unit="years">Yr</button>
                  <button type="button" data-unit="months">Mo</button>
                </div>
                <input type="number" class="kz-emi-num-box sm" data-num="tenure" min="1" max="${maxYears}" value="${defYears}" />
              </div>
            </div>
            <input type="range" class="kz-range" data-rng="tenure" min="1" max="${maxYears}" step="1" value="${defYears}" />
            <div class="kz-range-marks" data-role="tenureMarks"><span>1 Yr</span><span>${maxYears} Yrs</span></div>
          </div>
        </div>

        <div class="kz-emi-result-card">
          <div class="kz-emi-donut" data-out="donut">
            <div class="kz-emi-donut-hole"><span>Monthly EMI</span><strong data-out="emi">₹0</strong></div>
          </div>
          <div class="kz-emi-breakdown">
            <div><span>Principal Amount</span><strong data-out="principal">₹0</strong></div>
            <div><span>Total Interest Payable</span><strong data-out="interest">₹0</strong></div>
            <div><span>Total Amount Payable</span><strong data-out="total">₹0</strong></div>
          </div>
          <a href="${ctaHref}" class="kz-btn kz-btn-dark kz-btn-block">${UI.escapeHtml(ctaLabel)}</a>
          <button type="button" class="kz-link-btn" style="margin-top:12px" data-role="toggleSchedule">View Year-by-Year Payment Schedule ↓</button>
        </div>
      </div>

      <div class="kz-schedule-wrap kz-hidden" data-role="scheduleWrap">
        <div class="kz-um-table-card" style="margin-top:16px">
          <div class="kz-um-filter-top" style="padding:16px 22px">
            <strong>EMI Repayment Schedule (Year-by-Year)</strong>
            <span style="font-size:12px;color:#64748B">Principal vs Interest Amortization</span>
          </div>
          <div class="kz-um-table-scroll">
            <table class="kz-um-table">
              <thead><tr><th>Year</th><th>Principal Paid</th><th>Interest Paid</th><th>Total Payment</th><th>Ending Balance</th><th>Loan Paid</th></tr></thead>
              <tbody data-role="scheduleBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const aNum = root.querySelector('[data-num="amount"]'), aRng = root.querySelector('[data-rng="amount"]');
    const rNum = root.querySelector('[data-num="rate"]'),   rRng = root.querySelector('[data-rng="rate"]');
    const tNum = root.querySelector('[data-num="tenure"]'), tRng = root.querySelector('[data-rng="tenure"]');
    const tMarks = root.querySelector('[data-role="tenureMarks"]');
    const schedWrap = root.querySelector('[data-role="scheduleWrap"]');
    const schedBody = root.querySelector('[data-role="scheduleBody"]');
    const toggleBtn = root.querySelector('[data-role="toggleSchedule"]');

    function renderSchedule(P, annualRate, totalMonths, emi) {
      let bal = P;
      const mRate = annualRate / 12 / 100;
      const startYear = new Date().getFullYear();
      const rows = [];
      let yPrin = 0, yInt = 0;

      for (let m = 1; m <= totalMonths; m++) {
        const interest = bal * mRate;
        const principal = Math.min(bal, emi - interest);
        bal = Math.max(0, bal - principal);
        yPrin += principal;
        yInt += interest;
        if (m % 12 === 0 || m === totalMonths) {
          const yrLabel = startYear + Math.floor((m - 1) / 12);
          const pct = P > 0 ? Math.min(100, Math.round(((P - bal) / P) * 100)) : 100;
          rows.push(`<tr>
            <td><strong>${yrLabel}</strong></td>
            <td>${UI.formatINR(yPrin)}</td>
            <td>${UI.formatINR(yInt)}</td>
            <td><strong>${UI.formatINR(yPrin + yInt)}</strong></td>
            <td>${UI.formatINR(bal)}</td>
            <td><span class="kz-paid-pill">${pct}%</span></td>
          </tr>`);
          yPrin = 0;
          yInt = 0;
        }
      }
      schedBody.innerHTML = rows.join('');
    }

    function update() {
      const P = Math.max(minAmt, Math.min(maxAmt, Number(aNum.value) || defAmt));
      const R = Math.max(minRate, Math.min(maxRate, Number(rNum.value) || defRate));
      const tVal = Math.max(1, Number(tNum.value) || 1);
      const totalMonths = mode === 'years' ? tVal * 12 : tVal;
      const emi = UI.calcEMI(P, R, totalMonths);
      const total = emi * totalMonths;
      const interest = Math.max(0, total - P);
      const pPct = total > 0 ? Math.round((P / total) * 100) : 50;

      root.querySelector('[data-out="emi"]').textContent = UI.formatINR(emi);
      root.querySelector('[data-out="principal"]').textContent = UI.formatINR(P);
      root.querySelector('[data-out="interest"]').textContent = UI.formatINR(interest);
      root.querySelector('[data-out="total"]').textContent = UI.formatINR(total);
      root.querySelector('[data-out="donut"]').style.background = `conic-gradient(#4B45FF 0% ${pPct}%, #E2E5F0 ${pPct}% 100%)`;

      renderSchedule(P, R, totalMonths, emi);
    }

    [[aNum, aRng], [rNum, rRng], [tNum, tRng]].forEach(([num, rng]) => {
      rng.addEventListener('input', () => { num.value = rng.value; update(); });
      num.addEventListener('input', () => { rng.value = num.value; update(); });
    });

    root.querySelectorAll('[data-unit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.unit;
        if (next === mode) return;
        mode = next;
        root.querySelectorAll('[data-unit]').forEach(b => b.classList.toggle('active', b === btn));
        if (mode === 'months') {
          const curM = Math.min(maxYears * 12, Number(tNum.value) * 12);
          tRng.min = 6; tRng.max = maxYears * 12; tRng.step = 6; tRng.value = curM;
          tNum.min = 6; tNum.max = maxYears * 12; tNum.value = curM;
          tMarks.innerHTML = `<span>6 Mo</span><span>${maxYears * 12} Mo</span>`;
        } else {
          const curY = Math.max(1, Math.round(Number(tNum.value) / 12));
          tRng.min = 1; tRng.max = maxYears; tRng.step = 1; tRng.value = curY;
          tNum.min = 1; tNum.max = maxYears; tNum.value = curY;
          tMarks.innerHTML = `<span>1 Yr</span><span>${maxYears} Yrs</span>`;
        }
        update();
      });
    });

    toggleBtn.addEventListener('click', () => {
      const hidden = schedWrap.classList.toggle('kz-hidden');
      toggleBtn.textContent = hidden ? 'View Year-by-Year Payment Schedule ↓' : 'Hide Payment Schedule ↑';
    });

    update();
  }

  /* ---------- Document Switcher Tabs (Salaried / Self-Employed) ---------- */
  function initDocTabs() {
    document.querySelectorAll('.kz-doc-switcher').forEach(wrap => {
      wrap.querySelectorAll('.kz-doc-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.docTarget;
          wrap.querySelectorAll('.kz-doc-tab').forEach(b => b.classList.toggle('active', b === btn));
          wrap.querySelectorAll('.kz-doc-pane').forEach(p => p.classList.toggle('kz-hidden', p.dataset.docPane !== target));
        });
      });
    });
  }

  /* ---------- Sticky Sub-Nav Active Highlight ---------- */
  function initStickySubNav() {
    const nav = document.querySelector('.kz-subnav');
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if (!targets.length) return;

    window.addEventListener('scroll', () => {
      const y = window.scrollY + 140;
      let activeIdx = 0;
      targets.forEach((sec, idx) => {
        if (sec.offsetTop <= y) activeIdx = idx;
      });
      links.forEach((a, i) => a.classList.toggle('active', i === activeIdx));
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initDocTabs();
    initStickySubNav();
  });

  window.KredzaWidgets = {
    initBankTable,
    initAmortizationCalc,
    ensureCompareUI
  };
})(window);
