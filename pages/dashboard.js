/* ============================================================
   MISESO  —  DASHBOARD
   Role-aware.  CEO sees full picture; HR sees HR; Site sees
   site work; Client sees their portal preview.  Modules in
   the sidebar are auto-filtered by permissions.
   ============================================================ */
Auth.require();
if (!Auth.currentUser()) { /* redirected */ }
const user = Auth.currentUser();

Seed.run();

const role = Permissions.ROLES[user.role];

App.buildShell({
    title: 'Dashboard',
    crumbs: 'Overview',
    active: 'dashboard',
    searchScope: 'projects, people, BOQ',
});

// ---------- MAIN CONTENT ----------
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

async function init() {
    const data = await DataStore.loadAll(['projects', 'employees', 'invoices', 'leads', 'notifications', 'tenders', 'site_reports', 'boq', 'leave', 'documents']);
    paint(data);
}

function paint(data) {
    const projects     = data.projects     || [];
    const employees    = data.employees    || [];
    const invoices     = data.invoices     || [];
    const leads        = data.leads        || [];
    const notifications= data.notifications|| [];
    const tenders      = data.tenders      || [];
    const siteReports  = data.site_reports || [];
    const boq          = data.boq          || [];
    const leave        = data.leave        || [];
    const documents    = data.documents    || [];

    const firstName = user.name.split(' ')[0];
    const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0);
    const totalSpent  = projects.reduce((s, p) => s + (p.spent  || 0), 0);
    const overdue     = invoices.filter(i => i.status === 'Overdue').length;
    const active      = projects.filter(p => p.status === 'In Progress' || p.status === 'Planning').length;
    const won         = leads.filter(l => l.stage === 'Won').length;
    const avgProgress = projects.length ? Math.round(projects.reduce((s,p) => s + (p.progress || 0), 0) / projects.length) : 0;

    // ---------- HERO ----------
    const hero = Utils.el('div', { class: 'dash-hero' });
    const heroL = Utils.el('div', {});
    heroL.appendChild(Utils.el('div', { class: 'hero-eyebrow' }, `${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`));
    heroL.appendChild(Utils.el('h2', {}, `Good ${greeting()}, ${firstName}.`));
    heroL.appendChild(Utils.el('p', {}, roleSummary()));
    heroL.appendChild(Utils.el('div', { class: 'hero-actions' },
        App.btn({ label: 'Open Projects',     icon: 'briefcase',  href: 'pages/projects.html',  kind: 'gold' }),
        App.btn({ label: 'New Site Report',   icon: 'plus',       href: 'pages/site_ops.html',  kind: 'ghost' }),
        App.btn({ label: 'View Reports',      icon: 'chart',      href: 'pages/reports.html',   kind: 'ghost' })
    ));
    const heroR = Utils.el('div', {
        class: 'dash-hero__visual',
        html: donut(avgProgress, '#c8a253', 'Projects', '%')
           + donut(72, '#2f9e58', 'On Track', '%')
    });
    hero.appendChild(heroL);
    hero.appendChild(heroR);
    page.appendChild(hero);

    // ---------- KPIs ----------
    const kpis = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    kpis.appendChild(App.kpi({ label: 'Active Projects', value: Utils.num(active), delta: 12, icon: 'briefcase' }));
    kpis.appendChild(App.kpi({ label: 'Open Invoices',   value: Utils.num(invoices.length - invoices.filter(i => i.status === 'Paid').length), delta: -4, icon: 'cash' }));
    kpis.appendChild(App.kpi({ label: 'Overdue',         value: Utils.num(overdue), delta: overdue > 0 ? -2 : 0, icon: 'warning' }));
    kpis.appendChild(App.kpi({ label: 'Total Budget',    value: Utils.money(totalBudget), delta: 8, icon: 'chart' }));
    page.appendChild(kpis);

    // ---------- KPI ROW 2 (role-specific) ----------
    const kpis2 = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    if (user.role === 'ceo' || user.role === 'g_manager' || user.role === 'o_manager') {
        kpis2.appendChild(App.kpi({ label: 'Team Members',   value: Utils.num(employees.length), delta: 5, icon: 'users' }));
        kpis2.appendChild(App.kpi({ label: 'Lead Pipeline',  value: Utils.money(leads.reduce((s,l) => s + (l.value || 0), 0)), delta: 18, icon: 'target' }));
        kpis2.appendChild(App.kpi({ label: 'Tenders Active', value: Utils.num(tenders.length), delta: 0, icon: 'document' }));
        kpis2.appendChild(App.kpi({ label: 'Spent YTD',      value: Utils.money(totalSpent), delta: 6, icon: 'trend_up' }));
    } else if (user.role === 'p_manager' || user.role === 'site_super' || user.role === 'site_coord') {
        kpis2.appendChild(App.kpi({ label: 'My Projects',    value: Utils.num(projects.length), delta: 0, icon: 'briefcase' }));
        kpis2.appendChild(App.kpi({ label: 'Avg. Progress',  value: avgProgress + '%', delta: 7, icon: 'chart' }));
        kpis2.appendChild(App.kpi({ label: 'Site Reports',   value: Utils.num(siteReports.length), delta: 3, icon: 'clipboard' }));
        kpis2.appendChild(App.kpi({ label: 'Open Tasks',     value: Utils.num(14), delta: -1, icon: 'check' }));
    } else if (user.role === 'hr') {
        kpis2.appendChild(App.kpi({ label: 'Headcount',      value: Utils.num(employees.length), delta: 2, icon: 'users' }));
        kpis2.appendChild(App.kpi({ label: 'On Leave Today', value: Utils.num(1), delta: 0, icon: 'calendar' }));
        kpis2.appendChild(App.kpi({ label: 'Pending Leave',  value: Utils.num(leave.filter(l => l.status === 'Pending').length), delta: 0, icon: 'inbox' }));
        kpis2.appendChild(App.kpi({ label: 'Open Positions', value: Utils.num(3), delta: 1, icon: 'plus' }));
    } else if (user.role === 'finance') {
        kpis2.appendChild(App.kpi({ label: 'Receivables',    value: Utils.money(invoices.reduce((s,i) => s + (i.status !== 'Paid' ? (i.amount || 0) : 0), 0)), delta: 4, icon: 'cash' }));
        kpis2.appendChild(App.kpi({ label: 'Overdue',        value: Utils.num(overdue), delta: -2, icon: 'warning' }));
        kpis2.appendChild(App.kpi({ label: 'Expenses (mo.)', value: Utils.money(3377000), delta: 6, icon: 'truck_2' }));
        kpis2.appendChild(App.kpi({ label: 'Profit Margin',  value: '24%', delta: 2, icon: 'trend_up' }));
    } else if (user.role === 'boq' || user.role === 'measurement') {
        kpis2.appendChild(App.kpi({ label: 'Active BOQs',    value: Utils.num(boq.length), delta: 3, icon: 'ruler' }));
        kpis2.appendChild(App.kpi({ label: 'Pending Approval', value: Utils.num(boq.filter(b => b.status === 'Pending').length), delta: 0, icon: 'inbox' }));
        kpis2.appendChild(App.kpi({ label: 'Total Value',    value: Utils.money(boq.reduce((s,b) => s + (b.total || 0), 0)), delta: 5, icon: 'cash' }));
        kpis2.appendChild(App.kpi({ label: 'Site Visits',    value: Utils.num(8), delta: 1, icon: 'map' }));
    } else if (user.role === 'client') {
        kpis2.appendChild(App.kpi({ label: 'My Projects',    value: Utils.num(1), delta: 0, icon: 'briefcase' }));
        kpis2.appendChild(App.kpi({ label: 'Open Approvals', value: Utils.num(2), delta: 0, icon: 'check' }));
        kpis2.appendChild(App.kpi({ label: 'Pending Invoices', value: Utils.num(1), delta: 0, icon: 'cash' }));
        kpis2.appendChild(App.kpi({ label: 'Documents',      value: Utils.num(documents.length), delta: 0, icon: 'folder' }));
    } else {
        kpis2.appendChild(App.kpi({ label: 'My Tasks',       value: Utils.num(8), delta: 0, icon: 'check' }));
        kpis2.appendChild(App.kpi({ label: 'Notifications',  value: Utils.num(notifications.filter(n => !n.is_read).length), delta: 0, icon: 'bell' }));
        kpis2.appendChild(App.kpi({ label: 'This Week',      value: '5 days', delta: 0, icon: 'calendar' }));
        kpis2.appendChild(App.kpi({ label: 'Hours Logged',   value: '38h', delta: 4, icon: 'clock' }));
    }
    page.appendChild(kpis2);

    // ---------- TWO-COLUMN: Projects table + Activity ----------
    const row2 = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: '2fr 1fr', gap: '16px' } });
    row2.appendChild(App.card({
        eyebrow: 'Operations',
        icon: 'briefcase',
        title: 'Active Projects',
        headActions: [App.btn({ label: 'View all', icon: 'arrow-right', kind: 'ghost', size: 'sm', href: 'pages/projects.html' })],
        body: projectTable(projects),
    }));
    row2.appendChild(App.card({
        eyebrow: 'Live',
        icon: 'zap',
        title: 'Recent Activity',
        body: activityFeed(),
    }));
    page.appendChild(row2);

    // ---------- THREE-COLUMN: Quick actions + Bar chart + Today ----------
    const row3 = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1.4fr)', gap: '16px', marginTop: '16px' } });

    const qa = Utils.el('div', { class: 'm-card' });
    qa.appendChild(Utils.el('div', { class: 'm-card__head' },
        Utils.el('div', { class: 'miseso-row', style: { gap: '6px' } },
            Utils.el('span', { class: 'head-icon', html: Icons.get('zap', 16) }),
            Utils.el('h3', {}, 'Quick actions')
        )
    ));
    const qaBody = Utils.el('div', { class: 'm-card__body' });
    const qaGrid = Utils.el('div', { class: 'quick-actions' });
    [
        { label: 'New Project',     icon: 'plus',      href: 'pages/projects.html' },
        { label: 'Site Report',     icon: 'clipboard', href: 'pages/site_ops.html' },
        { label: 'Add BOQ Item',    icon: 'ruler',     href: 'pages/boq_module.html' },
        { label: 'Request Material',icon: 'package',   href: 'pages/procurement.html' },
        { label: 'New Invoice',     icon: 'cash',      href: 'pages/finance_module.html' },
        { label: 'Schedule Meeting',icon: 'calendar',  href: '#' },
        { label: 'Upload Document', icon: 'upload',    href: 'pages/documents.html' },
        { label: 'Send Message',    icon: 'mail',      href: '#' },
    ].forEach(q => {
        qaGrid.appendChild(Utils.el('a', { class: 'quick-action', href: q.href },
            Utils.el('div', { class: 'qa-icon', html: Icons.get(q.icon, 18) }),
            Utils.el('div', { class: 'qa-label' }, q.label)
        ));
    });
    qaBody.appendChild(qaGrid);
    qa.appendChild(qaBody);
    row3.appendChild(qa);

    row3.appendChild(App.card({
        eyebrow: 'Finance',
        icon: 'chart',
        title: 'Budget vs Spent (top projects)',
        body: barChart(projects),
    }));

    row3.appendChild(App.card({
        eyebrow: 'Site',
        icon: 'map',
        title: "Today's Site Activity",
        body: todayList(),
    }));
    page.appendChild(row3);

    if (window.innerWidth < 1100) {
        row2.style.gridTemplateColumns = '1fr';
        row3.style.gridTemplateColumns = '1fr 1fr';
    }
    if (window.innerWidth < 720) {
        row3.style.gridTemplateColumns = '1fr';
    }
}

function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
}
function roleSummary() {
    const map = {
        ceo: 'You have full access to the MISESO workspace. Strategic KPIs and approvals are waiting for your review.',
        g_manager: 'Operations and finance are on track. Two projects need your sign-off today.',
        o_manager: 'Daily site activity, attendance and procurement approvals are summarised below.',
        p_manager: 'Your project portfolio is in motion. Three milestones are due this week.',
        ex_assistant: 'Approvals, documents and schedules for the executive team are ready to coordinate.',
        hr: 'Headcount, leave and recruitment metrics are below. Two pending leave requests need review.',
        finance: 'Receivables, payables and the cash flow position are summarised below.',
        boq: 'Active BOQ items and measurement tasks are listed below.',
        measurement: 'Site measurements and verification tasks are queued for your review.',
        designer: 'Design projects, drawing revisions and material selections are below.',
        procurement: 'Purchase requests, supplier performance and inventory status are summarised.',
        purchaser: 'Active purchase orders and supplier deliveries are tracked below.',
        tender: 'Active tenders, deadlines and bid preparation tasks are below.',
        site_super: 'Today\u2019s site reports, workers and progress are below.',
        site_coord: 'Site activity, material requests and inspections are summarised.',
        driver: 'Trip assignments, fuel logs and vehicle status are below.',
        reception: 'Visitor logs, calls and meeting schedules are below.',
        it_admin: 'User access, system health and security events are below.',
        marketer: 'Active campaigns, leads and marketing performance are summarised.',
        client: 'Your project progress, documents and approvals are below.',
    };
    return map[user.role] || 'Welcome back. Here is the operational summary for your role.';
}

function projectTable(projects) {
    const wrap = Utils.el('div');
    const list = projects.slice(0, 6);
    list.forEach(p => {
        const row = Utils.el('div', { class: 'dash-proj-row' });
        row.appendChild(Utils.el('div', { class: 'pid' }, p.id));
        const titleBlock = Utils.el('div', {});
        titleBlock.appendChild(Utils.el('div', { class: 'pttl' }, p.name));
        titleBlock.appendChild(Utils.el('div', { class: 'psub' }, `${p.client || ''} · ${p.site || ''}`));
        row.appendChild(titleBlock);
        const prog = Utils.el('div', { class: 'pprog' },
            Utils.el('div', { style: { flex: '1' } },
                (() => { const pg = Utils.el('div', { class: 'm-progress' }); pg.appendChild(Utils.el('div', { class: 'm-progress__bar', style: { width: (p.progress || 0) + '%' } })); return pg; })()
            ),
            Utils.el('div', { class: 'num' }, (p.progress || 0) + '%')
        );
        row.appendChild(prog);
        row.appendChild(Utils.el('div', {}, Utils.money(p.budget)));
        row.appendChild(badge(p.status === 'In Progress' ? 'progress' : p.status === 'Nearly Done' ? 'success' : p.status === 'Planning' ? 'info' : 'gold', p.status || 'Planning'));
        row.appendChild(badge(p.priority === 'High' ? 'danger' : p.priority === 'Medium' ? 'warning' : 'info', p.priority || 'Medium'));
        wrap.appendChild(row);
    });
    if (!list.length) wrap.appendChild(Utils.el('div', { class: 'm-empty' }, 'No projects yet.'));
    return wrap;
}

function badge(kind, text) {
    return Utils.el('span', { class: `m-badge m-badge--${kind} m-badge--dot` }, text);
}

function activityFeed() {
    const items = [
        { c: '#c8a253', i: 'SH', t: '<b>Samuel Hussen</b> approved the Hillside Villa BOQ',           time: '12 min ago' },
        { c: '#2e6db4', i: 'YA', t: '<b>Yonas Alemu</b> updated progress on <b>PRJ-001</b> to 62%',     time: '34 min ago' },
        { c: '#2f9e58', i: 'MT', t: '<b>Mulugeta Tesfa</b> submitted morning site report for <b>PRJ-001</b>', time: '1 hr ago' },
        { c: '#c0392b', i: 'DM', t: '<b>Dawit Mengistu</b> flagged <b>INV-2603</b> as overdue',         time: '2 hr ago' },
        { c: '#8a6b29', i: 'TW', t: '<b>Tariku Worku</b> issued PO-2026-014 to Carrara Addis',         time: '3 hr ago' },
        { c: '#2e6db4', i: 'BT', t: '<b>Bethlehem T.</b> added a new lead — Marriott Executive Lounge', time: '5 hr ago' },
    ];
    const wrap = Utils.el('div');
    items.forEach(a => {
        wrap.appendChild(Utils.el('div', { class: 'activity-item' },
            Utils.el('div', { class: 'av', style: { background: a.c } }, a.i),
            Utils.el('div', { class: 'body' },
                Utils.el('div', { class: 'ttl', html: a.t }),
                Utils.el('div', { class: 'time' }, a.time)
            )
        ));
    });
    return wrap;
}

function barChart(projects) {
    const wrap = Utils.el('div');
    const data = projects.slice(0, 8);
    const max = Math.max(...data.map(d => d.budget || 0), 1);
    const chart = Utils.el('div', { class: 'bar-chart' });
    data.forEach(p => {
        const spentPct = (p.spent / (p.budget || 1)) * 100;
        const bar = Utils.el('div', { class: 'bar', style: { height: ((p.budget / max) * 130) + 'px' }, 'data-label': (p.id || '').replace('PRJ-','') });
        bar.title = `${p.name}\nBudget: ${Utils.money(p.budget)}\nSpent: ${Utils.money(p.spent)} (${spentPct.toFixed(0)}%)`;
        chart.appendChild(bar);
    });
    wrap.appendChild(chart);
    wrap.appendChild(Utils.el('div', { class: 'bar-chart-legend' }, 'Bar height = total budget · Hover for spend %'));
    return wrap;
}

function todayList() {
    const wrap = Utils.el('div');
    const items = [
        { t: '08:00', w: '24 workers',  l: 'PRJ-001 · Marble laying',          s: 'On Track' },
        { t: '09:30', w: '12 workers',  l: 'PRJ-002 · Plastering',            s: 'On Track' },
        { t: '11:00', w: '08 workers',  l: 'PRJ-004 · Acoustic install',      s: 'At Risk'  },
        { t: '14:00', w: 'Inspection',  l: 'PRJ-005 · Heritage moulding',     s: 'On Track' },
        { t: '15:30', w: '06 workers',  l: 'PRJ-003 · Demolition control',    s: 'On Track' },
    ];
    const head = Utils.el('div', { class: 'today-row', style: { background: 'var(--c-surface-3)', fontSize: '11px', fontWeight: '700', color: 'var(--c-text-3)', textTransform: 'uppercase', letterSpacing: '.12em' } },
        Utils.el('div', {}, 'Time'),
        Utils.el('div', {}, 'Location / Activity'),
        Utils.el('div', {}, 'Crew'),
        Utils.el('div', { style: { gridColumn: 'span 3', textAlign: 'right' } }, 'Status')
    );
    wrap.appendChild(head);
    items.forEach(it => {
        wrap.appendChild(Utils.el('div', { class: 'today-row' },
            Utils.el('div', { style: { fontWeight: '600', color: 'var(--c-black)' } }, it.t),
            Utils.el('div', { style: { color: 'var(--c-text-2)' } }, it.l),
            Utils.el('div', { style: { color: 'var(--c-text-3)' } }, it.w),
            Utils.el('div', { style: { gridColumn: 'span 3', textAlign: 'right' } }, badge(it.s === 'At Risk' ? 'danger' : 'success', it.s))
        ));
    });
    return wrap;
}

function donut(pct, color, label, suffix) {
    const r = 50, c = 2 * Math.PI * r;
    const offset = c - (pct / 100) * c;
    return `<svg class="ring" viewBox="0 0 120 120" width="130" height="130">
        <circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
        <circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="10"
                stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
                transform="rotate(-90 60 60)"/>
        <text x="60" y="58" text-anchor="middle" font-family="Playfair Display, serif" font-size="22" font-weight="600" fill="#fff">${pct}${suffix}</text>
        <text x="60" y="76" text-anchor="middle" font-size="9" fill="#8a8a92" letter-spacing="2" text-transform="uppercase">${label.toUpperCase()}</text>
    </svg>`;
}

init();
