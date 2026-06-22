/* ============================================================
   MISESO  —  MEASUREMENT & BOQ MODULE
   ============================================================ */
Auth.require();
App.buildShell({
    title: 'Measurement & BOQ',
    crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>BOQ',
    active: 'boq_module',
});

const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let boq = [];
let projects = [];

async function init() {
    const data = await DataStore.loadAll(['boq', 'projects']);
    boq = data.boq || [];
    projects = data.projects || [];
    paint();
}

function paint() {
    Utils.clear(page);
    page.appendChild(App.pageHeader({
        eyebrow: 'Operations',
        title: 'Measurement & BOQ',
        lead: 'Prepare quantity takeoffs, manage measurement entries, and route approvals.',
        actions: [
            App.btn({ label: 'Import XLSX', icon: 'upload', kind: 'ghost', onClick: openImport }),
            App.btn({ label: 'Export XLSX', icon: 'download', kind: 'ghost', onClick: exportXlsx }),
            App.btn({ label: 'New BOQ item', icon: 'plus',  kind: 'gold', onClick: openNewBOQ }),
        ]
    }));

    const totalVal = boq.reduce((s, b) => s + (b.total || 0), 0);
    const pending  = boq.filter(b => b.status === 'Pending').length;
    const approved = boq.filter(b => b.status === 'Approved').length;

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Total BOQ value', value: Utils.money(totalVal), delta: 6, icon: 'ruler', dark: true }));
    k.appendChild(App.kpi({ label: 'Items',           value: Utils.num(boq.length), delta: 3, icon: 'list' }));
    k.appendChild(App.kpi({ label: 'Pending approval', value: Utils.num(pending), delta: 0, icon: 'inbox' }));
    k.appendChild(App.kpi({ label: 'Approved',        value: Utils.num(approved), delta: 8, icon: 'check' }));
    page.appendChild(k);

    const row = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: '1.5fr 1fr', gap: '16px' } });
    row.appendChild(App.card({
        eyebrow: 'BOQ',
        icon: 'ruler',
        title: 'Bill of Quantities',
        flush: true,
        body: boqTable(),
    }));
    row.appendChild(App.card({
        eyebrow: 'Measurement',
        icon: 'pin',
        title: 'Latest site measurements',
        body: measurementPanel(),
    }));
    page.appendChild(row);
    if (window.innerWidth < 1100) row.style.gridTemplateColumns = '1fr';

    function th(t) { return Utils.el('th', {}, t); }
    function badge(kind, text) { return Utils.el('span', { class: `m-badge m-badge--${kind} m-badge--dot` }, text); }

    function boqTable() {
        const wrap = Utils.el('div');
        const filt = Utils.el('div', { class: 'miseso-row m-mb-3', style: { flexWrap: 'wrap' } });
        const search = Utils.el('input', { class: 'm-input', placeholder: 'Search BOQ...', style: { maxWidth: '260px' }, oninput: e => { window.__boqSearch = e.target.value.toLowerCase(); paint(); } });
        const projectSel = Utils.el('select', { class: 'm-select', style: { maxWidth: '220px' }, onchange: e => { window.__boqProj = e.target.value; paint(); } },
            opt('', 'All projects'),
            ...projects.map(p => opt(p.id, p.id + ' — ' + p.name))
        );
        filt.appendChild(search); filt.appendChild(projectSel);
        wrap.appendChild(filt);
        // Horizontally scrollable container so wide tables never squish columns.
        const scroll = Utils.el('div', { class: 'm-table-scroll' });
        const table = Utils.el('table', { class: 'm-table m-table--clean m-table--wrap m-table--responsive' });
        // Use min-width + fixed table-layout. The browser will compute each col
        // proportionally and the scroll wrapper handles overflow on small screens.
        table.appendChild(Utils.el('colgroup', {},
            Utils.el('col', { style: { width: '9%'   } }),  // Code
            Utils.el('col', { style: { width: '22%'  } }),  // Description
            Utils.el('col', { style: { width: '16%'  } }),  // Project
            Utils.el('col', { style: { width: '7%'   } }),  // Qty
            Utils.el('col', { style: { width: '10%'  } }),  // Rate
            Utils.el('col', { style: { width: '10%'  } }),  // Total
            Utils.el('col', { style: { width: '9%'   } }),  // Status
            Utils.el('col', { style: { width: '17%'  } }),  // Actions
        ));
        const thead = Utils.el('thead', {},
            Utils.el('tr', {},
                th('Code'), th('Description'), th('Project'), th('Qty'), th('Rate'),
                th('Total'), th('Status'), th('Actions')
            )
        );
        table.appendChild(thead);
        const tbody = Utils.el('tbody');
        table.appendChild(tbody);
        scroll.appendChild(table);
        wrap.appendChild(scroll);
        wrap._tbody = tbody; wrap._table = table;
        window.__boqSearch = ''; window.__boqProj = '';
        function paint() {
            Utils.clear(tbody);
            let list = [...boq];
            if (window.__boqSearch) list = list.filter(b => (b.description || '').toLowerCase().includes(window.__boqSearch) || (b.code || '').toLowerCase().includes(window.__boqSearch));
            if (window.__boqProj) list = list.filter(b => b.project_id === window.__boqProj);
            if (!list.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 8 }, Utils.el('div', { class: 'm-empty' }, 'No BOQ items.')))); return; }
            list.forEach(b => {
                const tr = Utils.el('tr');
                tr.appendChild(Utils.el('td', { class: 'row-title',  'data-label': 'Code'        }, b.code || ''));
                tr.appendChild(Utils.el('td', {                    'data-label': 'Description' }, b.description || ''));
                tr.appendChild(Utils.el('td', {                    'data-label': 'Project'     }, projectName(b.project_id)));
                tr.appendChild(Utils.el('td', {                    'data-label': 'Qty'         }, (b.qty != null ? Utils.num(b.qty) : '0') + ' ' + (b.unit || '')));
                tr.appendChild(Utils.el('td', {                    'data-label': 'Rate'        }, Utils.money(b.rate)));
                tr.appendChild(Utils.el('td', { class: 'row-title', 'data-label': 'Total'       }, Utils.money(b.total)));
                tr.appendChild(Utils.el('td', {                    'data-label': 'Status'      }, badge(b.status === 'Approved' ? 'success' : (b.status === 'Rejected' ? 'danger' : 'warning'), b.status)));
                const acts = Utils.el('td', { 'data-label': 'Actions' });
                const aw = Utils.el('div', { class: 'm-table__actions' });
                if (b.status === 'Pending') {
                    aw.appendChild(Utils.el('button', {
                        class: 'm-btn m-btn--gold m-btn--sm',
                        title: 'Approve ' + (b.code || b.id),
                        onclick: () => approve(b.id),
                        html: Icons.get('check', 12) + '<span>Approve</span>'
                    }));
                }
                aw.appendChild(Utils.el('button', {
                    class: 'm-btn m-btn--ghost m-btn--sm',
                    title: 'Edit ' + (b.code || b.id),
                    onclick: () => openEditBOQ(b),
                    html: Icons.get('edit', 12) + '<span>Edit</span>'
                }));
                aw.appendChild(Utils.el('button', {
                    class: 'm-btn m-btn--ghost m-btn--sm m-btn--danger-text',
                    title: 'Delete ' + (b.code || b.id),
                    onclick: () => removeBoq(b),
                    html: Icons.get('trash', 12) + '<span>Delete</span>'
                }));
                acts.appendChild(aw);
                tr.appendChild(acts);
                tbody.appendChild(tr);
            });
        }
        paint();
        return wrap;
    }
    function opt(v, t) { return Utils.el('option', { value: v }, t); }
    async function approve(id) {
        const res = await DataStore.update('boq', id, { status: 'Approved' });
        if (res.status === 'success') {
            const b = boq.find(x => x.id === id);
            if (b) b.status = 'Approved';
            Utils.toast(`BOQ ${b.code} approved.`, 'success');
            paint();
        } else {
            Utils.toast('Approve failed: ' + (res.message || 'unknown error'), 'error');
        }
    }

    function measurementPanel() {
        const wrap = Utils.el('div');
        const list = [
            { p: 'PRJ-001', loc: 'Presidential Suite — bedroom',   room: 'Master',  area: 84.2, when: 'Today 09:30',  by: 'Tsion Haile' },
            { p: 'PRJ-001', loc: 'Presidential Suite — bathroom',  room: 'Master',  area: 32.5, when: 'Today 09:50',  by: 'Tsion Haile' },
            { p: 'PRJ-002', loc: 'Hillside Villa — living room',    room: 'Living',  area: 56.0, when: 'Yesterday',    by: 'Abel Girma'  },
            { p: 'PRJ-005', loc: 'Heritage Hotel — lobby ceiling',  room: 'Lobby',   area: 220.0,when: '2 days ago',   by: 'Abel Girma'  },
        ];
        list.forEach(m => {
            wrap.appendChild(Utils.el('div', { class: 'm-list__item' },
                Utils.el('div', { class: 'miseso-avatar', style: { background: 'var(--c-gold-soft)', color: 'var(--c-gold-3)', width: '34px', height: '34px', fontSize: '12px', borderRadius: '50%', display: 'grid', placeItems: 'center' }, html: Icons.get('ruler', 14) }),
                Utils.el('div', { style: { flex: '1' } },
                    Utils.el('div', { class: 'm-list__title' }, m.loc),
                    Utils.el('div', { class: 'm-list__sub' }, `${m.p} · ${m.room} · ${m.area} m² · ${m.when}`)
                ),
                Utils.el('div', { class: 'm-badge m-badge--gold' }, m.by)
            ));
        });
        return wrap;
    }

    function projectName(id) {
        const p = projects.find(x => x.id === id);
        return p ? p.name : (id || '—');
    }

    /* =====================  FORM (shared by New + Edit)  ===================== */
    function boqForm(initial = {}) {
        const body = Utils.el('div', { html: `
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Project <span class="req">*</span></label>
                    <select class="m-select" id="bq-proj">${projects.map(p => `<option value="${p.id}"${p.id === initial.project_id ? ' selected' : ''}>${p.id} — ${p.name}</option>`).join('')}</select>
                </div>
                <div class="m-field"><label class="m-field__label">Code</label><input class="m-input" id="bq-code" placeholder="e.g. A-104" value="${initial.code || ''}" /></div>
            </div>
            <div class="m-field"><label class="m-field__label">Description <span class="req">*</span></label><input class="m-input" id="bq-desc" placeholder="e.g. Italian marble — 2nd lot" value="${initial.description || ''}" /></div>
            <div class="m-field--row-3">
                <div class="m-field"><label class="m-field__label">Quantity</label><input class="m-input" id="bq-qty" type="number" step="0.01" value="${initial.qty ?? 0}" /></div>
                <div class="m-field"><label class="m-field__label">Unit</label>
                    <select class="m-select" id="bq-unit">
                        ${['m²','lm','pcs','kg','m³','set'].map(u => `<option${u === initial.unit ? ' selected' : ''}>${u}</option>`).join('')}
                    </select>
                </div>
                <div class="m-field"><label class="m-field__label">Rate (ETB)</label><input class="m-input" id="bq-rate" type="number" step="0.01" value="${initial.rate ?? 0}" /></div>
            </div>
            <div class="m-field--row-2">
                <div class="m-field"><label class="m-field__label">Status</label>
                    <select class="m-select" id="bq-status">
                        ${['Pending','Approved','Rejected','On Hold'].map(s => `<option${s === (initial.status || 'Pending') ? ' selected' : ''}>${s}</option>`).join('')}
                    </select>
                </div>
                <div class="m-field"><label class="m-field__label">Total (ETB)</label>
                    <input class="m-input" id="bq-total" type="text" value="${Utils.money((Number(initial.qty)||0) * (Number(initial.rate)||0))}" readonly style="background:var(--c-surface-2)" />
                </div>
            </div>
        `});
        // Live total preview
        const qtyEl = body.querySelector('#bq-qty');
        const rateEl = body.querySelector('#bq-rate');
        const totalEl = body.querySelector('#bq-total');
        const recalc = () => { totalEl.value = Utils.money((Number(qtyEl.value)||0) * (Number(rateEl.value)||0)); };
        qtyEl.addEventListener('input', recalc);
        rateEl.addEventListener('input', recalc);
        return body;
    }
    function readBoqForm(body, baseId) {
        const desc = body.querySelector('#bq-desc').value.trim();
        if (!desc) { Utils.toast('Description is required.', 'warning'); return null; }
        return {
            id: baseId,
            project_id: body.querySelector('#bq-proj').value,
            code: body.querySelector('#bq-code').value.trim() || ('X-' + (100 + boq.length)),
            description: desc,
            unit: body.querySelector('#bq-unit').value,
            qty:        parseFloat(body.querySelector('#bq-qty').value  || 0),
            rate:       parseFloat(body.querySelector('#bq-rate').value || 0),
            status:     body.querySelector('#bq-status').value,
            // `total` is a MySQL generated column (AS qty*rate STORED) — never sent.
        };
    }

    function openNewBOQ() {
        const body = boqForm();
        Utils.openModal({
            title: 'New BOQ item',
            body,
            footer: [
                App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Save (Pending)', icon: 'check', kind: 'gold', onClick: async () => {
                    const payload = readBoqForm(body, 'BOQ-' + Date.now());
                    if (!payload) return;
                    payload.status = 'Pending';
                    const res = await DataStore.create('boq', payload);
                    if (res.status === 'success') {
                        Utils.toast('BOQ item added (pending approval).', 'success');
                        Utils.closeModal();
                        init();
                    } else {
                        Utils.toast('Save failed: ' + (res.message || 'unknown error'), 'error', 6000);
                    }
                }})
            ]
        });
    }

    function openEditBOQ(b) {
        const body = boqForm(b);
        Utils.openModal({
            title: 'Edit BOQ item — ' + (b.code || b.id),
            body,
            footer: [
                App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Save changes', icon: 'check', kind: 'gold', onClick: async () => {
                    const payload = readBoqForm(body, b.id);
                    if (!payload) return;
                    const res = await DataStore.update('boq', b.id, payload);
                    if (res.status === 'success') {
                        Utils.toast('BOQ item updated.', 'success');
                        Utils.closeModal();
                        init();
                    } else {
                        Utils.toast('Update failed: ' + (res.message || 'unknown error'), 'error', 6000);
                    }
                }})
            ]
        });
    }

    async function removeBoq(b) {
        const ok = await Utils.confirm({ title: 'Delete BOQ item?', body: `${b.code || b.id} — ${b.description} will be permanently removed.`, kind: 'danger', confirmLabel: 'Delete' });
        if (!ok) return;
        const res = await DataStore.remove('boq', b.id);
        if (res.status === 'success') {
            Utils.toast('BOQ item deleted.', 'success');
            init();
        } else {
            Utils.toast('Delete failed: ' + (res.message || 'unknown error'), 'error', 6000);
        }
    }

    /* =====================  EXPORT  ===================== */
    async function exportXlsx() {
        if (!boq.length) { Utils.toast('Nothing to export.', 'warning'); return; }
        const projName = id => (projects.find(p => p.id === id) || {}).name || id || '';
        const header = ['Code', 'Description', 'Project', 'Qty', 'Unit', 'Rate (ETB)', 'Total (ETB)', 'Status'];
        const rows = [
            header,
            ...boq.map(b => [
                b.code || '',
                b.description || '',
                projName(b.project_id),
                Number(b.qty  || 0),
                b.unit || '',
                Number(b.rate || 0),
                Number(b.total || 0),
                b.status || '',
            ]),
        ];
        try {
            await Utils.exportXlsx(`boq_${Utils.dateOnlyIso()}.xlsx`,
                { 'Bill of Quantities': rows },
                {
                    title:    'Bill of Quantities',
                    subtitle: `MISESO Luxury ERP  —  Exported ${Utils.date(new Date())}  —  ${boq.length} item(s)`,
                    author:   ((window.auth && window.auth.currentUser) ? window.auth.currentUser().name : 'MISESO User'),
                    company:  'MISESO',
                    zebra:    true,
                    freezeHeader: true,
                    columns: {
                        'Code':         { align: 'left' },
                        'Description':  { align: 'left' },
                        'Project':      { align: 'left' },
                        'Qty':          { type: 'number',   decimals: 2 },
                        'Unit':         { align: 'center' },
                        'Rate (ETB)':   { type: 'currency', currency: 'ETB' },
                        'Total (ETB)':  { type: 'currency', currency: 'ETB', sum: true },
                        'Status':       { align: 'center' },
                    },
                }
            );
            Utils.toast(`Exported ${boq.length} item(s).`, 'success');
        } catch (e) {
            Utils.toast('Export failed: ' + e.message, 'error', 6000);
        }
    }

    /* =====================  IMPORT  ===================== */
    function openImport() {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.xlsx,.xls,.csv';
        inp.onchange = async e => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            try {
                if (typeof XLSX === 'undefined') {
                    await new Promise((res, rej) => {
                        const s = document.createElement('script');
                        s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
                        s.onload = res; s.onerror = () => rej(new Error('SheetJS CDN load failed.'));
                        document.head.appendChild(s);
                    });
                }
                const buf = await file.arrayBuffer();
                const wb = XLSX.read(buf, { type: 'array' });
                const sheet = wb.Sheets[wb.SheetNames[0]];
                const json = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
                if (!json.length) { Utils.toast('File is empty.', 'warning'); return; }
                const header = json[0].map(h => String(h).toLowerCase().trim());
                const col = name => header.indexOf(name);
                const idx = {
                    code:        col('code'),
                    description: col('description'),
                    project_id:  col('project') >= 0 ? col('project') : col('project_id'),
                    qty:         col('qty') >= 0 ? col('qty') : col('quantity'),
                    unit:        col('unit'),
                    rate:        col('rate'),
                    status:      col('status'),
                };
                let added = 0, skipped = 0;
                for (let r = 1; r < json.length; r++) {
                    const row = json[r];
                    if (!row || row.every(c => c === '' || c == null)) continue;
                    const desc = idx.description >= 0 ? String(row[idx.description] || '').trim() : '';
                    if (!desc) { skipped++; continue; }
                    const qty  = idx.qty  >= 0 ? Number(row[idx.qty]  || 0) : 0;
                    const rate = idx.rate >= 0 ? Number(row[idx.rate] || 0) : 0;
                    const payload = {
                        id: 'BOQ-' + Date.now() + '-' + r,
                        project_id: idx.project_id >= 0 ? String(row[idx.project_id] || '').trim() : '',
                        code: idx.code >= 0 ? String(row[idx.code] || '').trim() : 'X-' + (100 + boq.length + r),
                        description: desc,
                        unit: idx.unit >= 0 ? String(row[idx.unit] || 'pcs') : 'pcs',
                        qty, rate,
                        status: idx.status >= 0 ? String(row[idx.status] || 'Pending') : 'Pending',
                    };
                    const res = await DataStore.create('boq', payload);
                    if (res.status === 'offline' || res.status === 'error') { skipped++; continue; }
                    added++;
                }
                Utils.toast(`Imported ${added} item(s)` + (skipped ? `, skipped ${skipped}` : '') + '.', added ? 'success' : 'warning');
                init();
            } catch (err) {
                Utils.toast('Import failed: ' + err.message, 'error');
            }
        };
        inp.click();
    }
}

init();
