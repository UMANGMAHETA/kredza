/* ============================================================
   KREDZA - Credit Cards Marketplace (Bank & Card Type Filters)
   + Side-by-Side Compare Modal (Urban Money Depth, ACKO Polish)
   Direct apply links managed live from Admin Panel
   ============================================================ */

(function (window) {
  'use strict';

  const UI = window.KredzaUI;
  const Store = window.KredzaStore;

  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('kzCardsGrid');
    if (!grid) return;

    if (window.KredzaWidgets) window.KredzaWidgets.ensureCompareUI();

    const bankSelect = document.getElementById('kzFilterBank');
    const searchInput = document.getElementById('kzFilterSearch');
    const catWrap = document.getElementById('kzCategoryChips');
    const bankChipsWrap = document.getElementById('kzBankChips');
    const countEl = document.getElementById('kzCardsCount');

    let activeCategory = 'All';
    let activeBank = 'All';
    let searchTerm = '';
    let compareIds = [];

    const allCards = Store.getCreditCards(true);

    const banks = Array.from(new Set(allCards.map(c => c.bank))).sort();
    bankSelect.innerHTML = `<option value="All">All Banks (${banks.length})</option>` +
      banks.map(b => `<option value="${UI.escapeHtml(b)}">${UI.escapeHtml(b)}</option>`).join('');

    if (bankChipsWrap) {
      bankChipsWrap.innerHTML = banks.map(b => `<button type="button" class="kz-city-chip" data-bank-chip="${UI.escapeHtml(b)}">${UI.escapeHtml(b)}</button>`).join('');
      bankChipsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bank-chip]');
        if (!btn) return;
        activeBank = btn.dataset.bankChip;
        bankSelect.value = activeBank;
        render();
        window.scrollTo({ top: 180, behavior: 'smooth' });
      });
    }

    const categories = ['All'].concat(Array.from(new Set(allCards.map(c => c.category))).sort());
    catWrap.innerHTML = categories.map(cat => `
      <button type="button" class="kz-chip ${cat === 'All' ? 'active' : ''}" data-cat="${UI.escapeHtml(cat)}">
        ${UI.escapeHtml(cat)}
      </button>
    `).join('');

    function updateCompareBar() {
      const bar = document.getElementById('kzCompareBar');
      const txt = document.getElementById('kzCompareBarText');
      if (!bar || !txt) return;
      if (!compareIds.length) {
        bar.classList.add('kz-hidden');
        return;
      }
      const names = allCards.filter(c => compareIds.includes(c.id)).map(c => c.name).join(', ');
      txt.innerHTML = `<strong>${compareIds.length}/3 Cards Selected:</strong> ${UI.escapeHtml(names)}`;
      bar.classList.remove('kz-hidden');

      document.getElementById('kzCompareClearBtn').onclick = () => {
        compareIds = [];
        render();
        updateCompareBar();
      };
      document.getElementById('kzCompareOpenBtn').onclick = () => {
        const chosen = allCards.filter(c => compareIds.includes(c.id));
        if (chosen.length < 2) return UI.showToast('Select at least 2 credit cards to compare.', 'info');
        document.getElementById('kzCompareModalTitle').textContent = 'Side-by-Side Credit Card Comparison';
        document.getElementById('kzCompareModalBody').innerHTML = `
          <div class="kz-um-table-scroll">
            <table class="kz-um-table">
              <thead><tr><th>Feature</th>${chosen.map(c => `<th>${UI.escapeHtml(c.name)}</th>`).join('')}</tr></thead>
              <tbody>
                <tr><td><strong>Issuing Bank</strong></td>${chosen.map(c => `<td>${UI.escapeHtml(c.bank)}</td>`).join('')}</tr>
                <tr><td><strong>Category</strong></td>${chosen.map(c => `<td>${UI.escapeHtml(c.category)}</td>`).join('')}</tr>
                <tr><td><strong>Joining Fee</strong></td>${chosen.map(c => `<td><strong>${UI.escapeHtml(c.joiningFee)}</strong></td>`).join('')}</tr>
                <tr><td><strong>Annual Fee</strong></td>${chosen.map(c => `<td><strong>${UI.escapeHtml(c.annualFee)}</strong></td>`).join('')}</tr>
                <tr><td><strong>Primary Benefit</strong></td>${chosen.map(c => `<td class="kz-txt-indigo"><strong>${UI.escapeHtml(c.rewardHighlight)}</strong></td>`).join('')}</tr>
                <tr><td><strong>Key Perks</strong></td>${chosen.map(c => `<td><ul style="margin:0;padding-left:16px;font-size:12.5px">${(c.features || []).map(f => `<li>${UI.escapeHtml(f)}</li>`).join('')}</ul></td>`).join('')}</tr>
                <tr><td><strong>Apply Direct</strong></td>${chosen.map(c => `<td><a href="${UI.escapeHtml(c.applyUrl)}" target="_blank" rel="noopener noreferrer" class="kz-btn kz-btn-dark kz-btn-sm kz-btn-block">Apply ↗</a></td>`).join('')}</tr>
              </tbody>
            </table>
          </div>`;
        document.getElementById('kzCompareModal').classList.remove('kz-hidden');
      };
    }

    function render() {
      const q = searchTerm.toLowerCase();
      const filtered = allCards.filter(card => {
        const matchBank = activeBank === 'All' || card.bank === activeBank;
        const matchCat = activeCategory === 'All' || card.category === activeCategory;
        const matchSearch = !q ||
          card.name.toLowerCase().includes(q) ||
          card.bank.toLowerCase().includes(q) ||
          card.category.toLowerCase().includes(q) ||
          (card.rewardHighlight || '').toLowerCase().includes(q);
        return matchBank && matchCat && matchSearch;
      });

      countEl.textContent = `Showing ${filtered.length} credit card${filtered.length === 1 ? '' : 's'}`;

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="kz-empty-state">
            <h3>No credit cards match your filters</h3>
            <p>Try clearing your bank filter or switching to "All" card categories.</p>
            <button type="button" class="kz-btn kz-btn-dark" id="kzResetCardFilters">Reset Filters</button>
          </div>
        `;
        document.getElementById('kzResetCardFilters').addEventListener('click', () => {
          activeCategory = 'All'; activeBank = 'All'; searchTerm = '';
          bankSelect.value = 'All'; searchInput.value = '';
          catWrap.querySelectorAll('.kz-chip').forEach(c => c.classList.toggle('active', c.dataset.cat === 'All'));
          render();
        });
        return;
      }

      grid.innerHTML = filtered.map((card, idx) => {
        const isCmp = compareIds.includes(card.id);
        const last4 = String(1000 + ((idx * 1733 + card.name.length * 197) % 8999));
        return `
        <article class="kz-cc-card">
          <div class="kz-cc-visual" style="background:${UI.escapeHtml(card.cardColor || 'linear-gradient(135deg,#0f1d2e,#4b45ff)')}">
            <div class="kz-cc-top">
              <span class="kz-cc-bank">${UI.escapeHtml(card.bank)}</span>
              <span class="kz-cc-chip-badge">${UI.escapeHtml(card.badge || card.category)}</span>
            </div>
            <div class="kz-cc-chip"></div>
            <div class="kz-cc-bottom">
              <span class="kz-cc-mask">•••• •••• •••• ${last4}</span>
              <span class="kz-cc-cat">${UI.escapeHtml(card.category)}</span>
            </div>
          </div>
          <div class="kz-cc-body">
            <div class="kz-cc-title-row">
              <h3>${UI.escapeHtml(card.name)}</h3>
              <span class="kz-cc-rating">${card.rating || '4.6'}/5</span>
            </div>
            <p class="kz-cc-highlight">${UI.escapeHtml(card.rewardHighlight)}</p>
            <ul class="kz-cc-features">
              ${(card.features || []).slice(0, 3).map(f => `<li>${UI.escapeHtml(f)}</li>`).join('')}
            </ul>
            <div class="kz-cc-fees">
              <div><span>Joining Fee</span><strong>${UI.escapeHtml(card.joiningFee)}</strong></div>
              <div><span>Annual Fee</span><strong>${UI.escapeHtml(card.annualFee)}</strong></div>
            </div>
            <div class="kz-cc-actions">
              <a href="${UI.escapeHtml(card.applyUrl)}" target="_blank" rel="noopener noreferrer" class="kz-btn kz-btn-dark kz-btn-block">
                Apply Directly ↗
              </a>
              <button type="button" class="kz-cc-cmp-btn ${isCmp ? 'active' : ''}" data-cc-cmp="${UI.escapeHtml(card.id)}">
                ${isCmp ? '✓ Added' : '+ Compare'}
              </button>
            </div>
          </div>
        </article>`;
      }).join('');

      grid.querySelectorAll('[data-cc-cmp]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.ccCmp;
          if (compareIds.includes(id)) {
            compareIds = compareIds.filter(x => x !== id);
          } else {
            if (compareIds.length >= 3) return UI.showToast('You can compare up to 3 credit cards at once.', 'info');
            compareIds.push(id);
          }
          render();
          updateCompareBar();
        });
      });
    }

    bankSelect.addEventListener('change', () => { activeBank = bankSelect.value; render(); });
    searchInput.addEventListener('input', () => { searchTerm = searchInput.value.trim(); render(); });
    catWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.kz-chip');
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      catWrap.querySelectorAll('.kz-chip').forEach(c => c.classList.toggle('active', c === btn));
      render();
    });

    render();
  });
})(window);
