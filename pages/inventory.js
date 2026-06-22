/* ============================================================
   MISESO  —  INVENTORY MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Inventory', crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Inventory', active: 'inventory' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

const items = [
    { sku: 'STN-001', name: 'Italian Carrara Marble',  cat: 'Stone',   unit: 'm²', stock: 240, reorder: 100, location: 'WH-A', value: 18000 },
    { sku: 'WD-014',  name: 'Walnut Wall Paneling',    cat: 'Wood',    unit: 'm²', stock:  80, reorder:  50, location: 'WH-A', value: 12000 },
    { sku: 'MT-022',  name: 'Brushed Brass Hardware',  cat: 'Metal',   unit: 'pcs',stock: 450, reorder: 100, location: 'WH-B', value:  1200 },
    { sku: 'TX-007',  name: 'Belgian Linen Fabric',    cat: 'Textile', unit: 'lm', stock: 320, reorder: 150, location: 'WH-C', value:   850 },
    { sku: 'WD-031',  name: 'Oak Herringbone Parquet', cat: 'Wood',    unit: 'm²', stock:  45, reorder:  60, location: 'WH-A', value:  9200 },
    { sku: 'TL-018',  name: 'Handmade Glass Mosaic',   cat: 'Tile',    unit: 'm²', stock:  92, reorder:  50, location: 'WH-C', value: 14500 },
    { sku: 'LT-009',  name: 'Designer Pendant Light',  cat: 'Lighting',unit: 'pcs',stock:  18, reorder:  10, location: 'WH-B', value:  6500 },
    { sku: 'AC-021',  name: 'Solid Brass Door Handle', cat: 'Hardware',unit: 'pcs',stock: 134, reorder:  50, location: 'WH-B', value:  2200 },
];

page.appendChild(App.pageHeader({
    eyebrow: 'Operations',
    title: 'Inventory',
    lead: 'Live stock levels, reorder points, and warehouse locations.',
    actions: [
        App.btn({ label: 'Stock take', icon: 'check', kind: 'ghost' }),
        App.btn({ label: 'Receive',    icon: 'download', kind: 'gold' }),
    ]
}));

const totalVal = items.reduce((s, i) => s + i.stock * i.value, 0);
const low = items.filter(i => i.stock < i.reorder).length;
const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
k.appendChild(App.kpi({ label: 'SKUs in stock',  value: Utils.num(items.length), delta: 0, icon: 'package', dark: true }));
k.appendChild(App.kpi({ label: 'Stock value',    value: Utils.money(totalVal), delta: 4, icon: 'cash' }));
k.appendChild(App.kpi({ label: 'Below reorder',  value: Utils.num(low), delta: -1, icon: 'warning' }));
k.appendChild(App.kpi({ label: 'Warehouses',     value: '3', delta: 0, icon: 'home' }));
page.appendChild(k);

const card = App.card({ title: 'Stock on hand', icon: 'package', flush: true, body: '' });
const body = Utils.$('.m-card__body', card);
page.appendChild(card);

function th(t) { return Utils.el('th', {}, t); }
function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }

const table = Utils.el('table', { class: 'm-table m-table--clean' });
table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
    th('SKU'), th('Item'), th('Category'), th('Stock'), th('Reorder pt.'), th('Status'), th('Location'), th('Unit value'), th('Total value')
)));
const tbody = Utils.el('tbody');
items.forEach(i => {
    const isLow = i.stock < i.reorder;
    const tr = Utils.el('tr');
    tr.appendChild(Utils.el('td', { class: 'row-title' }, i.sku));
    tr.appendChild(Utils.el('td', {}, i.name));
    tr.appendChild(Utils.el('td', {}, i.cat));
    tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.num(i.stock) + ' ' + i.unit));
    tr.appendChild(Utils.el('td', {}, Utils.num(i.reorder)));
    tr.appendChild(Utils.el('td', {}, badge(isLow ? 'danger' : 'success', isLow ? 'Reorder' : 'OK')));
    tr.appendChild(Utils.el('td', {}, i.location));
    tr.appendChild(Utils.el('td', {}, Utils.money(i.value)));
    tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(i.stock * i.value)));
    tbody.appendChild(tr);
});
table.appendChild(tbody);
body.appendChild(table);
