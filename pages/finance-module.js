/* ============================================================
   MISESO  —  FINANCE MODULE
   Invoices, expenses, budgets, cash flow, P&L, payments.
   ============================================================ */
Auth.require();
App.buildShell({
    title: 'Finance',
    crumbs: '<span class="sep">›</span>Finance',
    active: 'finance_module',
});

const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let invoices = [];
let expenses = [];
let projects = [];

async function init() {
    const data = await DataStore.loadAll(['invoices', 'expenses', 'projects']);
    invoices = data.invoices || [];
    expenses = data.expenses || [];
    projects = data.projects || [];
    paint();
}

function paint() {
    page.appendChild(App.pageHeader({
        eyebrow: 'Finance',
        title: 'Finance',
        lead: 'Invoices, expenses, budgets, cash flow — all reconciled with project BOQs.',
        actions: [
            App.btn({ label: 'Export',         icon: 'download', kind: 'ghost' }),
            App.btn({ label: 'New invoice',     icon: 'plus',     kind: 'gold', onClick: openNewInvoice }),
        ]
    }));

    const totalInvoiced = invoices.reduce((s, i) => s + (i.amount || 0), 0);
    const totalPaid     = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + (i.amount || 0), 0);
    const outstanding   = invoices.filter(i => i.status !== 'Paid' && i.status !== 'Draft').reduce((s, i) => s + (i.amount || 0), 0);
    const overdueAmt    = invoices.filter(i => i.status === 'Overdue').reduce((s, i) => s + (i.amount || 0), 0);
    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Invoiced YTD', value: Utils.money(totalInvoiced), delta: 14, icon: 'cash', dark: true }));
    k.appendChild(App.kpi({ label: 'Collected',     value: Utils.money(totalPaid),     delta: 9,  icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Outstanding',   value: Utils.money(outstanding),   delta: -2, icon: 'clock' }));
    k.appendChild(App.kpi({ label: 'Overdue',       value: Utils.money(overdueAmt),    delta: -3, icon: 'warning' }));
    page.appendChild(k);

    let activeTab = 'invoices';
    const tabs = Utils.el('div', { class: 'm-tabs' });
    const TAB = [
        { id: 'invoices', label: 'Invoices', count: invoices.length },
        { id: 'expenses', label: 'Expenses', count: expenses.length },
        { id: 'budgets',  label: 'Budgets',  count: projects.length },
        { id: 'cashflow', label: 'Cash flow', count: 6 },
        { id: 'pl',       label: 'P&L',      count: 0 },
    ];
    function paintTabs() {
        Utils.clear(tabs);
        TAB.forEach(t => tabs.appendChild(
            Utils.el('button', { class: 'm-tab' + (t.id === activeTab ? ' is-active' : ''), onclick: () => { activeTab = t.id; paintTabs(); paintBody(); } },
                t.label, Utils.el('span', { class: 'm-tab__count' }, String(t.count))
            )
        ));
    }
    page.appendChild(tabs);

    const bodyCard = App.card({ title: '', body: '', flush: true });
    const body = Utils.$('.m-card__body', bodyCard);
    page.appendChild(bodyCard);

    function paintBody() {
        Utils.clear(body);
        if (activeTab === 'invoices') body.appendChild(invoicesTable());
        else if (activeTab === 'expenses') body.appendChild(expensesTable());
        else if (activeTab === 'budgets') body.appendChild(budgetsTable());
        else if (activeTab === 'cashflow') body.appendChild(cashflowPanel());
        else if (activeTab === 'pl') body.appendChild(plPanel());
    }

    function th(t) { return Utils.el('th', {}, t); }
    function badge(kind, text) { return Utils.el('span', { class: `m-badge m-badge--${kind} m-badge--dot` }, text); }

    function invoicesTable() {
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Invoice'), th('Project'), th('Client'), th('Amount'), th('Date'), th('Due'), th('Status'), th('Method'), th('')
        )));
        const tbody = Utils.el('tbody');
        if (!invoices.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 9 }, Utils.el('div', { class: 'm-empty' }, 'No invoices yet.')))); }
        invoices.forEach(i => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, i.id));
            tr.appendChild(Utils.el('td', {}, i.project_id || ''));
            tr.appendChild(Utils.el('td', {}, i.client));
            tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(i.amount)));
            tr.appendChild(Utils.el('td', {}, Utils.date(i.date)));
            tr.appendChild(Utils.el('td', {}, Utils.date(i.due_date || i.dueDate)));
            tr.appendChild(Utils.el('td', {}, badge(i.status === 'Paid' ? 'success' : i.status === 'Overdue' ? 'danger' : i.status === 'Sent' ? 'info' : 'gold', i.status)));
            tr.appendChild(Utils.el('td', { class: 'miseso-muted' }, i.method));
            const acts = Utils.el('td', {});
            const aw = Utils.el('div', { class: 'm-table__actions' });
            if (i.status !== 'Paid') {
                aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--gold m-btn--sm', title: 'Mark as paid', onclick: () => markPaid(i.id), html: Icons.get('check', 12) + ' Paid' }));
            }
            aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--ghost m-btn--icon', title: 'Download PDF', onclick: () => Utils.toast('PDF generated.', 'info'), html: Icons.get('download', 14) }));
            acts.appendChild(aw);
            tr.appendChild(acts);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    function expensesTable() {
        const wrap = Utils.el('div');
        const total = expenses.reduce((s, e) => s + (e.amount || 0), 0);
        const byCat = {};
        expenses.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + (e.amount || 0); });
        const tags = Utils.el('div', { class: 'miseso-row m-mb-3', style: { flexWrap: 'wrap' } });
        tags.appendChild(Utils.el('div', { class: 'm-pill m-pill--gold' }, `Total: ${Utils.money(total)}`));
        Object.entries(byCat).forEach(([k, v]) => tags.appendChild(Utils.el('div', { class: 'm-pill' },
            Utils.el('span', { class: 'm-pill__dot' }), `${k}: ${Utils.money(v)}`)));
        wrap.appendChild(tags);

        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Project'), th('Category'), th('Description'), th('Amount'), th('Date'), th('Status'), th('')
        )));
        const tbody = Utils.el('tbody');
        if (!expenses.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 7 }, Utils.el('div', { class: 'm-empty' }, 'No expenses yet.')))); }
        expenses.forEach(e => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', {}, e.project_id || ''));
            tr.appendChild(Utils.el('td', {}, badge('gold', e.category)));
            tr.appendChild(Utils.el('td', { class: 'row-title' }, e.description || e.desc));
            tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(e.amount)));
            tr.appendChild(Utils.el('td', {}, Utils.date(e.date)));
            tr.appendChild(Utils.el('td', {}, badge(e.status === 'Approved' ? 'success' : 'warning', e.status)));
            const acts = Utils.el('td', {});
            const aw = Utils.el('div', { class: 'm-table__actions' });
            if (e.status === 'Pending') {
                aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--gold m-btn--sm', onclick: () => approveExp(e.id), html: Icons.get('check', 12) + ' Approve' }));
            }
            acts.appendChild(aw);
            tr.appendChild(acts);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    function budgetsTable() {
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Project'), th('Budget'), th('Spent'), th('Remaining'), th('Burn'), th('Status')
        )));
        const tbody = Utils.el('tbody');
        if (!projects.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 6 }, Utils.el('div', { class: 'm-empty' }, 'No projects yet.')))); }
        projects.forEach(p => {
            const remaining = (p.budget || 0) - (p.spent || 0);
            const burn = ((p.spent || 0) / (p.budget || 1) * 100).toFixed(0);
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, p.name, Utils.el('div', { class: 'row-sub' }, p.id)));
            tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(p.budget)));
            tr.appendChild(Utils.el('td', {}, Utils.money(p.spent)));
            tr.appendChild(Utils.el('td', {}, Utils.money(remaining)));
            const burnCell = Utils.el('td', {});
            const pg = Utils.el('div', { class: 'm-progress', style: { width: '100px' } });
            pg.appendChild(Utils.el('div', { class: 'm-progress__bar', style: { width: burn + '%' } }));
            burnCell.appendChild(pg);
            burnCell.appendChild(document.createTextNode(' ' + burn + '%'));
            tr.appendChild(burnCell);
            tr.appendChild(Utils.el('td', {}, badge(burn > 80 ? 'danger' : burn > 50 ? 'warning' : 'success', burn > 80 ? 'Over budget risk' : burn > 50 ? 'On track' : 'Healthy')));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    function cashflowPanel() {
        const wrap = Utils.el('div');
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const inflow  = [1.2, 1.4, 1.8, 2.1, 2.5, 2.8, 0, 0, 0, 0, 0, 0].map(x => x * 1e6);
        const outflow = [0.9, 1.1, 1.3, 1.6, 1.9, 2.1, 0, 0, 0, 0, 0, 0].map(x => x * 1e6);
        const max = Math.max(...inflow, ...outflow);
        const wrap2 = Utils.el('div', { class: 'miseso-row', style: { alignItems: 'flex-end', gap: '8px', height: '180px', padding: '12px 0' } });
        months.forEach((m, i) => {
            const col = Utils.el('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' } });
            const inBar  = Utils.el('div', { style: { width: '10px', height: ((inflow[i]/max) * 140) + 'px', background: 'var(--c-gold)', borderRadius: '4px 4px 0 0' } });
            const outBar = Utils.el('div', { style: { width: '10px', height: ((outflow[i]/max) * 140) + 'px', background: 'var(--c-black)', borderRadius: '4px 4px 0 0' } });
            col.appendChild(Utils.el('div', { style: { display: 'flex', gap: '2px', alignItems: 'flex-end' } }, inBar, outBar));
            col.appendChild(Utils.el('div', { style: { fontSize: '10px', color: 'var(--c-text-3)' } }, m));
            wrap2.appendChild(col);
        });
        wrap.appendChild(wrap2);
        wrap.appendChild(Utils.el('div', { class: 'miseso-row', style: { justifyContent: 'center', gap: '20px', fontSize: '12px', color: 'var(--c-text-2)' } },
            legend('var(--c-gold)', 'Inflow'),
            legend('var(--c-black)', 'Outflow')
        ));
        return wrap;
    }
    function legend(color, label) {
        return Utils.el('div', { class: 'miseso-row', style: { gap: '6px' } },
            Utils.el('span', { style: { width: '12px', height: '12px', background: color, borderRadius: '2px', display: 'inline-block' } }),
            label
        );
    }

    function plPanel() {
        const wrap = Utils.el('div', { class: 'miseso-grid miseso-grid-2' });
        const revenue = invoices.reduce((s, i) => s + (i.status === 'Paid' ? (i.amount || 0) : 0), 0);
        const cogs    = expenses.reduce((s, e) => s + (e.status === 'Approved' && e.category === 'Material' ? (e.amount || 0) : 0), 0);
        const opex    = expenses.reduce((s, e) => s + (e.status === 'Approved' && e.category !== 'Material' ? (e.amount || 0) : 0), 0);
        const gross   = revenue - cogs;
        const net     = gross - opex;
        wrap.appendChild(plCard('Revenue (collected)',  revenue, 'var(--c-gold-2)', '+14% YoY'));
        wrap.appendChild(plCard('Cost of goods',        -cogs,   'var(--c-danger)',  'Materials & sub-contractors'));
        wrap.appendChild(plCard('Gross profit',         gross,   gross > 0 ? 'var(--c-success)' : 'var(--c-danger)',  Math.round((gross/Math.max(revenue,1))*100) + '% margin'));
        wrap.appendChild(plCard('Operating expenses',   -opex,   'var(--c-text-2)',   'Salaries, travel, logistics'));
        const netCard = plCard('Net profit', net, net > 0 ? 'var(--c-success)' : 'var(--c-danger)', ((net/Math.max(revenue,1))*100).toFixed(1) + '% net margin');
        netCard.style.gridColumn = '1 / -1';
        wrap.appendChild(netCard);
        return wrap;
    }
    function plCard(label, value, color, sub) {
        return Utils.el('div', { class: 'm-kpi' },
            Utils.el('div', { class: 'm-kpi__label' }, label),
            Utils.el('div', { class: 'm-kpi__value', style: { color } }, Utils.money(Math.abs(value))),
            Utils.el('div', { class: 'm-kpi__delta is-neutral' }, sub)
        );
    }

    async function markPaid(id) {
        await DataStore.update('invoices', id, { status: 'Paid' });
        const inv = invoices.find(x => x.id === id);
        if (inv) inv.status = 'Paid';
        Utils.toast(`Invoice ${id} marked as paid.`, 'success');
        paintBody();
    }
    async function approveExp(id) {
        await DataStore.update('expenses', id, { status: 'Approved' });
        const e = expenses.find(x => x.id === id);
        if (e) e.status = 'Approved';
        Utils.toast('Expense approved.', 'success');
        paintBody();
    }

    function openNewInvoice() {
        const body = Utils.el('div', { html: `
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Project <span class="req">*</span></label>
                    <select class="m-select" id="inv-proj">${projects.map(p => `<option value="${p.id}">${p.id} — ${p.name}</option>`).join('')}</select>
                </div>
                <div class="m-field"><label class="m-field__label">Amount (ETB) <span class="req">*</span></label><input class="m-input" id="inv-amount" type="number" /></div>
            </div>
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Issue date</label><input class="m-input et-gr-datepicker" id="inv-date" /></div>
                <div class="m-field"><label class="m-field__label">Due date</label><input class="m-input et-gr-datepicker" id="inv-due" /></div>
            </div>
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Payment method</label>
                    <select class="m-select" id="inv-method"><option>Bank</option><option>Cheque</option><option>Cash</option><option>Mobile</option></select>
                </div>
                <div class="m-field"><label class="m-field__label">Status</label>
                    <select class="m-select" id="inv-status"><option>Draft</option><option>Sent</option><option>Paid</option></select>
                </div>
            </div>
        `});
        Utils.openModal({
            title: 'New invoice',
            body,
            footer: [
                App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Create & send', icon: 'check', kind: 'gold', onClick: async () => {
                    const proj = projects.find(p => p.id === body.querySelector('#inv-proj').value);
                    const id = 'INV-' + (2600 + invoices.length + 1);
                    const payload = {
                        id, project_id: body.querySelector('#inv-proj').value,
                        client: proj ? proj.client : '—',
                        amount: parseInt(body.querySelector('#inv-amount').value || 0),
                        date: Utils.etDate('#inv-date') || Utils.dateOnlyIso(),
                        due_date: Utils.etDate('#inv-due') || Utils.dateOnlyIso(),
                        status: body.querySelector('#inv-status').value,
                        method: body.querySelector('#inv-method').value,
                    };
                    const res = await DataStore.create('invoices', payload);
                    Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : `Invoice ${id} created.`, res.status === 'offline' ? 'warning' : 'success');
                    Utils.closeModal();
                    init();
                }})
            ]
        });
        setTimeout(() => {
            EtGrDatePicker.init('#inv-date', { defaultCalendar: 'ET' });
            EtGrDatePicker.init('#inv-due',  { defaultCalendar: 'ET' });
        }, 50);
    }

    paintTabs(); paintBody();
}

init();
