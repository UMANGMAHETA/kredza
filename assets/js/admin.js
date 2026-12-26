/* ============================================================
   KREDZA ADMIN PANEL CONTROLLER
   Persistent Left Sidebar + Unified "All Customers" CRM +
   Card View / Table View Toggle + Full CRUD
   ============================================================ */

(function (window) {
  'use strict';

  const Store = window.KredzaStore;
  const UI = window.KredzaUI;
  const NOTES_KEY = 'kredza_customer_notes_v1';

  let activeTab = 'customers';
  let cardView = true;

  const TITLES = {
    customers:    ['All Customers', 'Unified directory merging loan applicants, product leads & partners by mobile number.'],
    applications: ['Loan Applications', 'Track Personal & Business Loan submissions, ₹999 payments & bank statuses.'],
    overview:     ['Overview', 'Live revenue, pipeline metrics, and product distribution across Kredza.'],
    leads:        ['Product Leads', 'Manage Home Loan, Mortgage Loan, Machinery Loan & Balance Transfer inquiries.'],
    partners:     ['Partner Network', 'Track and onboard DSA, CA & Affiliate partner registrations.'],
    cards:        ['Credit Cards', 'Manage banks, categories & direct official apply links live on credit-cards.html.'],
    banks:        ['Bank Offers', 'Control interest rates, max limits & disbursal times shown during offer matching.'],
    settings:     ['Settings', 'Configure ₹999 agent fee, WhatsApp Channel URL, support info & admin login.']
  };

  function getNotesMap() {
    try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveCustomerNote(mobile, note) {
    const map = getNotesMap();
    map[mobile] = note;
    localStorage.setItem(NOTES_KEY, JSON.stringify(map));
  }

  /* Merge ALL records across Applications, Leads, and Partner Leads into unified Customer Profiles */
  function buildUnifiedCustomers() {
    const notes = getNotesMap();
    const map = new Map();

    function ensure(mobile, base) {
      const key = String(mobile || '').trim() || ('anon-' + Math.random());
      if (!map.has(key)) {
        map.set(key, {
          mobile: key,
          name: base.name || 'Customer',
          email: base.email || '',
          city: base.city || '',
          state: base.state || '',
          pincode: base.pincode || '',
          pan: base.pan || '',
          sources: new Set(),
          products: new Set(),
          totalPaid: 0,
          records: [],
          latestAt: base.createdAt || new Date().toISOString(),
          latestStatus: base.status || 'New',
          crmNote: notes[key] || ''
        });
      }
      const c = map.get(key);
      if (!c.email && base.email) c.email = base.email;
      if (!c.city && base.city) c.city = base.city;
      if (!c.state && base.state) c.state = base.state;
      if (!c.pincode && base.pincode) c.pincode = base.pincode;
      if (!c.pan && base.pan) c.pan = base.pan;
      if (base.createdAt && new Date(base.createdAt) >= new Date(c.latestAt)) {
        c.latestAt = base.createdAt;
        c.latestStatus = base.status || c.latestStatus;
      }
      return c;
    }

    Store.getApplications().forEach(a => {
      const c = ensure(a.mobile, a);
      c.sources.add('Loan App');
      c.products.add(a.product);
      if (a.paymentStatus === 'Paid') c.totalPaid += (Number(a.feeAmount) || 999);
      c.records.push({ kind: 'Loan Application', id: a.id, product: a.product, amount: a.amount, status: a.status, payment: a.paymentStatus, bank: a.selectedBank, date: a.createdAt });
    });

    Store.getLeads().forEach(l => {
      const c = ensure(l.mobile, l);
      c.sources.add('Lead');
      c.products.add(l.product);
      c.records.push({ kind: 'Product Lead', id: l.id, product: l.product, amount: l.amount, status: l.status, payment: 'Lead', bank: l.extra || '', date: l.createdAt });
    });

    Store.getPartnerLeads().forEach(p => {
      const c = ensure(p.mobile, p);
      c.sources.add('Partner');
      c.products.add('Partner Program');
      c.records.push({ kind: 'Partner Inquiry', id: p.id, product: p.partnerType, amount: 0, status: p.status, payment: p.monthlyVolume, bank: p.panGst || '', date: p.createdAt });
    });

    return Array.from(map.values())
      .map(c => Object.assign({}, c, {
        sources: Array.from(c.sources),
        products: Array.from(c.products),
        records: c.records.sort((a, b) => new Date(b.date) - new Date(a.date))
      }))
      .sort((a, b) => new Date(b.latestAt) - new Date(a.latestAt));
  }

  function pillClass(status) {
    const s = String(status || '').toLowerCase();
    if (['approved', 'disbursed', 'paid', 'qualified', 'agent assigned', 'converted'].includes(s)) return 'adm-pill-green';
    if (['failed', 'rejected', 'payment pending'].includes(s)) return 'adm-pill-rose';
    if (['offer selected', 'bank logged in', 'contacted', 'unpaid', 'kyc pending'].includes(s)) return 'adm-pill-amber';
    return 'adm-pill-violet';
  }
  function initials(name) {
    return String(name || 'KZ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'KZ';
  }

  function updateNavCounts() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('cntCustomers', buildUnifiedCustomers().length);
    set('cntApps', Store.getApplications().length);
    set('cntLeads', Store.getLeads().length);
    set('cntPartners', Store.getPartnerLeads().length);
    set('cntCards', Store.getCreditCards(false).length);
    set('cntBanks', Store.getBankOffers().length);
  }

  function renderTopKpis() {
    const customers = buildUnifiedCustomers();
    const apps = Store.getApplications();
    const paid = apps.filter(a => a.paymentStatus === 'Paid');
    const revenue = paid.reduce((sum, a) => sum + (Number(a.feeAmount) || 999), 0);

    document.getElementById('admKpiStrip').innerHTML = `
      <div class="adm-kpi-glass">
        <span>Total Customers</span>
        <div class="adm-kpi-bottom">
          <strong>${customers.length}</strong>
          <div class="adm-kpi-ic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div>
        </div>
      </div>
      <div class="adm-kpi-glass">
        <span>Loan Applications</span>
        <div class="adm-kpi-bottom">
          <strong>${apps.length}</strong>
          <div class="adm-kpi-ic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg></div>
        </div>
      </div>
      <div class="adm-kpi-glass">
        <span>Paid Revenue (${paid.length})</span>
        <div class="adm-kpi-bottom">
          <strong>${UI.formatCompactINR(revenue)}</strong>
          <div class="adm-kpi-ic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg></div>
        </div>
      </div>
      <div class="adm-kpi-glass">
        <span>Product &amp; Partner Leads</span>
        <div class="adm-kpi-bottom">
          <strong>${Store.getLeads().length + Store.getPartnerLeads().length}</strong>
          <div class="adm-kpi-ic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
        </div>
      </div>`;
  }

  function openModal(title, html) {
    document.getElementById('admModalTitle').textContent = title;
    document.getElementById('admModalBody').innerHTML = html;
    document.getElementById('admModalBackdrop').classList.remove('kz-hidden');
  }
  function closeModal() { document.getElementById('admModalBackdrop').classList.add('kz-hidden'); }

  function renderActiveTab() {
    updateNavCounts();
    renderTopKpis();
    const t = TITLES[activeTab] || TITLES.customers;
    document.getElementById('admPageTitle').textContent = t[0];
    document.getElementById('admPageSubtitle').textContent = t[1];

    document.querySelectorAll('.adm-nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });

    const mount = document.getElementById('admContent');
    if (activeTab === 'customers') renderCustomers(mount);
    else if (activeTab === 'applications') renderApplications(mount);
    else if (activeTab === 'overview') renderOverview(mount);
    else if (activeTab === 'leads') renderLeads(mount);
    else if (activeTab === 'partners') renderPartners(mount);
    else if (activeTab === 'cards') renderCards(mount);
    else if (activeTab === 'banks') renderBanks(mount);
    else if (activeTab === 'settings') renderSettings(mount);
  }

  /* ---------------- ALL CUSTOMERS (Unified CRM Tab!) ---------------- */
  function renderCustomers(mount) {
    let typeFilter = 'All';
    let paidOnly = false;
    let search = '';

    mount.innerHTML = `
      <div class="adm-split">
        <aside class="adm-filters-card">
          <h3>Filters</h3>
          <div class="adm-filter-group">
            <span class="adm-filter-group-label">Customer type</span>
            <label class="adm-check-row"><input type="radio" name="custTypeR" value="All" checked /> All Customers</label>
            <label class="adm-check-row"><input type="radio" name="custTypeR" value="Loan App" /> Loan Applicants</label>
            <label class="adm-check-row"><input type="radio" name="custTypeR" value="Lead" /> Product Leads</label>
            <label class="adm-check-row"><input type="radio" name="custTypeR" value="Partner" /> Partners</label>
          </div>
          <div class="adm-filter-group">
            <span class="adm-filter-group-label">Revenue</span>
            <label class="adm-check-row"><input type="checkbox" id="custPaidOnly" /> Paid ₹999 customers only</label>
          </div>
          <div class="adm-filter-group">
            <span class="adm-filter-group-label">Search</span>
            <input type="search" id="custSearch" class="kz-input" placeholder="Name, phone, city, PAN..." style="height:38px;font-size:12.5px" />
          </div>
          <div class="adm-switch-row">
            <span>Card view</span>
            <label class="adm-switch"><input type="checkbox" id="custCardToggle" ${cardView ? 'checked' : ''} /><span class="adm-switch-slider"></span></label>
          </div>
          <button type="button" id="btnExportCust" class="adm-oc-btn" style="margin-top:14px">↓ Export Customers CSV</button>
        </aside>
        <div id="admCustMain"></div>
      </div>`;

    function openCustomerModal(mobile) {
      const c = buildUnifiedCustomers().find(x => x.mobile === mobile);
      if (!c) return;
      openModal(`${c.name} (+91 ${c.mobile})`, `
        <div class="adm-detail-grid">
          <div class="adm-detail-item"><span>Mobile</span><strong>+91 ${UI.escapeHtml(c.mobile)}</strong></div>
          <div class="adm-detail-item"><span>Email</span><strong>${UI.escapeHtml(c.email || '—')}</strong></div>
          <div class="adm-detail-item"><span>City &amp; State</span><strong>${UI.escapeHtml(c.city || '—')}${c.state ? ', ' + UI.escapeHtml(c.state) : ''}</strong></div>
          <div class="adm-detail-item"><span>PAN</span><strong>${UI.escapeHtml(c.pan || '—')}</strong></div>
          <div class="adm-detail-item"><span>Total Paid</span><strong style="color:#0F7A48">${UI.formatINR(c.totalPaid)}</strong></div>
          <div class="adm-detail-item"><span>Total Inquiries</span><strong>${c.records.length} record${c.records.length === 1 ? '' : 's'}</strong></div>
        </div>
        <div style="margin-top:18px">
          <strong style="font-size:13px;color:#111827">Follow-up CRM Note</strong>
          <textarea id="custNoteInput" class="kz-input" style="height:78px;padding:10px 12px;margin-top:6px;resize:vertical" placeholder="Add call summary, follow-up date, or advisor remark...">${UI.escapeHtml(c.crmNote || '')}</textarea>
          <div style="display:flex;gap:8px;margin-top:8px">
            <button type="button" class="kz-btn kz-btn-primary kz-btn-sm" id="custSaveNoteBtn" style="background:#4B45FF;border-color:#4B45FF">Save Note</button>
            <a href="tel:+91${UI.escapeHtml(c.mobile)}" class="kz-btn kz-btn-outline kz-btn-sm">Call Customer</a>
            <a href="https://wa.me/91${UI.escapeHtml(c.mobile)}" target="_blank" rel="noopener" class="kz-btn kz-btn-outline kz-btn-sm">WhatsApp</a>
          </div>
        </div>
        <div style="margin-top:20px">
          <strong style="font-size:13px;color:#111827">Activity History (${c.records.length})</strong>
          <div class="adm-cust-timeline">
            ${c.records.map(r => `
              <div class="adm-cust-event">
                <div>
                  <strong>${UI.escapeHtml(r.kind)} — ${UI.escapeHtml(r.product)}</strong>
                  <small>${UI.escapeHtml(r.id)} • ${UI.formatDate(r.date)} ${r.amount ? '• ' + UI.formatINR(r.amount) : ''} ${r.bank ? '• ' + UI.escapeHtml(r.bank) : ''}</small>
                </div>
                <span class="adm-pill ${pillClass(r.status)}">${UI.escapeHtml(r.status)}</span>
              </div>`).join('')}
          </div>
        </div>
      `);
      document.getElementById('custSaveNoteBtn').addEventListener('click', () => {
        saveCustomerNote(c.mobile, document.getElementById('custNoteInput').value.trim());
        UI.showToast('Customer note saved!', 'success');
        draw();
      });
    }

    function draw() {
      const q = search.toLowerCase();
      const rows = buildUnifiedCustomers().filter(c => {
        const mType = typeFilter === 'All' || c.sources.includes(typeFilter);
        const mPaid = !paidOnly || c.totalPaid > 0;
        const mQ = !q || `${c.name} ${c.mobile} ${c.email} ${c.city} ${c.pan} ${c.products.join(' ')}`.toLowerCase().includes(q);
        return mType && mPaid && mQ;
      });
      const target = document.getElementById('admCustMain');
      if (!rows.length) {
        target.innerHTML = `<div class="adm-panel kz-center" style="padding:44px;color:#64748B">No customers match your filters.</div>`;
        return;
      }

      if (cardView) {
        target.innerHTML = `<div class="adm-cards-3">${rows.map(c => `
          <article class="adm-order-card">
            <div class="adm-oc-head">
              <div class="adm-oc-user">
                <div class="adm-oc-avatar">${UI.escapeHtml(initials(c.name))}</div>
                <div><strong>${UI.escapeHtml(c.name)}</strong><small>+91 ${UI.escapeHtml(c.mobile)}</small></div>
              </div>
              <span class="adm-pill ${pillClass(c.latestStatus)}">${UI.escapeHtml(c.latestStatus)}</span>
            </div>
            <div class="adm-oc-metrics">
              <div class="adm-oc-mbox"><span>Inquiries</span><strong>${c.records.length} (${UI.escapeHtml(c.sources[0])})</strong></div>
              <div class="adm-oc-mbox"><span>Total Paid</span><strong style="${c.totalPaid > 0 ? 'color:#0F7A48' : ''}">${UI.formatINR(c.totalPaid)}</strong></div>
            </div>
            <div class="adm-oc-rows">
              <div class="adm-oc-row"><span>Products</span><strong>${UI.escapeHtml(c.products.slice(0, 2).join(', '))}</strong></div>
              <div class="adm-oc-row"><span>Location</span><strong>${UI.escapeHtml(c.city || '—')}${c.state ? ', ' + UI.escapeHtml(c.state) : ''}</strong></div>
              <div class="adm-oc-row"><span>Last Active</span><strong>${UI.formatDate(c.latestAt)}</strong></div>
            </div>
            <div class="adm-oc-note"><span>CRM Note</span>${UI.escapeHtml(c.crmNote || (c.email || 'No note added yet.'))}</div>
            <button type="button" class="adm-oc-btn" data-open-cust="${UI.escapeHtml(c.mobile)}">Manage customer ↗</button>
          </article>`).join('')}</div>`;
      } else {
        target.innerHTML = `<div class="adm-panel"><div class="adm-table-wrap"><table class="adm-table">
          <thead><tr><th>Customer</th><th>Type</th><th>Products</th><th>Location</th><th>Paid</th><th>Latest Status</th><th></th></tr></thead>
          <tbody>${rows.map(c => `<tr>
            <td><strong>${UI.escapeHtml(c.name)}</strong><span class="adm-cell-sub">+91 ${UI.escapeHtml(c.mobile)} • ${UI.escapeHtml(c.email || '')}</span></td>
            <td>${UI.escapeHtml(c.sources.join(', '))}</td>
            <td>${UI.escapeHtml(c.products.join(', '))}</td>
            <td>${UI.escapeHtml(c.city || '—')}</td>
            <td><strong>${UI.formatINR(c.totalPaid)}</strong></td>
            <td><span class="adm-pill ${pillClass(c.latestStatus)}">${UI.escapeHtml(c.latestStatus)}</span></td>
            <td><button type="button" class="adm-icon-btn" data-open-cust="${UI.escapeHtml(c.mobile)}">Manage</button></td>
          </tr>`).join('')}</tbody></table></div></div>`;
      }
      target.querySelectorAll('[data-open-cust]').forEach(btn => btn.addEventListener('click', () => openCustomerModal(btn.dataset.openCust)));
    }

    mount.querySelectorAll('[name="custTypeR"]').forEach(r => r.addEventListener('change', () => { typeFilter = r.value; draw(); }));
    document.getElementById('custPaidOnly').addEventListener('change', e => { paidOnly = e.target.checked; draw(); });
    document.getElementById('custSearch').addEventListener('input', e => { search = e.target.value; draw(); });
    document.getElementById('custCardToggle').addEventListener('change', e => { cardView = e.target.checked; draw(); });
    document.getElementById('btnExportCust').addEventListener('click', () => {
      const flat = buildUnifiedCustomers().map(c => ({ Name: c.name, Mobile: c.mobile, Email: c.email, City: c.city, State: c.state, PAN: c.pan, Types: c.sources.join(' | '), Products: c.products.join(' | '), TotalPaid: c.totalPaid, Records: c.records.length, LatestStatus: c.latestStatus, Note: c.crmNote }));
      Store.exportCSV('kredza-all-customers.csv', flat);
      UI.showToast('All customers exported!', 'success');
    });
    draw();
  }

  /* ---------------- APPLICATIONS ---------------- */
  function renderApplications(mount) {
    let selectedPayments = ['Paid', 'Failed', 'Unpaid'];
    let productFilter = 'All';
    let searchTerm = '';

    mount.innerHTML = `
      <div class="adm-split">
        <aside class="adm-filters-card">
          <h3>Filters</h3>
          <div class="adm-filter-group">
            <span class="adm-filter-group-label">Payment status</span>
            <label class="adm-check-row"><input type="checkbox" value="Paid" class="adm-pay-cb" checked /> Paid (₹999)</label>
            <label class="adm-check-row"><input type="checkbox" value="Failed" class="adm-pay-cb" checked /> Failed</label>
            <label class="adm-check-row"><input type="checkbox" value="Unpaid" class="adm-pay-cb" checked /> Unpaid</label>
          </div>
          <div class="adm-filter-group">
            <span class="adm-filter-group-label">Product</span>
            <label class="adm-check-row"><input type="radio" name="admProdR" value="All" checked /> All loans</label>
            <label class="adm-check-row"><input type="radio" name="admProdR" value="personal" /> Personal Loan</label>
            <label class="adm-check-row"><input type="radio" name="admProdR" value="business" /> Business Loan</label>
          </div>
          <div class="adm-filter-group">
            <span class="adm-filter-group-label">Search</span>
            <input type="search" id="admAppSearch" class="kz-input" placeholder="Name, phone, PAN..." style="height:38px;font-size:12.5px" />
          </div>
          <div class="adm-switch-row">
            <span>Card view</span>
            <label class="adm-switch"><input type="checkbox" id="admCardToggle" ${cardView ? 'checked' : ''} /><span class="adm-switch-slider"></span></label>
          </div>
          <button type="button" id="btnExportApps" class="adm-oc-btn" style="margin-top:14px">↓ Export CSV</button>
        </aside>
        <div id="admAppsMain"></div>
      </div>`;

    function viewModal(id) {
      const a = Store.getApplicationById(id);
      if (!a) return;
      const statuses = ['New', 'Offer Selected', 'Payment Pending', 'Agent Assigned', 'Contacted', 'Bank Logged In', 'Approved', 'Disbursed', 'Rejected'];
      openModal(`Application ${a.id}`, `
        <div class="adm-detail-grid">
          <div class="adm-detail-item"><span>Applicant</span><strong>${UI.escapeHtml(a.name)}</strong></div>
          <div class="adm-detail-item"><span>Mobile</span><strong>+91 ${UI.escapeHtml(a.mobile)}</strong></div>
          <div class="adm-detail-item"><span>Email</span><strong>${UI.escapeHtml(a.email)}</strong></div>
          <div class="adm-detail-item"><span>PAN</span><strong>${UI.escapeHtml(a.pan)}</strong></div>
          <div class="adm-detail-item"><span>Loan Amount</span><strong>${UI.formatINR(a.amount)}</strong></div>
          <div class="adm-detail-item"><span>Monthly Income</span><strong>${UI.formatINR(a.monthlyIncome)}</strong></div>
          <div class="adm-detail-item"><span>City &amp; State</span><strong>${UI.escapeHtml(a.city)}, ${UI.escapeHtml(a.state)}</strong></div>
          <div class="adm-detail-item"><span>Selected Bank</span><strong>${UI.escapeHtml(a.selectedBank || '—')}</strong></div>
          <div class="adm-detail-item"><span>Payment</span><strong>${UI.escapeHtml(a.paymentStatus || 'Unpaid')} (₹${a.feeAmount || 999})</strong></div>
          <div class="adm-detail-item"><span>Txn ID</span><strong>${UI.escapeHtml(a.transactionId || '—')}</strong></div>
        </div>
        <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <label style="font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:8px">Status:
            <select id="admModalStatusSel" class="adm-status-select">${statuses.map(s => `<option ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
          </label>
          <button type="button" class="adm-icon-btn danger" id="admModalDelBtn">Delete</button>
        </div>`);
      document.getElementById('admModalStatusSel').addEventListener('change', e => { Store.updateApplication(a.id, { status: e.target.value }); renderTopKpis(); draw(); UI.showToast('Status updated!', 'success'); });
      document.getElementById('admModalDelBtn').addEventListener('click', () => { if (confirm('Delete application?')) { Store.deleteApplication(a.id); closeModal(); updateNavCounts(); renderTopKpis(); draw(); } });
    }

    function draw() {
      const q = searchTerm.toLowerCase();
      const rows = Store.getApplications().filter(a => selectedPayments.includes(a.paymentStatus || 'Unpaid') && (productFilter === 'All' || a.productSlug === productFilter) && (!q || `${a.id} ${a.name} ${a.mobile} ${a.pan} ${a.city} ${a.selectedBank}`.toLowerCase().includes(q)));
      const target = document.getElementById('admAppsMain');
      if (!rows.length) { target.innerHTML = `<div class="adm-panel kz-center" style="padding:44px;color:#64748B">No applications match.</div>`; return; }
      if (cardView) {
        target.innerHTML = `<div class="adm-cards-3">${rows.map(a => `<article class="adm-order-card">
          <div class="adm-oc-head"><div class="adm-oc-user"><div class="adm-oc-avatar">${UI.escapeHtml(initials(a.name))}</div><div><strong>${UI.escapeHtml(a.name)}</strong><small>${UI.escapeHtml(a.id)}</small></div></div><span class="adm-pill ${pillClass(a.status)}">${UI.escapeHtml(a.status)}</span></div>
          <div class="adm-oc-metrics"><div class="adm-oc-mbox"><span>Loan Amount</span><strong>${UI.formatINR(a.amount)}</strong></div><div class="adm-oc-mbox"><span>Fee (${UI.escapeHtml(a.paymentStatus || 'Unpaid')})</span><strong>₹${a.feeAmount || 999}</strong></div></div>
          <div class="adm-oc-rows"><div class="adm-oc-row"><span>Product</span><strong>${UI.escapeHtml(a.product)}</strong></div><div class="adm-oc-row"><span>Bank</span><strong>${UI.escapeHtml(a.selectedBank || '—')}</strong></div><div class="adm-oc-row"><span>City</span><strong>${UI.escapeHtml(a.city || '—')}</strong></div></div>
          <div class="adm-oc-note"><span>Notes</span>${UI.escapeHtml(a.notes || `PAN ${a.pan || '—'}`)}</div>
          <button type="button" class="adm-oc-btn" data-open-app="${UI.escapeHtml(a.id)}">Application details ↗</button>
        </article>`).join('')}</div>`;
      } else {
        target.innerHTML = `<div class="adm-panel"><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>ID</th><th>Applicant</th><th>Product</th><th>Amount</th><th>Bank</th><th>Payment</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(a => `<tr><td><strong>${UI.escapeHtml(a.id)}</strong></td><td>${UI.escapeHtml(a.name)}<span class="adm-cell-sub">${UI.escapeHtml(a.mobile)}</span></td><td>${UI.escapeHtml(a.product)}</td><td><strong>${UI.formatINR(a.amount)}</strong></td><td>${UI.escapeHtml(a.selectedBank || '—')}</td><td><span class="adm-pill ${pillClass(a.paymentStatus)}">${UI.escapeHtml(a.paymentStatus || 'Unpaid')}</span></td><td><span class="adm-pill ${pillClass(a.status)}">${UI.escapeHtml(a.status)}</span></td><td><button type="button" class="adm-icon-btn" data-open-app="${UI.escapeHtml(a.id)}">View</button></td></tr>`).join('')}</tbody></table></div></div>`;
      }
      target.querySelectorAll('[data-open-app]').forEach(b => b.addEventListener('click', () => viewModal(b.dataset.openApp)));
    }
    mount.querySelectorAll('.adm-pay-cb').forEach(cb => cb.addEventListener('change', () => { selectedPayments = Array.from(mount.querySelectorAll('.adm-pay-cb:checked')).map(x => x.value); draw(); }));
    mount.querySelectorAll('[name="admProdR"]').forEach(r => r.addEventListener('change', () => { productFilter = r.value; draw(); }));
    document.getElementById('admAppSearch').addEventListener('input', e => { searchTerm = e.target.value; draw(); });
    document.getElementById('admCardToggle').addEventListener('change', e => { cardView = e.target.checked; draw(); });
    document.getElementById('btnExportApps').addEventListener('click', () => { Store.exportCSV('kredza-loan-applications.csv', Store.getApplications()); UI.showToast('CSV exported!', 'success'); });
    draw();
  }

  /* ---------------- OVERVIEW ---------------- */
  function renderOverview(mount) {
    const apps = Store.getApplications(); const leads = Store.getLeads();
    const productCounts = [
      { label: 'Personal Loan', count: apps.filter(a => a.productSlug === 'personal').length, cls: '' },
      { label: 'Business Loan', count: apps.filter(a => a.productSlug === 'business').length, cls: 'slate' },
      { label: 'Home Loan', count: leads.filter(l => l.product === 'Home Loan').length, cls: 'green' },
      { label: 'Mortgage Loan', count: leads.filter(l => l.product === 'Mortgage Loan').length, cls: 'amber' },
      { label: 'Machinery Loan', count: leads.filter(l => l.product === 'Machinery Loan').length, cls: '' },
      { label: 'Balance Transfer', count: leads.filter(l => l.product === 'Balance Transfer').length, cls: 'slate' }
    ];
    const maxCount = Math.max(1, ...productCounts.map(p => p.count));
    mount.innerHTML = `<div class="adm-charts-row">
      <div class="adm-panel" style="margin-bottom:0"><div class="adm-panel-head"><h2>Pipeline by Product</h2></div><div class="adm-bars">${productCounts.map(p => `<div class="adm-bar-row"><span><strong>${p.label}</strong></span><div class="adm-bar-track"><div class="adm-bar-fill ${p.cls}" style="width:${Math.round((p.count / maxCount) * 100)}%"></div></div><strong style="text-align:right">${p.count}</strong></div>`).join('')}</div></div>
      <div class="adm-panel" style="margin-bottom:0"><div class="adm-panel-head"><h2>Quick Shortcuts</h2></div><div style="display:grid;gap:10px">
        <button type="button" class="adm-oc-btn" data-jump="customers">Open All Customers CRM</button>
        <button type="button" class="adm-oc-btn" data-jump="applications">Review Loan Applications</button>
        <button type="button" class="adm-oc-btn" data-jump="cards">Manage Credit Card Links</button>
        <button type="button" class="adm-oc-btn" data-jump="settings">Update ₹999 Fee &amp; WhatsApp</button>
      </div></div></div>`;
    mount.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.jump; renderActiveTab(); }));
  }

  /* ---------------- LEADS / PARTNERS / CARDS / BANKS / SETTINGS ---------------- */
  function renderLeads(mount) {
    let filterProd = 'All';
    mount.innerHTML = `<div class="adm-panel"><div class="adm-panel-head"><h2>Product Leads</h2><button type="button" class="adm-oc-btn" style="width:auto;padding:0 14px" id="btnExportLeads">↓ Export CSV</button></div>
      <div class="adm-toolbar"><select id="leadProdFilter" class="kz-select-sm"><option value="All">All Products</option><option>Home Loan</option><option>Mortgage Loan</option><option>Machinery Loan</option><option>Balance Transfer</option></select></div>
      <div class="adm-table-wrap" id="leadsTableWrap"></div></div>`;
    function draw() {
      const rows = Store.getLeads().filter(l => filterProd === 'All' || l.product === filterProd);
      const statuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Closed'];
      document.getElementById('leadsTableWrap').innerHTML = rows.length ? `<table class="adm-table"><thead><tr><th>ID</th><th>Product</th><th>Lead</th><th>Amount</th><th>City</th><th>Details</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(l => `<tr><td><strong>${UI.escapeHtml(l.id)}</strong></td><td><span class="adm-pill adm-pill-violet">${UI.escapeHtml(l.product)}</span></td><td>${UI.escapeHtml(l.name)}<span class="adm-cell-sub">${UI.escapeHtml(l.mobile)}</span></td><td><strong>${UI.formatINR(l.amount)}</strong></td><td>${UI.escapeHtml(l.city || '—')}</td><td>${UI.escapeHtml(l.extra || '—')}</td><td><select class="adm-status-select" data-ls="${UI.escapeHtml(l.id)}">${statuses.map(s => `<option ${l.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td><button type="button" class="adm-icon-btn danger" data-dl="${UI.escapeHtml(l.id)}">Del</button></td></tr>`).join('')}</tbody></table>` : '<p class="kz-center" style="padding:24px;color:#64748B">No leads found.</p>';
      mount.querySelectorAll('[data-ls]').forEach(s => s.addEventListener('change', () => { Store.updateLead(s.dataset.ls, { status: s.value }); UI.showToast('Updated!', 'success'); }));
      mount.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => { if (confirm('Delete?')) { Store.deleteLead(b.dataset.dl); updateNavCounts(); draw(); } }));
    }
    document.getElementById('leadProdFilter').addEventListener('change', e => { filterProd = e.target.value; draw(); });
    document.getElementById('btnExportLeads').addEventListener('click', () => Store.exportCSV('kredza-product-leads.csv', Store.getLeads()));
    draw();
  }

  function renderPartners(mount) {
    const rows = Store.getPartnerLeads(); const statuses = ['New', 'Contacted', 'KYC Pending', 'Approved', 'Rejected'];
    mount.innerHTML = `<div class="adm-panel"><div class="adm-panel-head"><h2>Partner Inquiries</h2><button type="button" class="adm-oc-btn" style="width:auto;padding:0 14px" id="btnExportPt">↓ Export CSV</button></div>
      <div class="adm-table-wrap">${rows.length ? `<table class="adm-table"><thead><tr><th>ID</th><th>Partner</th><th>Type</th><th>Volume</th><th>City</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(p => `<tr><td><strong>${UI.escapeHtml(p.id)}</strong></td><td>${UI.escapeHtml(p.name)}<span class="adm-cell-sub">${UI.escapeHtml(p.mobile)}</span></td><td>${UI.escapeHtml(p.partnerType)}</td><td>${UI.escapeHtml(p.monthlyVolume)}</td><td>${UI.escapeHtml(p.city || '—')}</td><td><select class="adm-status-select" data-ps="${UI.escapeHtml(p.id)}">${statuses.map(s => `<option ${p.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td><button type="button" class="adm-icon-btn danger" data-dp="${UI.escapeHtml(p.id)}">Del</button></td></tr>`).join('')}</tbody></table>` : '<p class="kz-center" style="padding:24px;color:#64748B">No partner leads yet.</p>'}</div></div>`;
    document.getElementById('btnExportPt').addEventListener('click', () => Store.exportCSV('kredza-partner-leads.csv', rows));
    mount.querySelectorAll('[data-ps]').forEach(s => s.addEventListener('change', () => { Store.updatePartnerLead(s.dataset.ps, { status: s.value }); UI.showToast('Updated!', 'success'); }));
    mount.querySelectorAll('[data-dp]').forEach(b => b.addEventListener('click', () => { if (confirm('Delete?')) { Store.deletePartnerLead(b.dataset.dp); renderPartners(mount); updateNavCounts(); } }));
  }

  function renderCards(mount) {
    const cards = Store.getCreditCards(false);
    mount.innerHTML = `<div class="adm-panel"><div class="adm-panel-head"><h2>Credit Cards &amp; Direct Links</h2><button type="button" class="kz-btn kz-btn-primary kz-btn-sm" id="btnAddCard" style="background:#4B45FF;border-color:#4B45FF">+ Add Card</button></div>
      <div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Card</th><th>Bank</th><th>Category</th><th>Fees</th><th>Link</th><th></th></tr></thead><tbody>${cards.map(c => `<tr><td><strong>${UI.escapeHtml(c.name)}</strong></td><td>${UI.escapeHtml(c.bank)}</td><td><span class="adm-pill adm-pill-violet">${UI.escapeHtml(c.category)}</span></td><td>${UI.escapeHtml(c.joiningFee)} / ${UI.escapeHtml(c.annualFee)}</td><td><a href="${UI.escapeHtml(c.applyUrl)}" target="_blank" class="kz-link-btn" style="font-size:12px">Open ↗</a></td><td style="white-space:nowrap"><button type="button" class="adm-icon-btn" data-ec="${UI.escapeHtml(c.id)}">Edit</button> <button type="button" class="adm-icon-btn danger" data-dc="${UI.escapeHtml(c.id)}">Del</button></td></tr>`).join('')}</tbody></table></div></div>`;
    function editCard(card) {
      const c = card || { bank: 'HDFC Bank', name: '', category: 'Cashback', joiningFee: '₹0', annualFee: '₹0', rewardHighlight: '', features: ['Fast online approval'], badge: 'Popular', applyUrl: 'https://www.hdfcbank.com/personal/pay/cards/credit-cards', rating: 4.7, cardColor: 'linear-gradient(135deg,#111827,#4b45ff)', active: true };
      openModal(card ? 'Edit Credit Card' : 'Add Credit Card', `<form id="admCF" class="kz-form-grid">
        <div class="kz-field"><label>Card Name *</label><input class="kz-input" name="name" value="${UI.escapeHtml(c.name)}" required /></div>
        <div class="kz-field"><label>Bank *</label><input class="kz-input" name="bank" value="${UI.escapeHtml(c.bank)}" required /></div>
        <div class="kz-field"><label>Category</label><select class="kz-input" name="category">${['Cashback', 'Lifetime Free', 'Travel', 'Rewards', 'Fuel', 'Business', 'Premium'].map(x => `<option ${c.category === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="kz-field"><label>Badge</label><input class="kz-input" name="badge" value="${UI.escapeHtml(c.badge || '')}" /></div>
        <div class="kz-field"><label>Joining Fee</label><input class="kz-input" name="joiningFee" value="${UI.escapeHtml(c.joiningFee)}" /></div>
        <div class="kz-field"><label>Annual Fee</label><input class="kz-input" name="annualFee" value="${UI.escapeHtml(c.annualFee)}" /></div>
        <div class="kz-field kz-col-2"><label>Highlight *</label><input class="kz-input" name="rewardHighlight" value="${UI.escapeHtml(c.rewardHighlight)}" required /></div>
        <div class="kz-field kz-col-2"><label>Direct Apply URL *</label><input class="kz-input" type="url" name="applyUrl" value="${UI.escapeHtml(c.applyUrl)}" required /></div>
        <div class="kz-field kz-col-2"><label>Features</label><input class="kz-input" name="features" value="${UI.escapeHtml((c.features || []).join(', '))}" /></div>
        <div class="kz-col-2" style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="kz-btn kz-btn-outline" onclick="document.getElementById('admModalBackdrop').classList.add('kz-hidden')">Cancel</button><button type="submit" class="kz-btn kz-btn-primary" style="background:#4B45FF;border-color:#4B45FF">Save Card</button></div>
      </form>`);
      document.getElementById('admCF').addEventListener('submit', e => {
        e.preventDefault(); const fd = new FormData(e.target);
        Store.saveCreditCard({ id: c.id, name: fd.get('name').trim(), bank: fd.get('bank').trim(), category: fd.get('category'), badge: fd.get('badge').trim(), joiningFee: fd.get('joiningFee').trim(), annualFee: fd.get('annualFee').trim(), rewardHighlight: fd.get('rewardHighlight').trim(), applyUrl: fd.get('applyUrl').trim(), features: fd.get('features').split(',').map(s => s.trim()).filter(Boolean), rating: c.rating || 4.7, cardColor: c.cardColor, active: true });
        closeModal(); renderCards(mount); updateNavCounts(); UI.showToast('Saved!', 'success');
      });
    }
    document.getElementById('btnAddCard').addEventListener('click', () => editCard(null));
    mount.querySelectorAll('[data-ec]').forEach(b => b.addEventListener('click', () => editCard(cards.find(x => x.id === b.dataset.ec))));
    mount.querySelectorAll('[data-dc]').forEach(b => b.addEventListener('click', () => { if (confirm('Delete?')) { Store.deleteCreditCard(b.dataset.dc); renderCards(mount); updateNavCounts(); } }));
  }

  function renderBanks(mount) {
    const banks = Store.getBankOffers();
    mount.innerHTML = `<div class="adm-panel"><div class="adm-panel-head"><h2>Bank Offers</h2><button type="button" class="kz-btn kz-btn-primary kz-btn-sm" id="btnAddBank" style="background:#4B45FF;border-color:#4B45FF">+ Add Bank</button></div>
      <div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Bank</th><th>Personal ROI</th><th>Business ROI</th><th>Max PL / BL</th><th>Min Income</th><th></th></tr></thead><tbody>${banks.map(b => `<tr><td><strong>${UI.escapeHtml(b.name)}</strong></td><td>${b.ratePersonal}%</td><td>${b.rateBusiness}%</td><td>${UI.formatCompactINR(b.maxAmountPersonal)} / ${UI.formatCompactINR(b.maxAmountBusiness)}</td><td>${UI.formatINR(b.minIncome)}</td><td style="white-space:nowrap"><button type="button" class="adm-icon-btn" data-eb="${UI.escapeHtml(b.id)}">Edit</button> <button type="button" class="adm-icon-btn danger" data-db="${UI.escapeHtml(b.id)}">Del</button></td></tr>`).join('')}</tbody></table></div></div>`;
    function editBank(bank) {
      const b = bank || { name: '', shortCode: 'BK', color: '#4B45FF', products: ['personal', 'business'], minIncome: 20000, ratePersonal: 10.75, rateBusiness: 12.5, maxAmountPersonal: 3000000, maxAmountBusiness: 5000000, processingFee: '1.5%', disbursalTime: '24 Hours', tag: 'Partner Bank', rating: 4.6, active: true };
      openModal(bank ? 'Edit Bank' : 'Add Bank', `<form id="admBF" class="kz-form-grid">
        <div class="kz-field"><label>Bank Name *</label><input class="kz-input" name="name" value="${UI.escapeHtml(b.name)}" required /></div>
        <div class="kz-field"><label>Short Code</label><input class="kz-input" name="shortCode" maxlength="2" value="${UI.escapeHtml(b.shortCode)}" required /></div>
        <div class="kz-field"><label>Personal ROI (%)</label><input class="kz-input" type="number" step="0.05" name="ratePersonal" value="${b.ratePersonal}" required /></div>
        <div class="kz-field"><label>Business ROI (%)</label><input class="kz-input" type="number" step="0.05" name="rateBusiness" value="${b.rateBusiness}" required /></div>
        <div class="kz-field"><label>Max Personal (₹)</label><input class="kz-input" type="number" name="maxAmountPersonal" value="${b.maxAmountPersonal}" required /></div>
        <div class="kz-field"><label>Max Business (₹)</label><input class="kz-input" type="number" name="maxAmountBusiness" value="${b.maxAmountBusiness}" required /></div>
        <div class="kz-field"><label>Min Income (₹)</label><input class="kz-input" type="number" name="minIncome" value="${b.minIncome}" required /></div>
        <div class="kz-field"><label>Processing Fee</label><input class="kz-input" name="processingFee" value="${UI.escapeHtml(b.processingFee)}" /></div>
        <div class="kz-col-2" style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="kz-btn kz-btn-outline" onclick="document.getElementById('admModalBackdrop').classList.add('kz-hidden')">Cancel</button><button type="submit" class="kz-btn kz-btn-primary" style="background:#4B45FF;border-color:#4B45FF">Save Bank</button></div>
      </form>`);
      document.getElementById('admBF').addEventListener('submit', e => {
        e.preventDefault(); const fd = new FormData(e.target);
        Store.saveBankOffer({ id: b.id, name: fd.get('name').trim(), shortCode: fd.get('shortCode').trim().toUpperCase(), color: b.color || '#4B45FF', products: ['personal', 'business'], ratePersonal: Number(fd.get('ratePersonal')), rateBusiness: Number(fd.get('rateBusiness')), maxAmountPersonal: Number(fd.get('maxAmountPersonal')), maxAmountBusiness: Number(fd.get('maxAmountBusiness')), minIncome: Number(fd.get('minIncome')), processingFee: fd.get('processingFee').trim(), disbursalTime: b.disbursalTime || '24 Hours', tag: b.tag || 'Partner Bank', rating: b.rating || 4.6, active: true });
        closeModal(); renderBanks(mount); updateNavCounts(); UI.showToast('Saved!', 'success');
      });
    }
    document.getElementById('btnAddBank').addEventListener('click', () => editBank(null));
    mount.querySelectorAll('[data-eb]').forEach(b => b.addEventListener('click', () => editBank(banks.find(x => x.id === b.dataset.eb))));
    mount.querySelectorAll('[data-db]').forEach(b => b.addEventListener('click', () => { if (confirm('Delete?')) { Store.deleteBankOffer(b.dataset.db); renderBanks(mount); updateNavCounts(); } }));
  }

  function renderSettings(mount) {
    const s = Store.getSettings();
    mount.innerHTML = `<div class="adm-panel"><div class="adm-panel-head"><h2>Platform Settings</h2></div>
      <form id="admSF" class="kz-form-grid">
        <div class="kz-field"><label>Loan Agent Fee (₹)</label><input type="number" name="agentFee" class="kz-input" value="${Number(s.agentFee) || 999}" required /></div>
        <div class="kz-field"><label>Agent Plan Title</label><input type="text" name="agentPlanTitle" class="kz-input" value="${UI.escapeHtml(s.agentPlanTitle)}" required /></div>
        <div class="kz-field kz-col-2"><label>WhatsApp Channel URL</label><input type="url" name="whatsappChannelUrl" class="kz-input" value="${UI.escapeHtml(s.whatsappChannelUrl)}" required /></div>
        <div class="kz-field"><label>Support Phone</label><input type="text" name="supportPhone" class="kz-input" value="${UI.escapeHtml(s.supportPhone)}" /></div>
        <div class="kz-field"><label>Support Email</label><input type="email" name="supportEmail" class="kz-input" value="${UI.escapeHtml(s.supportEmail)}" /></div>
        <div class="kz-field kz-col-2"><label>Office Address</label><input type="text" name="address" class="kz-input" value="${UI.escapeHtml(s.address)}" /></div>
        <div class="kz-field"><label>Admin Email</label><input type="email" name="adminEmail" class="kz-input" value="${UI.escapeHtml(s.adminEmail)}" required /></div>
        <div class="kz-field"><label>Admin Password</label><input type="text" name="adminPass" class="kz-input" value="${UI.escapeHtml(s.adminPass)}" required /></div>
        <div class="kz-col-2" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
          <button type="submit" class="kz-btn kz-btn-primary" style="background:#4B45FF;border-color:#4B45FF">Save Settings</button>
          <button type="button" id="admExportJson" class="kz-btn kz-btn-outline">Export JSON Backup</button>
          <button type="button" id="admResetDemo" class="kz-btn kz-btn-danger-outline">Reset Demo Data</button>
        </div>
      </form></div>`;
    document.getElementById('admSF').addEventListener('submit', e => {
      e.preventDefault(); const fd = new FormData(e.target);
      Store.updateSettings({ agentFee: Number(fd.get('agentFee')) || 999, agentPlanTitle: fd.get('agentPlanTitle').trim(), whatsappChannelUrl: fd.get('whatsappChannelUrl').trim(), supportPhone: fd.get('supportPhone').trim(), supportEmail: fd.get('supportEmail').trim(), address: fd.get('address').trim(), adminEmail: fd.get('adminEmail').trim(), adminPass: fd.get('adminPass') });
      UI.showToast('Settings saved live!', 'success');
    });
    document.getElementById('admExportJson').addEventListener('click', () => { const blob = new Blob([JSON.stringify(Store.getAll(), null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'kredza-backup.json'; a.click(); URL.revokeObjectURL(url); });
    document.getElementById('admResetDemo').addEventListener('click', () => { if (confirm('Reset demo data?')) { Store.resetDemo(); renderActiveTab(); UI.showToast('Reset done.', 'info'); } });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const login = document.getElementById('admLoginScreen');
    const shell = document.getElementById('admAppShell');
    function openApp() { login.classList.add('kz-hidden'); shell.classList.remove('kz-hidden'); renderActiveTab(); }
    if (Store.isAdminLoggedIn()) openApp();
    document.getElementById('admLoginForm').addEventListener('submit', e => {
      e.preventDefault();
      if (Store.loginAdmin(document.getElementById('admEmail').value, document.getElementById('admPass').value)) openApp();
      else UI.showToast('Invalid email or password.', 'error');
    });
    document.getElementById('admLogoutBtn').addEventListener('click', () => { Store.logoutAdmin(); shell.classList.add('kz-hidden'); login.classList.remove('kz-hidden'); });
    document.getElementById('admRefreshBtn').addEventListener('click', () => { renderActiveTab(); UI.showToast('Refreshed!', 'info'); });
    document.querySelectorAll('.adm-nav-btn').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.tab; renderActiveTab(); }));
    document.getElementById('admModalClose').addEventListener('click', closeModal);
    document.getElementById('admModalBackdrop').addEventListener('click', e => { if (e.target.id === 'admModalBackdrop') closeModal(); });
  });
})(window);
