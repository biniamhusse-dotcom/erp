/* ============================================================
   MISESO  —  DESIGN STUDIO MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Design Studio', crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Design', active: 'design' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let projects = [];

async function init() {
    projects = await DataStore.list('projects');
    paint();
}

function paint() {
    page.appendChild(App.pageHeader({
        eyebrow: 'Operations',
        title: 'Design Studio',
        lead: 'Manage drawings, finishes, revisions, and client feedback in one canvas.',
        actions: [
            App.btn({ label: 'Mood board',  icon: 'star',    kind: 'ghost' }),
            App.btn({ label: 'New design',  icon: 'plus',    kind: 'gold' }),
        ]
    }));

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Active design projects', value: '4', delta: 0, icon: 'pen', dark: true }));
    k.appendChild(App.kpi({ label: 'Drawings',                value: '128', delta: 6, icon: 'ruler' }));
    k.appendChild(App.kpi({ label: 'Pending revisions',       value: '7', delta: -2, icon: 'edit' }));
    k.appendChild(App.kpi({ label: 'Client approvals',        value: '12', delta: 3, icon: 'check' }));
    page.appendChild(k);

    const tabs = Utils.el('div', { class: 'm-tabs' });
    let active = 'projects';
    const defs = [
        { id: 'projects',  label: 'Design projects', count: 4 },
        { id: 'drawings',  label: 'Drawings',        count: 128 },
        { id: 'materials', label: 'Materials & finishes', count: 24 },
        { id: 'feedback',  label: 'Client feedback', count: 12 },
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
        if (active === 'projects')      body.appendChild(projectsGrid());
        else if (active === 'drawings') body.appendChild(drawingsTable());
        else if (active === 'materials')body.appendChild(materialsGrid());
        else if (active === 'feedback') body.appendChild(feedbackList());
    }
    function projectsGrid() {
        const wrap = Utils.el('div', { class: 'miseso-grid miseso-grid-3' });
        projects.slice(0, 4).forEach(p => {
            const c = Utils.el('div', { class: 'm-card' });
            c.appendChild(Utils.el('div', { style: { height: '140px', background: 'linear-gradient(135deg, var(--c-gold-soft) 0%, var(--c-gold) 100%)', position: 'relative' } },
                Utils.el('div', { style: { position: 'absolute', top: '12px', left: '12px', background: 'rgba(0,0,0,.6)', color: 'var(--c-gold)', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' } }, p.id),
                Utils.el('div', { style: { position: 'absolute', bottom: '12px', right: '12px', background: 'rgba(255,255,255,.9)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' } }, p.type || 'Construction')
            ));
            const bd = Utils.el('div', { class: 'm-card__body' });
            bd.appendChild(Utils.el('h4', { style: { margin: '0 0 4px', fontFamily: 'var(--ff-display)' } }, p.name));
            bd.appendChild(Utils.el('div', { class: 'miseso-muted', style: { fontSize: '12px' } }, p.client || ''));
            bd.appendChild(Utils.el('div', { class: 'm-progress m-mt-2' }, Utils.el('div', { class: 'm-progress__bar', style: { width: (p.progress || 0) + '%' } })));
            bd.appendChild(Utils.el('div', { class: 'miseso-row m-mt-2', style: { justifyContent: 'space-between' } },
                Utils.el('div', { class: 'm-badge m-badge--gold' }, (p.progress || 0) + '% done'),
                Utils.el('div', { class: 'm-badge m-badge--info' }, 'v3 design')
            ));
            c.appendChild(bd);
            wrap.appendChild(c);
        });
        return wrap;
    }
    function drawingsTable() {
        const drawings = [
            { code: 'DWG-001-A', name: 'Master suite — floor plan',     rev: 'v3', project: 'PRJ-001', status: 'Approved' },
            { code: 'DWG-001-B', name: 'Master suite — ceiling RCP',     rev: 'v2', project: 'PRJ-001', status: 'Pending' },
            { code: 'DWG-001-C', name: 'Bathroom — tile layout',         rev: 'v1', project: 'PRJ-001', status: 'Draft' },
            { code: 'DWG-002-A', name: 'Living room — wall elevations',  rev: 'v2', project: 'PRJ-002', status: 'Approved' },
            { code: 'DWG-005-A', name: 'Lobby — heritage moulding',      rev: 'v4', project: 'PRJ-005', status: 'Approved' },
        ];
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {}, th('Code'), th('Drawing'), th('Project'), th('Revision'), th('Status'), th(''))));
        const tbody = Utils.el('tbody');
        drawings.forEach(d => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, d.code));
            tr.appendChild(Utils.el('td', {}, d.name));
            tr.appendChild(Utils.el('td', {}, d.project));
            tr.appendChild(Utils.el('td', {}, d.rev));
            tr.appendChild(Utils.el('td', {}, badge(d.status === 'Approved' ? 'success' : d.status === 'Pending' ? 'warning' : 'info', d.status)));
            tr.appendChild(Utils.el('td', {}, App.btn({ label: 'Open', icon: 'arrow-right', kind: 'ghost', size: 'sm' })));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody); wrap.appendChild(table); return wrap;
    }
    function materialsGrid() {
        const items = [
            { name: 'Italian Carrara Marble', cat: 'Stone',  code: 'STN-001', color: '#e8e3d7' },
            { name: 'Walnut Wall Paneling',   cat: 'Wood',   code: 'WD-014',  color: '#6b3f1c' },
            { name: 'Brushed Brass Hardware', cat: 'Metal',  code: 'MT-022',  color: '#c8a253' },
            { name: 'Belgian Linen Fabric',   cat: 'Textile',code: 'TX-007',  color: '#c4b69c' },
            { name: 'Oak Herringbone Parquet',cat: 'Wood',   code: 'WD-031',  color: '#a87b4a' },
            { name: 'Handmade Glass Mosaic',  cat: 'Tile',   code: 'TL-018',  color: '#2e6db4' },
        ];
        const wrap = Utils.el('div', { class: 'miseso-grid miseso-grid-3' });
        items.forEach(m => {
            wrap.appendChild(Utils.el('div', { class: 'm-card' },
                Utils.el('div', { style: { height: '80px', background: m.color } }),
                Utils.el('div', { class: 'm-card__body' },
                    Utils.el('div', { class: 'row-title' }, m.name),
                    Utils.el('div', { class: 'row-sub' }, `${m.cat} · ${m.code}`),
                    Utils.el('div', { class: 'm-badge m-badge--gold m-mt-2' }, 'In stock')
                )
            ));
        });
        return wrap;
    }
    function feedbackList() {
        const list = [
            { who: 'Aster Resorts', proj: 'PRJ-001', text: 'Please refine the brass inlay pattern on the dining ceiling.', date: '2026-05-22' },
            { who: 'Mr. Solomon T.', proj: 'PRJ-002', text: 'Approved the oak parquet. Continue with installation.', date: '2026-05-18' },
            { who: 'Ahadu Real Estate', proj: 'PRJ-003', text: 'Smart glass tint is too dark for the master bath. Please revise.', date: '2026-05-15' },
        ];
        const wrap = Utils.el('div');
        list.forEach(f => {
            wrap.appendChild(Utils.el('div', { class: 'm-list__item' },
                Utils.el('div', { class: 'miseso-avatar', style: { background: Utils.avatarColor(f.who), width: '34px', height: '34px', borderRadius: '50%', display: 'grid', placeItems: 'center', color: '#000', fontWeight: 700, fontSize: '12px' } }, Utils.avatarInitials(f.who)),
                Utils.el('div', { style: { flex: '1' } },
                    Utils.el('div', { class: 'm-list__title' }, f.text),
                    Utils.el('div', { class: 'm-list__sub' }, `${f.who} · ${f.proj} · ${Utils.date(f.date)}`)
                ),
                Utils.el('div', { class: 'm-badge m-badge--warning' }, 'Open')
            ));
        });
        return wrap;
    }
    paintTabs(); paintBody();
}

init();
