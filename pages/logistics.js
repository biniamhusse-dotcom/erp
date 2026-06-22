/* ============================================================
   MISESO  —  LOGISTICS & DRIVERS MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Logistics & Drivers', crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Logistics', active: 'logistics' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

page.appendChild(App.pageHeader({
    eyebrow: 'Operations',
    title: 'Logistics & Drivers',
    lead: 'Vehicles, trips, fuel and maintenance — all in one schedule.',
    actions: [
        App.btn({ label: 'New trip', icon: 'plus', kind: 'gold' }),
    ]
}));

const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
k.appendChild(App.kpi({ label: 'Vehicles',     value: '6', delta: 0, icon: 'truck_2', dark: true }));
k.appendChild(App.kpi({ label: 'Trips today',  value: '8', delta: 2, icon: 'map' }));
k.appendChild(App.kpi({ label: 'Fuel (week)',  value: '420L', delta: 6, icon: 'truck_2' }));
k.appendChild(App.kpi({ label: 'Maintenance due', value: '1', delta: 0, icon: 'tool' }));
page.appendChild(k);

const vehicles = [
    { plate: '3-12345-A', model: 'Toyota Land Cruiser', driver: 'Asfaw Kebede', status: 'On trip',  fuel: 65, odo: 87432, nextService: '2026-06-15' },
    { plate: '3-22780-B', model: 'Toyota Hilux',        driver: '—',            status: 'Available', fuel: 80, odo: 102445, nextService: '2026-07-20' },
    { plate: '3-31402-C', model: 'Ford Ranger',         driver: '—',            status: 'Available', fuel: 30, odo:  65432, nextService: '2026-06-10' },
    { plate: '3-40921-D', model: 'Mercedes Sprinter',   driver: '—',            status: 'In shop',  fuel:  0, odo: 152001, nextService: '2026-06-02' },
];

const trips = [
    { time: '08:30', plate: '3-12345-A', driver: 'Asfaw Kebede', from: 'Warehouse', to: 'Aster Resort (Bole)',  purpose: 'Material delivery' },
    { time: '10:00', plate: '3-22780-B', driver: 'Tariku Worku', from: 'Bole',      to: 'Skyline Tower (Sarbet)', purpose: 'Site visit' },
    { time: '13:00', plate: '3-12345-A', driver: 'Asfaw Kebede', from: 'Aster Resort', to: 'Carrara Addis warehouse', purpose: 'Pickup samples' },
    { time: '15:30', plate: '3-31402-C', driver: 'Asfaw Kebede', from: 'Office', to: 'Heritage Hotel (Piassa)', purpose: 'Document handover' },
];

const card1 = App.card({ title: 'Vehicles', icon: 'truck_2', flush: true, body: '' });
const body1 = Utils.$('.m-card__body', card1);
const t1 = Utils.el('table', { class: 'm-table m-table--clean' });
t1.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
    Utils.el('th', {}, 'Plate'), Utils.el('th', {}, 'Model'), Utils.el('th', {}, 'Driver'),
    Utils.el('th', {}, 'Status'), Utils.el('th', {}, 'Fuel'), Utils.el('th', {}, 'Odometer'), Utils.el('th', {}, 'Next service')
)));
const tb1 = Utils.el('tbody');
vehicles.forEach(v => {
    const tr = Utils.el('tr');
    tr.appendChild(Utils.el('td', { class: 'row-title' }, v.plate));
    tr.appendChild(Utils.el('td', {}, v.model));
    tr.appendChild(Utils.el('td', {}, v.driver));
    tr.appendChild(Utils.el('td', {}, Utils.el('span', { class: `m-badge m-badge--${v.status === 'On trip' ? 'info' : v.status === 'In shop' ? 'danger' : 'success'} m-badge--dot` }, v.status)));
    tr.appendChild(Utils.el('td', {},
        (() => { const pg = Utils.el('div', { class: 'm-progress', style: { width: '80px' } });
                 pg.appendChild(Utils.el('div', { class: 'm-progress__bar', style: { width: v.fuel + '%' } }));
                 return pg; })()
    ));
    tr.appendChild(Utils.el('td', { class: 'miseso-mono' }, Utils.num(v.odo) + ' km'));
    tr.appendChild(Utils.el('td', {}, Utils.date(v.nextService)));
    tb1.appendChild(tr);
});
t1.appendChild(tb1); body1.appendChild(t1);
page.appendChild(card1);

const card2 = App.card({ title: 'Today\'s trips', icon: 'map', flush: true, body: '' });
const body2 = Utils.$('.m-card__body', card2);
const t2 = Utils.el('table', { class: 'm-table m-table--clean m-table--compact' });
t2.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
    Utils.el('th', {}, 'Time'), Utils.el('th', {}, 'Vehicle'), Utils.el('th', {}, 'Driver'),
    Utils.el('th', {}, 'Route'), Utils.el('th', {}, 'Purpose')
)));
const tb2 = Utils.el('tbody');
trips.forEach(t => {
    const tr = Utils.el('tr');
    tr.appendChild(Utils.el('td', { class: 'row-title miseso-mono' }, t.time));
    tr.appendChild(Utils.el('td', {}, t.plate));
    tr.appendChild(Utils.el('td', {}, t.driver));
    tr.appendChild(Utils.el('td', {}, `${t.from} → ${t.to}`));
    tr.appendChild(Utils.el('td', { class: 'miseso-muted' }, t.purpose));
    tb2.appendChild(tr);
});
t2.appendChild(tb2); body2.appendChild(t2);
page.appendChild(card2);
