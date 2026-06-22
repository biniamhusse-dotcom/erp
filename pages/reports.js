/* ============================================================
   MISESO  —  REPORTS & ANALYTICS MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Reports & Analytics', crumbs: '<span class="sep">›</span>System<span class="sep">›</span>Reports', active: 'reports' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

async function init() {
    const data = await DataStore.loadAll(['projects', 'invoices', 'employees']);
    paint(data);
}

function paint(data) {
    const projects  = data.projects  || [];
    const invoices  = data.invoices  || [];
    const employees = data.employees || [];

    page.appendChild(App.pageHeader({
        eyebrow: 'System',
        title: 'Reports & Analytics',
        lead: 'Live KPIs, financial insights, and operational analytics.',
        actions: [
            App.btn({ label: 'Date range',  icon: 'calendar', kind: 'ghost' }),
            App.btn({ label: 'Export PDF',  icon: 'download', kind: 'gold' }),
        ]
    }));

    const filt = Utils.el('div', { class: 'miseso-row m-mb-3' });
    filt.appendChild(Utils.el('div', { class: 'm-field__label' }, 'From:'));
    filt.appendChild(Utils.el('input', { class: 'm-input et-gr-datepicker', id: 'rep-from', style: { maxWidth: '180px' } }));
    filt.appendChild(Utils.el('div', { class: 'm-field__label' }, 'To:'));
    filt.appendChild(Utils.el('input', { class: 'm-input et-gr-datepicker', id: 'rep-to',   style: { maxWidth: '180px' } }));
    filt.appendChild(App.btn({ label: 'Apply', kind: 'gold', size: 'sm' }));
    page.appendChild(filt);

    const totalInv = invoices.reduce((s, i) => s + (i.amount || 0), 0);
    const totalPaid = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + (i.amount || 0), 0);
    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Total revenue',   value: Utils.money(totalInv), delta: 14, icon: 'cash', dark: true }));
    k.appendChild(App.kpi({ label: 'Collected',       value: Utils.money(totalPaid), delta: 9, icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Active projects', value: Utils.num(projects.filter(p => p.status === 'In Progress').length), delta: 0, icon: 'briefcase' }));
    k.appendChild(App.kpi({ label: 'Avg. project margin', value: '24%', delta: 2, icon: 'trending-up' }));
    page.appendChild(k);

    const row = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: '1fr 1fr', gap: '16px' } });

    row.appendChild(App.card({
        title: 'Headcount by department',
        icon: 'users',
        body: deptChart(employees),
    }));

    row.appendChild(App.card({
        title: 'Project performance (top 5)',
        icon: 'star',
        flush: true,
        body: perfTable(projects),
    }));
    page.appendChild(row);
    if (window.innerWidth < 1100) row.style.gridTemplateColumns = '1fr';

    function deptChart(emps) {
        const depts = {};
        emps.forEach(e => { depts[e.dept] = (depts[e.dept] || 0) + 1; });
        const max = Math.max(...Object.values(depts), 1);
        const wrap = Utils.el('div');
        const entries = Object.entries(depts).sort((a, b) => b[1] - a[1]);
        if (!entries.length) { wrap.appendChild(Utils.el('div', { class: 'm-empty' }, 'No employees yet.')); return wrap; }
        entries.forEach(([d, v]) => {
            const row = Utils.el('div', { style: { display: 'grid', gridTemplateColumns: '120px 1fr 30px', gap: '10px', alignItems: 'center', marginBottom: '10px' } });
            row.appendChild(Utils.el('div', { style: { fontSize: '13px', color: 'var(--c-text-2)' } }, d));
            const pg = Utils.el('div', { class: 'm-progress' });
            pg.appendChild(Utils.el('div', { class: 'm-progress__bar', style: { width: ((v/max)*100) + '%' } }));
            row.appendChild(pg);
            row.appendChild(Utils.el('div', { class: 'row-title', style: { textAlign: 'right' } }, String(v)));
            wrap.appendChild(row);
        });
        return wrap;
    }

    function th(t) { return Utils.el('th', {}, t); }
    function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }

    function perfTable(projs) {
        const wrap = Utils.el('div');
        const t = Utils.el('table', { class: 'm-table m-table--clean' });
        t.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Project'), th('Progress'), th('Budget'), th('Spent'), th('Variance'))));
        const tb = Utils.el('tbody');
        const sorted = [...projs].sort((a, b) => (b.progress || 0) - (a.progress || 0)).slice(0, 5);
        if (!sorted.length) { wrap.appendChild(Utils.el('div', { class: 'm-empty' }, 'No projects yet.')); return wrap; }
        sorted.forEach(p => {
            const variance = (((p.spent || 0) / (p.budget || 1)) - ((p.progress || 0) / 100)) * 100;
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, p.name));
            const prog = Utils.el('td', {},
                (() => { const wrap = Utils.el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } });
                         const pg = Utils.el('div', { class: 'm-progress', style: { width: '80px' } });
                         pg.appendChild(Utils.el('div', { class: 'm-progress__bar', style: { width: (p.progress || 0) + '%' } }));
                         wrap.appendChild(pg);
                         wrap.appendChild(Utils.el('div', { class: 'miseso-mono', style: { fontSize: '11px' } }, (p.progress || 0) + '%'));
                         return wrap; })()
            );
            tr.appendChild(prog);
            tr.appendChild(Utils.el('td', {}, Utils.money(p.budget)));
            tr.appendChild(Utils.el('td', {}, Utils.money(p.spent)));
            tr.appendChild(Utils.el('td', {}, badge(variance > 5 ? 'danger' : variance < -5 ? 'success' : 'gold', (variance > 0 ? '+' : '') + variance.toFixed(1) + '%')));
            tb.appendChild(tr);
        });
        t.appendChild(tb); wrap.appendChild(t); return wrap;
    }

    setTimeout(() => {
        EtGrDatePicker.init('#rep-from', { defaultCalendar: 'ET' });
        EtGrDatePicker.init('#rep-to',   { defaultCalendar: 'ET' });
    }, 50);
}

init();
