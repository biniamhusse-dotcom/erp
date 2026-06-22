/* ============================================================
   MISESO  —  DOCUMENTS MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Documents', crumbs: '<span class="sep">›</span>System<span class="sep">›</span>Documents', active: 'documents' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

async function init() {
    const docs = await DataStore.list('documents');
    paint(docs);
}

function paint(docs) {
    page.appendChild(App.pageHeader({
        eyebrow: 'System',
        title: 'Document Management',
        lead: 'Designs, BOQs, contracts, site photos — searchable and versioned.',
        actions: [
            App.btn({ label: 'Upload', icon: 'upload', kind: 'gold' }),
        ]
    }));

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Total documents', value: Utils.num(docs.length), delta: 4, icon: 'folder', dark: true }));
    k.appendChild(App.kpi({ label: 'Storage used',     value: '208 MB', delta: 6, icon: 'package' }));
    k.appendChild(App.kpi({ label: 'Shared this week', value: '24', delta: 12, icon: 'mail' }));
    k.appendChild(App.kpi({ label: 'Awaiting approval', value: '3', delta: 0, icon: 'inbox' }));
    page.appendChild(k);

    const card = App.card({ title: 'All documents', icon: 'folder', flush: true, body: '' });
    const body = Utils.$('.m-card__body', card);
    page.appendChild(card);

    function th(t) { return Utils.el('th', {}, t); }
    function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }

    Utils.clear(body);
    if (!docs.length) {
        body.appendChild(Utils.el('div', { class: 'm-empty' }, 'No documents yet.'));
        return;
    }

    const t = Utils.el('table', { class: 'm-table m-table--clean' });
    t.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        th('Document'), th('Project'), th('Category'), th('Size'), th('Uploaded by'), th('Date'), th(''))));
    const tb = Utils.el('tbody');
    docs.forEach(d => {
        const tr = Utils.el('tr');
        const nameTd = Utils.el('td', { class: 'row-title' });
        nameTd.insertAdjacentHTML('afterbegin', `<span style="display:inline-block;vertical-align:middle;color:var(--c-gold-2);margin-right:8px;">${Icons.get('file-text', 16)}</span>`);
        nameTd.appendChild(document.createTextNode(d.name));
        tr.appendChild(nameTd);
        tr.appendChild(Utils.el('td', {}, d.project_id || d.project || ''));
        tr.appendChild(Utils.el('td', {}, badge('gold', d.category)));
        tr.appendChild(Utils.el('td', { class: 'miseso-mono' }, d.size));
        tr.appendChild(Utils.el('td', {}, d.uploaded_by || d.uploadedBy));
        tr.appendChild(Utils.el('td', {}, Utils.date(d.date)));
        tr.appendChild(Utils.el('td', {},
            App.btn({ label: 'Download', icon: 'download', kind: 'ghost', size: 'sm' })));
        tb.appendChild(tr);
    });
    t.appendChild(tb); body.appendChild(t);
}

init();
