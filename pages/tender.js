/* ============================================================
   MISESO  —  TENDER MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Tender', crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Tender', active: 'tender' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let tenders = [];

async function init() {
    tenders = await DataStore.list('tenders');
    paint();
}

function paint() {
    page.appendChild(App.pageHeader({
        eyebrow: 'Operations',
        title: 'Tender Management',
        lead: 'Track bid preparation, submissions, deadlines and outcomes.',
        actions: [
            App.btn({ label: 'New tender', icon: 'plus', kind: 'gold', onClick: openNewTender }),
        ]
    }));

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    const total = tenders.reduce((s, t) => s + (t.value || 0), 0);
    k.appendChild(App.kpi({ label: 'Active tenders', value: Utils.num(tenders.length), delta: 2, icon: 'document', dark: true }));
    k.appendChild(App.kpi({ label: 'Pipeline value', value: Utils.money(total), delta: 12, icon: 'cash' }));
    k.appendChild(App.kpi({ label: 'Won this year',  value: '1', delta: 0, icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Avg. win rate',  value: '34%', delta: 4, icon: 'target' }));
    page.appendChild(k);

    const card = App.card({ title: 'Tender pipeline', icon: 'document', flush: true, body: '' });
    const body = Utils.$('.m-card__body', card);
    page.appendChild(card);

    function th(t) { return Utils.el('th', {}, t); }
    function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }

    Utils.clear(body);
    if (!tenders.length) {
        body.appendChild(Utils.el('div', { class: 'm-empty' }, 'No tenders yet.'));
        return;
    }
    const table = Utils.el('table', { class: 'm-table m-table--clean' });
    table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        th('Tender'), th('Client / Project'), th('Issued'), th('Deadline'), th('Value'), th('Status'), th(''))));
    const tbody = Utils.el('tbody');
    tenders.forEach(t => {
        const tr = Utils.el('tr');
        tr.appendChild(Utils.el('td', { class: 'row-title' }, t.id));
        tr.appendChild(Utils.el('td', {}, t.title, Utils.el('div', { class: 'row-sub' }, t.client)));
        tr.appendChild(Utils.el('td', {}, Utils.date(t.issue_date || t.issueDate)));
        tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.date(t.deadline_date || t.deadlineDate)));
        tr.appendChild(Utils.el('td', { class: 'row-title' }, Utils.money(t.value)));
        tr.appendChild(Utils.el('td', {}, badge(t.status === 'Won' ? 'success' : t.status === 'Submitted' ? 'info' : 'gold', t.status)));
        const acts = Utils.el('td', {});
        acts.appendChild(App.btn({ label: 'Open', icon: 'arrow-right', kind: 'ghost', size: 'sm' }));
        tr.appendChild(acts);
        tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);
}

function openNewTender() {
    const body = Utils.el('div', { html: `
        <div class="m-field"><label class="m-field__label">Tender title <span class="req">*</span></label><input class="m-input" id="t-title" placeholder="e.g. UNECA Hall — VIP Lounge" /></div>
        <div class="m-field"><label class="m-field__label">Client</label><input class="m-input" id="t-client" placeholder="Issuing organisation" /></div>
        <div class="m-field--row-3">
            <div class="m-field"><label class="m-field__label">Issued</label><input class="m-input et-gr-datepicker" id="t-issued" /></div>
            <div class="m-field"><label class="m-field__label">Deadline</label><input class="m-input et-gr-datepicker" id="t-deadline" /></div>
            <div class="m-field"><label class="m-field__label">Value (ETB)</label><input class="m-input" id="t-value" type="number" /></div>
        </div>
        <div class="m-field"><label class="m-field__label">Status</label>
            <select class="m-select" id="t-status"><option>In Prep</option><option>Submitted</option><option>Won</option><option>Lost</option></select>
        </div>
    `});
    Utils.openModal({
        title: 'New tender',
        body,
        footer: [
            App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
            App.btn({ label: 'Save tender', icon: 'check', kind: 'gold', onClick: async () => {
                const payload = {
                    id: 'TND-' + (2600 + tenders.length + 1),
                    title: body.querySelector('#t-title').value,
                    client: body.querySelector('#t-client').value,
                    issue_date: Utils.etDate('#t-issued') || Utils.dateOnlyIso(),
                    deadline_date: Utils.etDate('#t-deadline') || Utils.dateOnlyIso(),
                    value: parseInt(body.querySelector('#t-value').value || 0),
                    status: body.querySelector('#t-status').value,
                };
                const res = await DataStore.create('tenders', payload);
                Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : 'Tender created.', res.status === 'offline' ? 'warning' : 'success');
                Utils.closeModal();
                init();
            }})
        ]
    });
    setTimeout(() => {
        EtGrDatePicker.init('#t-issued', { defaultCalendar: 'ET' });
        EtGrDatePicker.init('#t-deadline', { defaultCalendar: 'ET' });
    }, 50);
}

init();
