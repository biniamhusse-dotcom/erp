/* ============================================================
   MISESO  —  PROCUREMENT MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Procurement', crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Procurement', active: 'procurement' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let prs = [];
let projects = [];

async function init() {
    const data = await DataStore.loadAll(['purchase_requests', 'projects']);
    prs = data.purchase_requests || [];
    projects = data.projects || [];
    paint();
}

function paint() {
    page.appendChild(App.pageHeader({
        eyebrow: 'Operations',
        title: 'Procurement',
        lead: 'Track purchase requests, suppliers, quotations and purchase orders.',
        actions: [
            App.btn({ label: 'Suppliers', icon: 'users', kind: 'ghost' }),
            App.btn({ label: 'New request', icon: 'plus', kind: 'gold', onClick: openNewPR }),
        ]
    }));
    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    const total = prs.reduce((s, p) => s + (p.amount || 0), 0);
    k.appendChild(App.kpi({ label: 'Open requests', value: Utils.num(prs.length), delta: 4, icon: 'inbox', dark: true }));
    k.appendChild(App.kpi({ label: 'In approval',   value: Utils.num(prs.filter(p => p.status === 'Pending').length), delta: 0, icon: 'clock' }));
    k.appendChild(App.kpi({ label: 'POs issued',    value: Utils.num(prs.filter(p => p.status === 'PO Issued').length), delta: 6, icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Total value',   value: Utils.money(total), delta: 9, icon: 'cash' }));
    page.appendChild(k);

    const tabs = Utils.el('div', { class: 'm-tabs' });
    let active = 'requests';
    const defs = [
        { id: 'requests',  label: 'Purchase requests', count: prs.length },
        { id: 'suppliers', label: 'Suppliers',          count: 8 },
        { id: 'quotations',label: 'Quotations',         count: 5 },
        { id: 'orders',    label: 'Purchase orders',    count: prs.filter(p => p.status === 'PO Issued').length },
    ];
    function paintTabs() { Utils.clear(tabs);
        defs.forEach(d => tabs.appendChild(Utils.el('button', { class: 'm-tab' + (d.id === active ? ' is-active' : ''), onclick: () => { active = d.id; paintTabs(); paintBody(); } }, d.label, Utils.el('span', { class: 'm-tab__count' }, String(d.count))))); }
    page.appendChild(tabs);
    const card = App.card({ title: '', body: '', flush: true });
    const body = Utils.$('.m-card__body', card);
    page.appendChild(card);
    function th(t) { return Utils.el('th', {}, t); }
    function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }
    function paintBody() {
        Utils.clear(body);
        if (active === 'requests') body.appendChild(prTable());
        else if (active === 'suppliers') body.appendChild(suppliersTable());
        else if (active === 'quotations') body.appendChild(quoteTable());
        else if (active === 'orders') body.appendChild(ordersTable());
    }
    function prTable() {
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {}, th('ID'), th('Project'), th('Item'), th('Supplier'), th('Qty'), th('Rate'), th('Amount'), th('Requester'), th('Date'), th('Status'), th(''))));
        const tbody = Utils.el('tbody');
        prs.forEach(p => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, p.id));
            tr.appendChild(Utils.el('td', {}, p.project_id || p.project || ''));
            tr.appendChild(Utils.el('td', {}, p.item));
            tr.appendChild(Utils.el('td', {}, p.supplier));
            tr.appendChild(Utils.el('td', {}, (p.qty || 0) + ' ' + (p.unit || '')));
            tr.appendChild(Utils.el('td', {}, Utils.money(p.rate)));
            tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(p.amount)));
            tr.appendChild(Utils.el('td', {}, p.requester || ''));
            tr.appendChild(Utils.el('td', {}, Utils.date(p.date)));
            tr.appendChild(Utils.el('td', {}, badge(p.status === 'PO Issued' ? 'success' : p.status === 'Approved' ? 'info' : 'warning', p.status)));
            const acts = Utils.el('td', {});
            if (p.status === 'Approved') {
                acts.appendChild(App.btn({ label: 'Issue PO', icon: 'check', kind: 'gold', size: 'sm', onClick: () => issuePO(p.id) }));
            } else if (p.status === 'Pending') {
                acts.appendChild(App.btn({ label: 'Approve', icon: 'check', kind: 'gold', size: 'sm', onClick: () => approvePR(p.id) }));
            }
            tr.appendChild(acts); tbody.appendChild(tr);
        });
        table.appendChild(tbody); wrap.appendChild(table); return wrap;
    }
    function suppliersTable() {
        const list = ['Carrara Addis','Euro Floors','Glass Tech Ethiopia','Acacia Hardware','Atlas Lighting','Royal Paints','Summit Steel','Veneer & Co.'];
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {}, th('Supplier'), th('Category'), th('Open POs'), th('On-time %'), th('Rating'), th('Status'))));
        const tbody = Utils.el('tbody');
        list.forEach((s, i) => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, s));
            tr.appendChild(Utils.el('td', {}, ['Stone','Flooring','Glass','Hardware','Lighting','Paint','Steel','Veneer'][i % 8]));
            tr.appendChild(Utils.el('td', {}, String((i+1) * 2)));
            tr.appendChild(Utils.el('td', {}, (88 + (i % 10)) + '%'));
            tr.appendChild(Utils.el('td', {}, '★ ' + (4.2 + (i % 8) * 0.1).toFixed(1)));
            tr.appendChild(Utils.el('td', {}, badge('success', 'Active')));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody); wrap.appendChild(table); return wrap;
    }
    function quoteTable() {
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {}, th('Item'), th('Carrara'), th('Euro'), th('Atlas'), th('Best'))));
        const tbody = Utils.el('tbody');
        ['Italian marble 80m²','Oak parquet 60m²','Smart glass partition'].forEach(item => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, item));
            const rates = [1440000, 580000, 1620000];
            tr.appendChild(Utils.el('td', {}, Utils.money(rates[0])));
            tr.appendChild(Utils.el('td', {}, Utils.money(rates[0] * 1.05)));
            tr.appendChild(Utils.el('td', {}, Utils.money(rates[0] * 0.95)));
            tr.appendChild(Utils.el('td', {}, badge('gold', 'Atlas')));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody); wrap.appendChild(table); return wrap;
    }
    function ordersTable() {
        const list = prs.filter(p => p.status === 'PO Issued');
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {}, th('PO'), th('Supplier'), th('Item'), th('Amount'), th('Issued'), th('ETA'), th('Status'))));
        const tbody = Utils.el('tbody');
        list.forEach(p => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, 'PO-' + (p.id || '').slice(-6)));
            tr.appendChild(Utils.el('td', {}, p.supplier));
            tr.appendChild(Utils.el('td', {}, p.item));
            tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(p.amount)));
            tr.appendChild(Utils.el('td', {}, Utils.date(p.date)));
            tr.appendChild(Utils.el('td', {}, Utils.date(new Date(Date.now() + 7*24*3600*1000).toISOString().slice(0,10))));
            tr.appendChild(Utils.el('td', {}, badge('info', 'In transit')));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody); wrap.appendChild(table); return wrap;
    }
    async function approvePR(id) {
        const res = await DataStore.update('purchase_requests', id, { status: 'Approved' });
        Utils.toast('Request approved.', 'success');
        const idx = prs.findIndex(x => x.id === id);
        if (idx >= 0) prs[idx].status = 'Approved';
        paintBody();
    }
    async function issuePO(id) {
        const res = await DataStore.update('purchase_requests', id, { status: 'PO Issued' });
        Utils.toast('PO issued to supplier.', 'success');
        const idx = prs.findIndex(x => x.id === id);
        if (idx >= 0) prs[idx].status = 'PO Issued';
        paintBody();
    }

    function openNewPR() {
        const body = Utils.el('div', { html: `
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Project <span class="req">*</span></label>
                    <select class="m-select" id="pr-proj">${projects.map(p => `<option value="${p.id}">${p.id} — ${p.name}</option>`).join('')}</select>
                </div>
                <div class="m-field"><label class="m-field__label">Supplier</label>
                    <select class="m-select" id="pr-sup"><option>Carrara Addis</option><option>Euro Floors</option><option>Glass Tech Ethiopia</option><option>Acacia Hardware</option></select>
                </div>
            </div>
            <div class="m-field"><label class="m-field__label">Item <span class="req">*</span></label><input class="m-input" id="pr-item" placeholder="e.g. Italian marble" /></div>
            <div class="m-field--row-3">
                <div class="m-field"><label class="m-field__label">Quantity</label><input class="m-input" id="pr-qty" type="number" /></div>
                <div class="m-field"><label class="m-field__label">Unit</label>
                    <select class="m-select" id="pr-unit"><option>m²</option><option>lm</option><option>pcs</option><option>kg</option></select>
                </div>
                <div class="m-field"><label class="m-field__label">Rate (ETB)</label><input class="m-input" id="pr-rate" type="number" /></div>
            </div>
            <div class="m-field"><label class="m-field__label">Needed by</label><input class="m-input et-gr-datepicker" id="pr-date" /></div>
        `});
        Utils.openModal({
            title: 'New purchase request',
            body,
            footer: [
                App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Submit for approval', icon: 'check', kind: 'gold', onClick: async () => {
                    const qty = parseFloat(body.querySelector('#pr-qty').value || 0);
                    const rate = parseFloat(body.querySelector('#pr-rate').value || 0);
                    const payload = {
                        id: 'PR-2026-' + String(100 + prs.length).padStart(3, '0'),
                        project_id: body.querySelector('#pr-proj').value,
                        item: body.querySelector('#pr-item').value,
                        supplier: body.querySelector('#pr-sup').value,
                        qty, unit: body.querySelector('#pr-unit').value, rate,
                        amount: qty * rate,
                        requester: 'Tariku Worku',
                        date: Utils.etDate('#pr-date') || Utils.dateOnlyIso(),
                        status: 'Pending',
                    };
                    const res = await DataStore.create('purchase_requests', payload);
                    Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : 'Purchase request submitted.', res.status === 'offline' ? 'warning' : 'success');
                    Utils.closeModal();
                    init();
                }})
            ]
        });
        setTimeout(() => EtGrDatePicker.init('#pr-date', { defaultCalendar: 'ET' }), 50);
    }
    paintTabs(); paintBody();
}

init();
