/* ============================================================
   KREDZA - Shared Utilities, Navbar/Footer, SVG Icons, Pincode API
   Zero-emoji enterprise fintech UI helpers
   ============================================================ */

(function (window) {
  'use strict';

  const ICONS = {
    rupee: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12"/><path d="M6 8h12"/><path d="M6 13l8.5 8"/><path d="M6 13h3a4 4 0 0 0 0-8"/></svg>`,
    briefcase: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/></svg>`,
    home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>`,
    building: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 8h1m4 0h1M9 12h1m4 0h1M9 16h6"/></svg>`,
    cog: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    swap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/></svg>`,
    shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
    phone: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    mail: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 5l7 7-7 7"/></svg>`,
    lock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
  };

  const FALLBACK_PINCODES = {
    '380001': { city: 'Ahmedabad', state: 'Gujarat' },
    '380009': { city: 'Ahmedabad', state: 'Gujarat' },
    '380015': { city: 'Ahmedabad', state: 'Gujarat' },
    '380054': { city: 'Ahmedabad', state: 'Gujarat' },
    '380060': { city: 'Ahmedabad', state: 'Gujarat' },
    '382010': { city: 'Gandhinagar', state: 'Gujarat' },
    '395001': { city: 'Surat', state: 'Gujarat' },
    '395007': { city: 'Surat', state: 'Gujarat' },
    '395009': { city: 'Surat', state: 'Gujarat' },
    '390001': { city: 'Vadodara', state: 'Gujarat' },
    '390007': { city: 'Vadodara', state: 'Gujarat' },
    '390015': { city: 'Vadodara', state: 'Gujarat' },
    '360001': { city: 'Rajkot', state: 'Gujarat' },
    '360004': { city: 'Rajkot', state: 'Gujarat' },
    '360005': { city: 'Rajkot', state: 'Gujarat' },
    '400001': { city: 'Mumbai', state: 'Maharashtra' },
    '400053': { city: 'Mumbai', state: 'Maharashtra' },
    '400069': { city: 'Mumbai', state: 'Maharashtra' },
    '411001': { city: 'Pune', state: 'Maharashtra' },
    '411014': { city: 'Pune', state: 'Maharashtra' },
    '110001': { city: 'New Delhi', state: 'Delhi' },
    '110025': { city: 'New Delhi', state: 'Delhi' },
    '122001': { city: 'Gurugram', state: 'Haryana' },
    '201301': { city: 'Noida', state: 'Uttar Pradesh' },
    '560001': { city: 'Bengaluru', state: 'Karnataka' },
    '560034': { city: 'Bengaluru', state: 'Karnataka' },
    '500001': { city: 'Hyderabad', state: 'Telangana' },
    '500081': { city: 'Hyderabad', state: 'Telangana' },
    '600001': { city: 'Chennai', state: 'Tamil Nadu' },
    '700001': { city: 'Kolkata', state: 'West Bengal' },
    '302001': { city: 'Jaipur', state: 'Rajasthan' },
    '452001': { city: 'Indore', state: 'Madhya Pradesh' },
    '160001': { city: 'Chandigarh', state: 'Chandigarh' },
    '682001': { city: 'Kochi', state: 'Kerala' }
  };

  function formatINR(num) {
    const n = Number(num) || 0;
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }

  function formatCompactINR(num) {
    const n = Number(num) || 0;
    if (n >= 10000000) return '₹' + (n / 10000000).toFixed(2).replace(/\.00$/, '') + ' Cr';
    if (n >= 100000) return '₹' + (n / 100000).toFixed(2).replace(/\.00$/, '') + ' L';
    if (n >= 1000) return '₹' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return '₹' + Math.round(n);
  }

  function calcEMI(principal, annualRate, months) {
    const P = Number(principal) || 0;
    const r = (Number(annualRate) || 0) / 12 / 100;
    const n = Number(months) || 12;
    if (P <= 0 || n <= 0) return 0;
    if (r === 0) return Math.round(P / n);
    const pow = Math.pow(1 + r, n);
    return Math.round((P * r * pow) / (pow - 1));
  }

  function isValidMobile(mobile) { return /^[6-9]\d{9}$/.test(String(mobile || '').trim()); }
  function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim()); }
  function isValidPAN(pan) { return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(String(pan || '').trim().toUpperCase()); }
  function isValidPincode(pin) { return /^[1-9]\d{5}$/.test(String(pin || '').trim()); }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function showToast(message, type) {
    let wrap = document.getElementById('kzToastWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'kzToastWrap';
      wrap.className = 'kz-toast-wrap';
      document.body.appendChild(wrap);
    }
    const toast = document.createElement('div');
    toast.className = 'kz-toast kz-toast-' + (type || 'info');
    toast.innerHTML = `<span class="kz-toast-dot"></span><span>${escapeHtml(message)}</span>`;
    wrap.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  async function lookupPincode(pincode) {
    const clean = String(pincode || '').trim();
    if (!isValidPincode(clean)) return { ok: false, error: 'Enter a valid 6-digit Indian pincode.' };
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json) && json[0] && json[0].Status === 'Success' && json[0].PostOffice && json[0].PostOffice.length) {
          const po = json[0].PostOffice[0];
          return { ok: true, city: po.District || po.Block || po.Name, state: po.State, area: po.Name, source: 'live' };
        }
        if (Array.isArray(json) && json[0] && json[0].Status === 'Error') {
          return { ok: false, error: 'Pincode not found in India Post directory.' };
        }
      }
    } catch (err) { /* offline fallback */ }

    if (FALLBACK_PINCODES[clean]) return Object.assign({ ok: true, source: 'fallback' }, FALLBACK_PINCODES[clean]);
    return { ok: false, offline: true, error: 'Could not auto-fetch right now. Please enter City & State manually.' };
  }

  function bindPincodeAutoFill({ pinInput, cityInput, stateInput, statusEl }) {
    if (!pinInput || !cityInput || !stateInput) return;
    let lastChecked = '';
    pinInput.addEventListener('input', async () => {
      pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 6);
      const pin = pinInput.value;
      if (pin.length < 6) {
        lastChecked = '';
        if (statusEl) {
          statusEl.textContent = 'Enter 6-digit pincode to auto-fill City & State';
          statusEl.className = 'kz-field-hint';
        }
        return;
      }
      if (pin === lastChecked) return;
      lastChecked = pin;
      if (statusEl) {
        statusEl.textContent = 'Fetching city & state from India Post...';
        statusEl.className = 'kz-field-hint is-loading';
      }
      const result = await lookupPincode(pin);
      if (pinInput.value !== pin) return;
      if (result.ok) {
        cityInput.value = result.city;
        stateInput.value = result.state;
        cityInput.dispatchEvent(new Event('input', { bubbles: true }));
        stateInput.dispatchEvent(new Event('input', { bubbles: true }));
        if (statusEl) {
          statusEl.textContent = `Detected: ${result.city}, ${result.state}${result.source === 'live' ? ' (India Post verified)' : ''}`;
          statusEl.className = 'kz-field-hint is-success';
        }
      } else if (statusEl) {
        statusEl.textContent = result.error;
        statusEl.className = 'kz-field-hint is-error';
      }
    });
  }

  function renderChrome() {
    const settings = window.KredzaStore ? window.KredzaStore.getSettings() : {
      supportPhone: '+91 98250 12345',
      supportEmail: 'support@kredza.in',
      address: 'SG Highway, Ahmedabad, Gujarat 380054',
      whatsappChannelUrl: 'https://whatsapp.com/channel/0029VaKredzaDemo'
    };
    const active = document.body.dataset.page || '';

    const navMount = document.getElementById('kzHeaderMount');
    if (navMount) {
      navMount.innerHTML = `
      <header class="kz-header" id="kzHeader">
        <div class="kz-container kz-header-inner">
          <a href="index.html" class="kz-brand" aria-label="Kredza Home">
            <img src="assets/img/kredza-logo.png" alt="Kredza" class="kz-brand-logo" />
          </a>
          <nav class="kz-nav" id="kzNav" aria-label="Main navigation">
            <div class="kz-nav-dropdown">
              <button type="button" class="kz-nav-link ${['personal','business','homeloan','mortgage','machinery','balance'].includes(active) ? 'active' : ''}" id="kzLoansToggle">
                Products
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <div class="kz-dropdown-menu" id="kzLoansMenu">
                <a href="personal-loan.html" class="kz-dd-item">
                  <span class="kz-dd-icon">${ICONS.rupee}</span>
                  <span><strong>Personal Loan</strong><small>Instant offers up to ₹50L</small></span>
                </a>
                <a href="business-loan.html" class="kz-dd-item">
                  <span class="kz-dd-icon">${ICONS.briefcase}</span>
                  <span><strong>Business Loan</strong><small>Collateral-free up to ₹1 Cr</small></span>
                </a>
                <a href="home-loan.html" class="kz-dd-item">
                  <span class="kz-dd-icon">${ICONS.home}</span>
                  <span><strong>Home Loan</strong><small>Starting @ 8.35% p.a.*</small></span>
                </a>
                <a href="mortgage-loan.html" class="kz-dd-item">
                  <span class="kz-dd-icon">${ICONS.building}</span>
                  <span><strong>Mortgage Loan</strong><small>Loan against property</small></span>
                </a>
                <a href="machinery-loan.html" class="kz-dd-item">
                  <span class="kz-dd-icon">${ICONS.cog}</span>
                  <span><strong>Machinery Loan</strong><small>Equipment &amp; CNC finance</small></span>
                </a>
                <a href="balance-transfer.html" class="kz-dd-item">
                  <span class="kz-dd-icon">${ICONS.swap}</span>
                  <span><strong>Balance Transfer</strong><small>Lower your monthly EMI</small></span>
                </a>
              </div>
            </div>
            <a href="credit-cards.html" class="kz-nav-link ${active === 'cards' ? 'active' : ''}">Credit Cards</a>
            <a href="become-partner.html" class="kz-nav-link ${active === 'partner' ? 'active' : ''}">Become Partner</a>
            <a href="index.html#emi-calculator" class="kz-nav-link">EMI Calculator</a>
          </nav>
          <div class="kz-header-actions">
            <a href="admin.html" class="kz-btn kz-btn-outline kz-btn-sm">Admin</a>
            <a href="personal-loan.html" class="kz-btn kz-btn-dark kz-btn-sm">Check Offers</a>
            <button type="button" class="kz-menu-btn" id="kzMenuBtn" aria-label="Toggle Menu">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>`;

      const menuBtn = document.getElementById('kzMenuBtn');
      const nav = document.getElementById('kzNav');
      if (menuBtn && nav) {
        menuBtn.addEventListener('click', () => {
          nav.classList.toggle('open');
          menuBtn.classList.toggle('open');
        });
      }
      const ddToggle = document.getElementById('kzLoansToggle');
      const ddParent = ddToggle ? ddToggle.closest('.kz-nav-dropdown') : null;
      if (ddToggle && ddParent) {
        ddToggle.addEventListener('click', (e) => {
          if (window.innerWidth <= 960) {
            e.preventDefault();
            ddParent.classList.toggle('open');
          }
        });
      }
      const header = document.getElementById('kzHeader');
      let lastY = window.scrollY;
      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (header) {
          header.classList.toggle('scrolled', y > 16);
          header.classList.toggle('is-hidden', y > 260 && y > lastY);
        }
        lastY = y;
      }, { passive: true });
    }

    const footerMount = document.getElementById('kzFooterMount');
    if (footerMount) {
      footerMount.innerHTML = `
      <footer class="kz-footer">
        <div class="kz-container">
          <div class="kz-footer-top">
            <div class="kz-footer-brand">
              <div class="kz-footer-logo-wrap">
                <img src="assets/img/kredza-logo.png" alt="Kredza" class="kz-footer-logo" />
              </div>
              <p>A transparent digital lending marketplace connecting borrowers and MSMEs with verified banks, dedicated loan specialists, and faster disbursals across India.</p>
              <div class="kz-footer-contact">
                <span>${ICONS.phone} ${escapeHtml(settings.supportPhone)}</span>
                <span>${ICONS.mail} ${escapeHtml(settings.supportEmail)}</span>
                <span>${ICONS.pin} ${escapeHtml(settings.address)}</span>
              </div>
            </div>
            <div>
              <h4>Unsecured Loans</h4>
              <ul>
                <li><a href="personal-loan.html">Personal Loan</a></li>
                <li><a href="business-loan.html">Business Loan</a></li>
                <li><a href="credit-cards.html">Credit Cards</a></li>
                <li><a href="index.html#emi-calculator">EMI Calculator</a></li>
              </ul>
            </div>
            <div>
              <h4>Secured &amp; Advisory</h4>
              <ul>
                <li><a href="home-loan.html">Home Loan</a></li>
                <li><a href="mortgage-loan.html">Mortgage Loan (LAP)</a></li>
                <li><a href="machinery-loan.html">Machinery Loan</a></li>
                <li><a href="balance-transfer.html">Balance Transfer</a></li>
              </ul>
            </div>
            <div>
              <h4>Company</h4>
              <ul>
                <li><a href="become-partner.html">Become Our Partner</a></li>
                <li><a href="admin.html">Admin Console</a></li>
                <li><a href="${escapeHtml(settings.whatsappChannelUrl)}" target="_blank" rel="noopener">WhatsApp Channel</a></li>
                <li><a href="index.html#faq">Help &amp; FAQs</a></li>
              </ul>
            </div>
          </div>
          <div class="kz-footer-bottom">
            <p>© ${new Date().getFullYear()} Kredza Financial Services. All rights reserved. *Kredza facilitates loan applications with RBI-regulated banks &amp; NBFCs. Final sanction, interest rates &amp; disbursal depend on lender credit policy.</p>
            <div class="kz-footer-badges">
              <span>${ICONS.lock} 256-bit TLS Encrypted</span>
              <span>${ICONS.shield} Verified Lending Partners</span>
              <span>ISO-Aligned Privacy</span>
            </div>
          </div>
        </div>
      </footer>`;
    }
  }

  function bindFAQAccordions() {
    document.querySelectorAll('.kz-faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.kz-faq-item');
        if (!item) return;
        const wasOpen = item.classList.contains('open');
        const list = item.parentElement;
        if (list) list.querySelectorAll('.kz-faq-item.open').forEach(el => el.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      });
    });
  }

  window.KredzaUI = {
    ICONS,
    formatINR, formatCompactINR, calcEMI,
    isValidMobile, isValidEmail, isValidPAN, isValidPincode,
    escapeHtml, formatDate, showToast,
    lookupPincode, bindPincodeAutoFill, renderChrome, bindFAQAccordions
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderChrome();
    bindFAQAccordions();
  });
})(window);
