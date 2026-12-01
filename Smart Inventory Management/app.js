(() => {
  'use strict';

  const KEY = 'gangaPipesInventory_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const inr = (n) => '₹ ' + Math.round(n || 0).toLocaleString('en-IN');
  const compactInr = (n) => n >= 1e7 ? `₹ ${(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹ ${(n / 1e5).toFixed(2)} L` : inr(n);
  const isLow = (i) => Number(i.stock) <= Number(i.minBuffer);

  const DEFAULT = {
    activeView: 'dashboard',
    inventoryFilter: { category: 'all', search: '', status: 'all' },
    ordersFilter: 'all',
    alertsFilter: 'all',
    settings: {
      facilityName: 'Ganga Pipes - Plant 01 Extrusion & Polymer Unit',
      shortFacility: 'Ganga Pipes – Sikandrabad Industrial Area',
      address: 'Plot B-18, Sikandrabad Industrial Area, Bulandshahr, UP - 203205',
      shift: 'Shift A (08:00 - 16:00)',
      plantHead: 'Ramesh Patel',
      plantLabel: 'Sikandrabad Plant 01'
    },
    metrics: {
      todayExtrusion: 1420, dailyTarget: 1450, scrapRate: 0.38, efficiency: 94.6, leadTimeDays: 3.8,
      monthlyProduction: [
        { month: 'May', mt: 280 }, { month: 'Jun', mt: 310 }, { month: 'Jul', mt: 340 },
        { month: 'Aug', mt: 330 }, { month: 'Sep', mt: 365 }, { month: 'Oct', mt: 390 }
      ]
    },
    inventory: [
      { id: 'item-k67', name: 'PVC Resin K-67 (Suspension Polymer)', subtitle: 'Prime Grade, Bulk / 25kg Bags', category: 'raw', stock: 12, minBuffer: 25, unit: 'MT', unitPrice: 86000 },
      { id: 'item-caco3', name: 'Micronized CaCO3 Filler (Coated)', subtitle: '2 Micron Ultra-Fine Powder, 50kg Bags', category: 'raw', stock: 48, minBuffer: 20, unit: 'MT', unitPrice: 18000 },
      { id: 'item-stabilizer', name: 'Lead-Free Ca-Zn One-Pack Stabilizer', subtitle: 'Thermal & UV Non-Toxic Additive, 25kg', category: 'raw', stock: 3800, minBuffer: 1500, unit: 'Kg', unitPrice: 240 },
      { id: 'item-tio2', name: 'Titanium Dioxide (TiO2 White Pigment)', subtitle: 'Rutile Grade Masterbatch, 25kg Bags', category: 'raw', stock: 1850, minBuffer: 800, unit: 'Kg', unitPrice: 220 },
      { id: 'item-agri-110', name: 'Rigid PVC Agri Pipe (110mm / 4", 6 kg/cm²)', subtitle: 'IS:4985 Standard, 6-Meter Length with Socket', category: 'finished', stock: 3200, minBuffer: 1000, unit: 'Pipes', unitPrice: 1250 },
      { id: 'item-cpvc-25', name: 'CPVC Hot & Cold Water Pipe (25mm / 1")', subtitle: 'SDR 11 Class, IS:15778 Standard, 3m Length', category: 'finished', stock: 5450, minBuffer: 1500, unit: 'Pipes', unitPrice: 550 }
    ],
    suppliers: [
      { id: 'sup-ril', name: 'Reliance Industries Ltd. (RIL)', location: 'Dahej & Hazira Petrochemicals, Gujarat', supplies: 'PVC Suspension Resin (K-67 & K-57)', rating: 99, status: 'Active Partner' },
      { id: 'sup-20m', name: '20 Microns Ltd.', location: 'Waghodia Plant, Vadodara, Gujarat', supplies: 'Micronized Coated Calcium Carbonate (CaCO3)', rating: 97, status: 'Active Partner' },
      { id: 'sup-baer', name: 'Baerlocher India Additives Pvt. Ltd.', location: 'Dewas Manufacturing Plant, Madhya Pradesh', supplies: 'Lead-Free Ca-Zn Stabilizers & Lubricants', rating: 96, status: 'Active Partner' },
      { id: 'sup-megh', name: 'Meghmani Organics Ltd.', location: 'Dahej GIDC, Bharuch, Gujarat', supplies: 'Titanium Dioxide (TiO2) White Masterbatch', rating: 95, status: 'Active Partner' }
    ],
    orders: [
      { id: 'po-104', poNumber: 'PO-2026-104', supplier: 'Reliance Industries Ltd. (RIL)', itemId: 'item-k67', materialLabel: '25 MT PVC Resin (K-67)', quantity: 25, unit: 'MT', valueINR: 2150000, eta: '12 Oct 2026', status: 'Dispatched (Tanker)', completed: false },
      { id: 'po-102', poNumber: 'PO-2026-102', supplier: '20 Microns Ltd.', itemId: 'item-caco3', materialLabel: '20 MT Micronized CaCO3', quantity: 20, unit: 'MT', valueINR: 360000, eta: '09 Oct 2026', status: 'Received (QC Pass)', completed: true },
      { id: 'po-101', poNumber: 'PO-2026-101', supplier: 'Baerlocher India Additives Pvt. Ltd.', itemId: 'item-stabilizer', materialLabel: '2,000 Kg Ca-Zn Stabilizer', quantity: 2000, unit: 'Kg', valueINR: 480000, eta: '06 Oct 2026', status: 'Delivered', completed: true },
      { id: 'po-098', poNumber: 'PO-2026-098', supplier: 'Meghmani Organics Ltd.', itemId: 'item-tio2', materialLabel: '1,000 Kg TiO2 White Pigment', quantity: 1000, unit: 'Kg', valueINR: 220000, eta: 'Tomorrow', status: 'In Transit', completed: false }
    ],
    alerts: [
      { id: 'al-1', type: 'warn', icon: '⚠️', title: 'Low Buffer Warning: PVC Resin K-67', message: 'Resin silo at 12 MT (Threshold: 25 MT). Bulk delivery tanker GJ-12-BW-8910 en route.', time: '2 hrs ago', unread: true },
      { id: 'al-2', type: 'info', icon: '🚚', title: 'Inbound Consignment Dispatched: Reliance Petrochemicals', message: '25 MT PVC Resin dispatched under PO-2026-104. Expected tomorrow night.', time: '4 hrs ago', unread: true },
      { id: 'al-3', type: 'info', icon: '✅', title: 'Hydrostatic Pressure Quality Pass: Batch #GP-412', message: '110mm Agri Pipes passed 24-hour BIS IS:4985 burst test with zero failure.', time: 'Yesterday', unread: false },
      { id: 'al-4', type: 'info', icon: '📋', title: 'BIS License Renewed', message: 'Annual certification CM/L-8419201 for IS:4985 and IS:15778 approved.', time: '3 days ago', unread: false }
    ],
    auditCounts: { 'item-k67': 12, 'item-caco3': 47.8, 'item-stabilizer': 3800, 'item-tio2': 1848, 'item-agri-110': 3200, 'item-cpvc-25': 5450 }
  };

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      return saved ? { ...structuredClone(DEFAULT), ...saved } : structuredClone(DEFAULT);
    } catch { return structuredClone(DEFAULT); }
  };

  let state = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  const toast = (msg, type = 'ok') => {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    $('toast-container').appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };

  const addAlert = (type, icon, title, message) => {
    state.alerts.unshift({ id: 'al-' + Date.now(), type, icon, title, message, time: 'Just now', unread: true });
    state.alerts.length = Math.min(state.alerts.length, 40);
  };

  const totals = () => state.inventory.reduce((acc, i) => {
    const val = i.stock * i.unitPrice;
    if (i.category === 'raw') acc.raw += val;
    else { acc.fin += val; acc.pipes += Number(i.stock); }
    acc.total += val;
    return acc;
  }, { raw: 0, fin: 0, total: 0, pipes: 0 });

  const setView = (view) => {
    state.activeView = view;
    save();
    document.querySelectorAll('.menu-item').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.view').forEach((s) => s.classList.toggle('active', s.id === `view-${view}`));
  };

  const closeModals = () => document.querySelectorAll('.modal.open').forEach((m) => m.classList.remove('open'));

  const openModal = (id) => {
    const supOpts = state.suppliers.map((s) => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('');
    if (id === 'modal-receive') {
      $('rec-item').innerHTML = state.inventory.filter((i) => i.category === 'raw').map((i) => `<option value="${esc(i.id)}">${esc(i.name)} (${num(i.stock)} ${esc(i.unit)})</option>`).join('');
      $('rec-supplier').innerHTML = supOpts;
      $('rec-unit').value = state.inventory.find((i) => i.id === $('rec-item').value)?.unit || '';
    } else if (id === 'modal-dispatch') {
      $('disp-item').innerHTML = state.inventory.filter((i) => i.category === 'finished').map((i) => `<option value="${esc(i.id)}">${esc(i.name)}</option>`).join('');
      const item = state.inventory.find((i) => i.id === $('disp-item').value);
      $('disp-available').value = item ? `${num(item.stock)} ${item.unit}` : '0';
    } else if (id === 'modal-order') {
      $('po-supplier').innerHTML = supOpts;
      $('po-item').innerHTML = state.inventory.map((i) => `<option value="${esc(i.id)}">${esc(i.name)} (${esc(i.unit)})</option>`).join('');
      syncPoPrice();
    }
    $(id)?.classList.add('open');
  };

  const syncPoPrice = () => {
    const item = state.inventory.find((i) => i.id === $('po-item').value);
    if (!item) return;
    if (!$('po-qty').value) $('po-qty').value = item.unit === 'MT' ? 25 : 1000;
    $('po-value').value = Math.round((Number($('po-qty').value) || 0) * item.unitPrice);
  };

  const openOrderFor = (itemId, supplier) => {
    openModal('modal-order');
    if (itemId) {
      $('po-item').value = itemId;
      const item = state.inventory.find((i) => i.id === itemId);
      if (item) { $('po-qty').value = Math.max(1, item.minBuffer); syncPoPrice(); }
    }
    if (supplier) $('po-supplier').value = supplier;
  };

  const openItemModal = (item = null) => {
    $('modal-item-title').textContent = item ? 'Edit Inventory Item' : 'Register New Factory Item';
    $('item-submit-btn').textContent = item ? 'Save Changes' : 'Add Item';
    $('item-edit-id').value = item ? item.id : '';
    if (item) {
      $('item-name').value = item.name; $('item-subtitle').value = item.subtitle;
      $('item-category').value = item.category; $('item-unit').value = item.unit;
      $('item-stock').value = item.stock; $('item-buffer').value = item.minBuffer; $('item-price').value = item.unitPrice;
    } else $('form-item').reset();
    openModal('modal-item');
  };

  // ==================== RENDER ====================

  function render() {
    const s = state.settings;
    const val = totals();
    const unread = state.alerts.filter((a) => a.unread).length;

    // Chrome & Settings
    $('sidebar-plant-pill').textContent = `● ${s.plantLabel}`;
    $('topbar-facility').textContent = s.shortFacility || s.facilityName;
    $('topbar-shift').textContent = s.shift;
    $('user-name').textContent = s.plantHead;
    $('user-avatar').textContent = s.plantHead.trim().split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
    $('report-auditor').textContent = `Audited by: ${s.plantHead} (Plant Head) & Amit Verma (QC Head)`;
    $('nav-alert-badge').textContent = unread;
    $('nav-alert-badge').classList.toggle('hidden', unread === 0);
    ['facility-name', 'address', 'shift', 'plant-head', 'plant-label'].forEach((k) => {
      const key = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      $('set-' + k).value = s[key];
    });

    // Dashboard
    const lowItems = state.inventory.filter(isLow);
    const k67 = state.inventory.find((i) => i.id === 'item-k67');
    const resinDays = k67 ? Math.max(1, Math.round((k67.stock / 12) * 14)) : 14;
    $('dashboard-alert-bar').classList.toggle('hidden', !lowItems.length);
    if (lowItems.length) {
      $('dashboard-alert-text').innerHTML = `⚠️ <strong>Low Buffer (${lowItems.length}):</strong> ${esc(lowItems[0].name)} at ${num(lowItems[0].stock)} ${esc(lowItems[0].unit)} (Min ${num(lowItems[0].minBuffer)}).`;
      $('dashboard-alert-action').dataset.reorderId = lowItems[0].id;
    }
    $('dashboard-kpis').innerHTML = [
      ['Active Stock Value', compactInr(val.total), 'ok', `● ${state.inventory.length} active SKUs`],
      ["Today's Extrusion", `${num(state.metrics.todayExtrusion)} Pipes`, 'ok', `↑ ${Math.round((state.metrics.todayExtrusion / state.metrics.dailyTarget) * 100)}% of target`],
      ['Resin Cover (K-67)', `${resinDays} Days`, k67 && isLow(k67) ? 'warn' : 'ok', k67 && isLow(k67) ? 'Below safety buffer' : 'Buffer healthy'],
      ['Finished Pipes Ready', `${num(val.pipes)} Pipes`, 'ok', 'Yard A & Yard B dispatch']
    ].map(([t, v, cls, sub]) => `<div class="card"><div class="kpi-title">${t}</div><div class="kpi-val">${v}</div><div class="kpi-sub ${cls}">${sub}</div></div>`).join('');

    $('dashboard-table-body').innerHTML = [...state.inventory]
      .sort((a, b) => isLow(b) - isLow(a)).slice(0, 5)
      .map((i) => `<tr><td><strong>${esc(i.name)}</strong></td><td>${i.category === 'raw' ? 'Raw Materials' : 'Finished Pipes'}</td><td>${num(i.stock)} ${esc(i.unit)}</td><td>${num(i.minBuffer)} ${esc(i.unit)}</td><td><span class="badge ${isLow(i) ? 'warn' : 'ok'}">${isLow(i) ? 'Low Buffer' : 'Healthy'}</span></td></tr>`).join('');

    // Inventory
    const { category, search, status } = state.inventoryFilter;
    $('inventory-search').value = search;
    $('inventory-status-filter').value = status;
    const counts = { all: state.inventory.length, raw: state.inventory.filter((i) => i.category === 'raw').length, finished: state.inventory.filter((i) => i.category === 'finished').length };
    const names = { all: 'All Inventory', raw: 'Raw Materials & Polymers', finished: 'Finished Pipes & Fittings' };
    document.querySelectorAll('#inventory-category-pills .cat-pill').forEach((b) => {
      b.textContent = `${names[b.dataset.cat]} (${counts[b.dataset.cat]})`;
      b.classList.toggle('active', b.dataset.cat === category);
    });
    const q = search.trim().toLowerCase();
    const invRows = state.inventory.filter((i) =>
      (category === 'all' || i.category === category) &&
      (status === 'all' || (status === 'low' ? isLow(i) : !isLow(i))) &&
      (!q || `${i.name} ${i.subtitle}`.toLowerCase().includes(q))
    );
    $('inventory-table-body').innerHTML = invRows.length ? invRows.map((i) => {
      const low = isLow(i);
      const btns = i.category === 'raw'
        ? `<button type="button" class="btn ${low ? 'btn-amber' : 'btn-outline'} btn-sm" data-action="reorder" data-id="${esc(i.id)}">${low ? 'Reorder' : 'Order'}</button><button type="button" class="btn btn-outline btn-sm" data-action="receive" data-id="${esc(i.id)}">+ Receive</button>`
        : `<button type="button" class="btn btn-outline btn-sm" data-action="dispatch" data-id="${esc(i.id)}">Dispatch</button>`;
      return `<tr><td><strong>${esc(i.name)}</strong><div style="font-size:11px;color:var(--muted)">${esc(i.subtitle)}</div></td><td>${i.category === 'raw' ? 'Raw Materials' : 'Finished Pipes'}</td><td><strong>${num(i.stock)} ${esc(i.unit)}</strong></td><td>${num(i.minBuffer)} ${esc(i.unit)}</td><td>${compactInr(i.stock * i.unitPrice)}</td><td><span class="badge ${low ? 'warn' : 'ok'}">${low ? 'Low Stock' : 'In Stock'}</span></td><td><div class="action-group">${btns}<button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${esc(i.id)}">Edit</button><button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${esc(i.id)}">×</button></div></td></tr>`;
    }).join('') : '<tr class="empty-row"><td colspan="7">No matching inventory items.</td></tr>';

    // Suppliers
    $('suppliers-grid').innerHTML = state.suppliers.map((sup) => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;gap:8px"><strong style="color:var(--dark)">${esc(sup.name)}</strong><span class="badge ok">${esc(sup.status)}</span></div>
        <p style="font-size:12px;color:var(--muted);margin-top:2px">${esc(sup.location)}</p>
        <div style="margin-top:8px;font-size:12.5px"><strong>Supplies:</strong> ${esc(sup.supplies)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
          <span style="font-size:12px;color:var(--primary);font-weight:700">★ ${sup.rating}% Reliability</span>
          <button type="button" class="btn btn-outline btn-sm" data-po-supplier="${esc(sup.name)}">+ Issue PO</button>
        </div>
      </div>`).join('');

    // Orders
    document.querySelectorAll('#orders-filter-pills .cat-pill').forEach((b) => b.classList.toggle('active', b.dataset.orderFilter === state.ordersFilter));
    const poRows = state.orders.filter((o) => state.ordersFilter === 'all' || (state.ordersFilter === 'pending' ? !o.completed : o.completed));
    $('orders-table-body').innerHTML = poRows.length ? poRows.map((o) => `
      <tr>
        <td><strong>${esc(o.poNumber)}</strong></td><td>${esc(o.supplier)}</td><td>${esc(o.materialLabel)}</td>
        <td>${inr(o.valueINR)}</td><td>${esc(o.eta)}</td>
        <td><span class="badge ${o.completed ? 'ok' : 'warn'}">${esc(o.status)}</span></td>
        <td>${o.completed ? '<span style="font-size:12px;color:var(--muted)">Closed</span>' : `<button type="button" class="btn btn-success btn-sm" data-receive-po="${esc(o.id)}">Mark Received</button>`}</td>
      </tr>`).join('') : '<tr class="empty-row"><td colspan="7">No orders found.</td></tr>';

    // Analytics
    const m = state.metrics.monthlyProduction;
    const last = m[m.length - 1]?.mt || 0, prev = m[m.length - 2]?.mt || last;
    $('analytics-kpis').innerHTML = [
      ['Monthly Tonnage', `${num(last)} MT`, `↑ ${prev ? Math.round(((last - prev) / prev) * 100) : 0}% vs last month`],
      ['Pipe Scrap Rate', `${state.metrics.scrapRate}%`, 'Below 0.75% limit'],
      ['Extrusion Efficiency', `${state.metrics.efficiency}%`, 'Twin-screw lines active'],
      ['Lead Time', `${state.metrics.leadTimeDays} Days`, 'Gujarat - UP corridor']
    ].map(([t, v, sub]) => `<div class="card"><div class="kpi-title">${t}</div><div class="kpi-val">${v}</div><div class="kpi-sub ok">${sub}</div></div>`).join('');

    const maxMT = Math.max(...m.map((x) => x.mt), 100);
    $('analytics-bar-chart').innerHTML = m.map((x) => `<div class="bar-col"><span class="bar-val">${num(x.mt)}</span><div class="bar-fill" style="height:${Math.max(12, Math.round((x.mt / maxMT) * 92))}%"></div><span class="bar-lbl">${esc(x.month)}</span></div>`).join('');
    const peak = m.reduce((a, b) => (b.mt > a.mt ? b : a), m[0]);
    $('analytics-bar-caption').textContent = `Peak extrusion reached ${num(peak.mt)} MT in ${peak.month} 2026`;

    const rawPct = val.total ? Math.round((val.raw / val.total) * 100) : 50;
    $('analytics-donut-wrap').innerHTML = `
      <div class="donut" style="background:conic-gradient(var(--primary) 0% ${rawPct}%, var(--warn) ${rawPct}% 100%)"><div class="donut-hole">${compactInr(val.total)}</div></div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
        <div><span style="display:inline-block;width:12px;height:12px;background:var(--primary);border-radius:2px;margin-right:6px"></span><strong>Raw Polymers:</strong> ${rawPct}% (${compactInr(val.raw)})</div>
        <div><span style="display:inline-block;width:12px;height:12px;background:var(--warn);border-radius:2px;margin-right:6px"></span><strong>Finished Pipes:</strong> ${100 - rawPct}% (${compactInr(val.fin)})</div>
      </div>`;

    $('analytics-meters').innerHTML = state.inventory.filter((i) => i.category === 'raw').map((i) => {
      const pct = Math.min(100, Math.max(4, Math.round((i.stock / Math.max(i.minBuffer * 2.5, 1)) * 100)));
      return `<div class="meter-row"><div style="display:flex;justify-content:space-between"><strong>${esc(i.name)}</strong><span style="${isLow(i) ? 'color:var(--warn);font-weight:700' : ''}">${isLow(i) ? 'Low Buffer' : `${pct}% safe`} (${num(i.stock)} / ${num(i.minBuffer)} ${esc(i.unit)} min)</span></div><div class="meter-track"><div class="meter-bar ${isLow(i) ? 'warn' : ''}" style="width:${pct}%"></div></div></div>`;
    }).join('');

    // Reports & Alerts
    $('reports-table-body').innerHTML = state.inventory.map((i) => {
      const phys = state.auditCounts[i.id] ?? i.stock;
      const diff = Number((phys - i.stock).toFixed(2));
      const ok = Math.abs(diff) < 0.01;
      return `<tr><td><strong>${esc(i.name)}</strong></td><td>${num(i.stock)} ${esc(i.unit)}</td><td><input type="number" step="any" min="0" class="audit-input" data-audit-id="${esc(i.id)}" value="${phys}"> ${esc(i.unit)}</td><td class="audit-variance" style="${ok ? '' : 'color:var(--warn);font-weight:700'}">${diff > 0 ? '+' : ''}${num(diff)} ${esc(i.unit)}</td><td class="audit-status"><span class="badge ${ok ? 'ok' : 'warn'}">${ok ? 'Matched' : 'Variance'}</span></td></tr>`;
    }).join('');
    updateAuditSummary();

    document.querySelectorAll('#alerts-filter-pills .cat-pill').forEach((b) => b.classList.toggle('active', b.dataset.alertFilter === state.alertsFilter));
    const alRows = state.alerts.filter((a) => state.alertsFilter === 'all' || a.type === state.alertsFilter);
    $('alerts-list').innerHTML = alRows.length ? alRows.map((a) => `
      <div class="alert-row ${a.unread ? 'unread' : ''}"><span style="font-size:20px">${esc(a.icon)}</span><div style="flex:1"><div style="display:flex;justify-content:space-between"><strong>${esc(a.title)}</strong><span style="font-size:11px;color:var(--muted)">${esc(a.time)}</span></div><p style="font-size:12.5px;color:var(--muted);margin-top:2px">${esc(a.message)}</p></div></div>`).join('')
      : '<div style="text-align:center;color:var(--muted);padding:16px">No alerts in this category.</div>';
  }

  function updateAuditSummary() {
    let bookVal = 0, physVal = 0;
    state.inventory.forEach((i) => {
      bookVal += i.stock * i.unitPrice;
      physVal += (state.auditCounts[i.id] ?? i.stock) * i.unitPrice;
    });
    const acc = bookVal ? Math.max(0, (1 - Math.abs(physVal - bookVal) / bookVal) * 100) : 100;
    $('report-match-badge').textContent = `Audit Accuracy: ${acc.toFixed(1)}% Match`;
    $('report-match-badge').className = `badge ${acc >= 98 ? 'ok' : 'warn'}`;
    $('report-total-val').textContent = `${inr(physVal)} INR`;
  }

  // ==================== EVENTS ====================

  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('.menu-item[data-view]')) return setView(t.closest('.menu-item').dataset.view);
      if (t.closest('[data-nav]')) return setView(t.closest('[data-nav]').dataset.nav);
      if (t.closest('[data-open-modal]')) return openModal(t.closest('[data-open-modal]').dataset.openModal);
      if (t.closest('[data-close-modal]') || t.classList.contains('modal')) return closeModals();
      if (t.closest('[data-po-supplier]')) return openOrderFor(null, t.closest('[data-po-supplier]').dataset.poSupplier);
      if (t.closest('[data-receive-po]')) {
        const po = state.orders.find((o) => o.id === t.closest('[data-receive-po]').dataset.receivePo);
        if (!po || po.completed) return;
        po.completed = true; po.status = 'Received (QC Pass)';
        const item = state.inventory.find((i) => i.id === po.itemId);
        if (item) { state.auditCounts[item.id] = (state.auditCounts[item.id] ?? item.stock) + po.quantity; item.stock += po.quantity; }
        addAlert('info', '✅', `PO Received: ${po.poNumber}`, `${po.materialLabel} added to inventory.`);
        save(); render(); toast(`${po.poNumber} received & stocked`);
      }
    });

    document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModals());
    $('dashboard-alert-action').onclick = (e) => openOrderFor(e.currentTarget.dataset.reorderId, null);
    $('btn-add-item').onclick = () => openItemModal();
    $('btn-print-report').onclick = () => window.print();

    $('btn-log-extrusion').onclick = () => {
      const pipe = state.inventory.find((i) => i.id === 'item-agri-110') || state.inventory.find((i) => i.category === 'finished');
      if (!pipe) return toast('Add a finished pipe SKU first.', 'warn');
      pipe.stock += 100; state.auditCounts[pipe.id] = (state.auditCounts[pipe.id] ?? 0) + 100;
      state.metrics.todayExtrusion += 100;
      state.metrics.monthlyProduction.at(-1).mt += 1;
      addAlert('info', '🏭', 'Extrusion Logged', `+100 units added to ${pipe.name}.`);
      save(); render(); toast(`Logged +100 pipes to ${pipe.name}`);
    };

    $('inventory-category-pills').onclick = (e) => {
      const b = e.target.closest('.cat-pill[data-cat]');
      if (b) { state.inventoryFilter.category = b.dataset.cat; save(); render(); }
    };
    $('inventory-search').oninput = (e) => { state.inventoryFilter.search = e.target.value; render(); };
    $('inventory-status-filter').onchange = (e) => { state.inventoryFilter.status = e.target.value; render(); };

    $('inventory-table-body').onclick = (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const item = state.inventory.find((i) => i.id === btn.dataset.id);
      if (!item) return;
      const act = btn.dataset.action;
      if (act === 'reorder') openOrderFor(item.id);
      else if (act === 'receive') { openModal('modal-receive'); $('rec-item').value = item.id; $('rec-unit').value = item.unit; }
      else if (act === 'dispatch') { openModal('modal-dispatch'); $('disp-item').value = item.id; $('disp-available').value = `${num(item.stock)} ${item.unit}`; }
      else if (act === 'edit') openItemModal(item);
      else if (act === 'delete' && confirm(`Remove "${item.name}"?`)) {
        state.inventory = state.inventory.filter((i) => i.id !== item.id);
        delete state.auditCounts[item.id];
        save(); render(); toast(`Removed ${item.name}`, 'warn');
      }
    };

    $('orders-filter-pills').onclick = (e) => {
      const b = e.target.closest('.cat-pill[data-order-filter]');
      if (b) { state.ordersFilter = b.dataset.orderFilter; save(); render(); }
    };
    $('alerts-filter-pills').onclick = (e) => {
      const b = e.target.closest('.cat-pill[data-alert-filter]');
      if (b) { state.alertsFilter = b.dataset.alertFilter; save(); render(); }
    };

    $('btn-mark-alerts-read').onclick = () => { state.alerts.forEach((a) => (a.unread = false)); save(); render(); toast('All alerts marked read'); };
    $('btn-clear-read-alerts').onclick = () => { state.alerts = state.alerts.filter((a) => a.unread); save(); render(); toast('Cleared read alerts'); };

    $('reports-table-body').oninput = (e) => {
      const inp = e.target.closest('.audit-input[data-audit-id]');
      if (!inp) return;
      const item = state.inventory.find((i) => i.id === inp.dataset.auditId);
      if (!item) return;
      const phys = Math.max(0, Number(inp.value) || 0);
      state.auditCounts[item.id] = phys;
      save();
      const diff = Number((phys - item.stock).toFixed(2)), ok = Math.abs(diff) < 0.01;
      const row = inp.closest('tr');
      row.querySelector('.audit-variance').textContent = `${diff > 0 ? '+' : ''}${num(diff)} ${item.unit}`;
      row.querySelector('.audit-variance').style = ok ? '' : 'color:var(--warn);font-weight:700';
      row.querySelector('.audit-status').innerHTML = `<span class="badge ${ok ? 'ok' : 'warn'}">${ok ? 'Matched' : 'Variance'}</span>`;
      updateAuditSummary();
    };

    $('btn-export-csv').onclick = () => {
      const csv = [['Item', 'Category', 'Unit', 'Book', 'Physical', 'Variance', 'Verified INR']];
      state.inventory.forEach((i) => {
        const p = state.auditCounts[i.id] ?? i.stock;
        csv.push([i.name, i.category, i.unit, i.stock, p, p - i.stock, Math.round(p * i.unitPrice)]);
      });
      const url = URL.createObjectURL(new Blob([csv.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }));
      Object.assign(document.createElement('a'), { href: url, download: 'ganga-pipes-audit.csv' }).click();
      URL.revokeObjectURL(url);
      toast('Exported CSV report');
    };

    $('rec-item').onchange = () => { $('rec-unit').value = state.inventory.find((i) => i.id === $('rec-item').value)?.unit || ''; };
    $('disp-item').onchange = () => { const i = state.inventory.find((x) => x.id === $('disp-item').value); $('disp-available').value = i ? `${num(i.stock)} ${i.unit}` : '0'; };
    $('po-item').onchange = syncPoPrice;
    $('po-qty').oninput = syncPoPrice;

    $('form-receive').onsubmit = (e) => {
      e.preventDefault();
      const item = state.inventory.find((i) => i.id === $('rec-item').value), qty = Number($('rec-qty').value);
      if (!item || !(qty > 0)) return toast('Invalid quantity', 'error');
      item.stock += qty; state.auditCounts[item.id] = (state.auditCounts[item.id] ?? 0) + qty;
      addAlert('info', '📦', `Received: ${item.name}`, `+${num(qty)} ${item.unit} from ${$('rec-supplier').value} (${$('rec-invoice').value}).`);
      save(); render(); e.target.reset(); closeModals(); toast(`Added ${num(qty)} ${item.unit}`);
    };

    $('form-dispatch').onsubmit = (e) => {
      e.preventDefault();
      const item = state.inventory.find((i) => i.id === $('disp-item').value), qty = Number($('disp-qty').value);
      if (!item || !(qty > 0) || qty > item.stock) return toast('Check dispatch quantity vs available stock', 'error');
      item.stock -= qty; state.auditCounts[item.id] = Math.max(0, (state.auditCounts[item.id] ?? 0) - qty);
      addAlert(isLow(item) ? 'warn' : 'info', '🚚', `Dispatched: ${item.name}`, `Shipped ${num(qty)} ${item.unit} to ${$('disp-customer').value}.`);
      save(); render(); e.target.reset(); closeModals(); toast(`Dispatched ${num(qty)} ${item.unit}`);
    };

    $('form-order').onsubmit = (e) => {
      e.preventDefault();
      const item = state.inventory.find((i) => i.id === $('po-item').value), qty = Number($('po-qty').value);
      if (!item || !(qty > 0)) return;
      const poNumber = `PO-2026-${105 + state.orders.length}`;
      state.orders.unshift({ id: 'po-' + Date.now(), poNumber, supplier: $('po-supplier').value, itemId: item.id, materialLabel: `${num(qty)} ${item.unit} ${item.name}`, quantity: qty, unit: item.unit, valueINR: Number($('po-value').value), eta: $('po-eta').value, status: 'Ordered (In Transit)', completed: false });
      addAlert('info', '📋', `PO Issued: ${poNumber}`, `${num(qty)} ${item.unit} of ${item.name}.`);
      save(); render(); e.target.reset(); closeModals(); toast(`Issued ${poNumber}`);
    };

    $('form-item').onsubmit = (e) => {
      e.preventDefault();
      const editId = $('item-edit-id').value;
      const data = { name: $('item-name').value.trim(), subtitle: $('item-subtitle').value.trim(), category: $('item-category').value, unit: $('item-unit').value, stock: Number($('item-stock').value), minBuffer: Number($('item-buffer').value), unitPrice: Number($('item-price').value) };
      if (editId) {
        Object.assign(state.inventory.find((i) => i.id === editId), data);
        state.auditCounts[editId] = data.stock;
      } else {
        const id = 'item-' + Date.now();
        state.inventory.push({ id, ...data });
        state.auditCounts[id] = data.stock;
      }
      save(); render(); closeModals(); toast(editId ? 'Item updated' : 'Item added');
    };

    $('form-supplier').onsubmit = (e) => {
      e.preventDefault();
      state.suppliers.push({ id: 'sup-' + Date.now(), name: $('sup-name').value.trim(), location: $('sup-location').value.trim(), supplies: $('sup-supplies').value.trim(), rating: Number($('sup-rating').value) || 95, status: 'Active Partner' });
      save(); render(); e.target.reset(); closeModals(); toast('Supplier added');
    };

    $('settings-form').onsubmit = (e) => {
      e.preventDefault();
      Object.assign(state.settings, { facilityName: $('set-facility-name').value, shortFacility: $('set-facility-name').value, address: $('set-address').value, shift: $('set-shift').value, plantHead: $('set-plant-head').value, plantLabel: $('set-plant-label').value });
      save(); render(); toast('Settings saved');
    };

    $('btn-reset-data').onclick = () => {
      if (!confirm('Reset all demo data?')) return;
      state = structuredClone(DEFAULT);
      save(); render(); setView('dashboard'); toast('Demo data restored');
    };

    render();
    setView(state.activeView || 'dashboard');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
