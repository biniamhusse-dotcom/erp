/* ============================================================
   MISESO  —  MARKETING MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Marketing', crumbs: '<span class="sep">›</span>Customer<span class="sep">›</span>Marketing', active: 'marketing' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

async function init() {
    const leads = await DataStore.list('leads');
    paint(leads);
}

function paint(leads) {
    page.appendChild(App.pageHeader({
        eyebrow: 'Customer',
        title: 'Marketing',
        lead: 'Campaigns, lead generation, social media, content calendar.',
        actions: [
            App.btn({ label: 'New campaign', icon: 'plus', kind: 'gold' }),
        ]
    }));

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Active campaigns', value: '3', delta: 1, icon: 'star', dark: true }));
    k.appendChild(App.kpi({ label: 'Leads (30d)',      value: Utils.num(leads.length), delta: 18, icon: 'target' }));
    k.appendChild(App.kpi({ label: 'Reach',            value: '24.6K', delta: 12, icon: 'globe' }));
    k.appendChild(App.kpi({ label: 'Engagement',       value: '4.8%', delta: 0.4, icon: 'trending-up' }));
    page.appendChild(k);

    const row = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: '1.4fr 1fr', gap: '16px' } });
    row.appendChild(App.card({
        title: 'Campaigns',
        icon: 'star',
        flush: true,
        body: campaignTable(),
    }));
    row.appendChild(App.card({
        title: 'Content calendar',
        icon: 'calendar',
        body: contentCal(),
    }));
    page.appendChild(row);
    if (window.innerWidth < 1100) row.style.gridTemplateColumns = '1fr';
}

function th(t) { return Utils.el('th', {}, t); }
function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }

function campaignTable() {
    const campaigns = [
        { name: 'Luxury Penthouse Launch',  ch: 'Instagram + LinkedIn', budget: 85000,  spent: 52000, leads: 18, status: 'Live' },
        { name: 'Heritage Hotel Reveal',    ch: 'Facebook + TikTok',    budget: 60000,  spent: 60000, leads: 24, status: 'Done' },
        { name: 'Spring Interior Trends',   ch: 'Pinterest + Blog',     budget: 35000,  spent: 18000, leads:  9, status: 'Live' },
        { name: 'Architect Partnership',    ch: 'Email + LinkedIn',     budget: 25000,  spent:  5000, leads:  3, status: 'Draft' },
    ];
    const wrap = Utils.el('div');
    const t = Utils.el('table', { class: 'm-table m-table--clean' });
    t.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        th('Campaign'), th('Channel'), th('Budget'), th('Spent'), th('Leads'), th('Status'))));
    const tb = Utils.el('tbody');
    campaigns.forEach(c => {
        const tr = Utils.el('tr');
        tr.appendChild(Utils.el('td', { class: 'row-title' }, c.name));
        tr.appendChild(Utils.el('td', {}, c.ch));
        tr.appendChild(Utils.el('td', {}, Utils.money(c.budget)));
        tr.appendChild(Utils.el('td', {}, Utils.money(c.spent)));
        tr.appendChild(Utils.el('td', {}, String(c.leads)));
        tr.appendChild(Utils.el('td', {}, badge(c.status === 'Live' ? 'success' : c.status === 'Draft' ? 'info' : 'gold', c.status)));
        tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); return wrap;
}
function contentCal() {
    const items = [
        { d: '2026-06-04', t: 'Penthouse reveal post',     ch: 'Instagram' },
        { d: '2026-06-05', t: 'Heritage timelapse',        ch: 'TikTok' },
        { d: '2026-06-07', t: 'Designer interview (blog)', ch: 'Website' },
        { d: '2026-06-10', t: 'Email newsletter',          ch: 'Email' },
        { d: '2026-06-12', t: 'Pinterest mood board',      ch: 'Pinterest' },
    ];
    const wrap = Utils.el('div');
    items.forEach(i => {
        wrap.appendChild(Utils.el('div', { class: 'm-list__item' },
            Utils.el('div', { class: 'miseso-avatar', style: { background: 'var(--c-gold-soft)', color: 'var(--c-gold-3)', width: '34px', height: '34px', borderRadius: '50%', display: 'grid', placeItems: 'center' }, html: Icons.get('calendar', 14) }),
            Utils.el('div', { style: { flex: '1' } },
                Utils.el('div', { class: 'm-list__title' }, i.t),
                Utils.el('div', { class: 'm-list__sub' }, `${Utils.date(i.d)} · ${i.ch}`)
            ),
            Utils.el('div', { class: 'm-badge m-badge--gold' }, 'Scheduled')
        ));
    });
    return wrap;
}

init();
