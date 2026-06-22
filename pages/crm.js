/* ============================================================
   MISESO  —  CRM / CLIENTS MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'CRM / Clients', crumbs: '<span class="sep">›</span>Customer<span class="sep">›</span>CRM', active: 'crm' });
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
        title: 'CRM & Client Management',
        lead: 'Leads, opportunities, customer inquiries and satisfaction tracking.',
        actions: [
            App.btn({ label: 'New lead', icon: 'plus', kind: 'gold', onClick: () => openNewLead(leads) }),
        ]
    }));

    const totalVal = leads.reduce((s, l) => s + (l.value || 0), 0);
    const won = leads.filter(l => l.stage === 'Won').reduce((s, l) => s + (l.value || 0), 0);
    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Active leads',    value: Utils.num(leads.length), delta: 8, icon: 'target', dark: true }));
    k.appendChild(App.kpi({ label: 'Pipeline value',  value: Utils.money(totalVal),   delta: 18, icon: 'cash' }));
    k.appendChild(App.kpi({ label: 'Won value',       value: Utils.money(won),        delta: 12, icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Win rate',        value: '28%', delta: 4, icon: 'trending-up' }));
    page.appendChild(k);

    // Pipeline kanban
    page.appendChild(Utils.el('h3', { class: 'miseso-h3' }, 'Sales pipeline'));
    const kanban = Utils.el('div', { class: 'm-kanban m-mb-4' });
    const stages = ['New', 'Site Visit', 'Quotation', 'Negotiation', 'Won'];
    stages.forEach(stage => {
        const col = Utils.el('div', { class: 'm-kanban__col' });
        col.appendChild(Utils.el('h4', {}, stage + ' ', Utils.el('span', { class: 'm-tab__count' }, String(leads.filter(l => l.stage === stage).length))));
        leads.filter(l => l.stage === stage).forEach(l => {
            col.appendChild(Utils.el('div', { class: 'm-kanban__card' },
                Utils.el('div', { class: 'ttl' }, l.name),
                Utils.el('div', { class: 'sub' }, (l.contact || '') + ' · ' + Utils.money(l.value || 0)),
                Utils.el('div', { class: 'ft' },
                    Utils.el('div', { class: 'm-badge m-badge--info' }, l.source || '—'),
                    Utils.el('div', { style: { fontSize: '11px', color: 'var(--c-text-3)' } }, Utils.date(l.date))
                )
            ));
        });
        kanban.appendChild(col);
    });
    page.appendChild(kanban);

    // Inquiry list
    page.appendChild(Utils.el('h3', { class: 'miseso-h3' }, 'Customer inquiries'));
    const inquiries = [
        { client: 'Aster Resorts',    msg: 'When will the lobby photoshoot happen?',          time: '2 hr ago',  status: 'Open' },
        { client: 'Heritage Hotel',   msg: 'Can we add two more pendant lights to the order?', time: '5 hr ago',  status: 'Answered' },
        { client: 'Mr. Solomon T.',   msg: 'Quotation expiry date for the villa?',            time: 'Yesterday', status: 'Open' },
        { client: 'Marriott Exec.',   msg: 'Lounge layout — preferred timeline?',              time: '2d ago',    status: 'Open' },
    ];
    const inqCard = App.card({ title: '', body: '', flush: true });
    const inqBody = Utils.$('.m-card__body', inqCard);
    const t = Utils.el('table', { class: 'm-table m-table--clean m-table--compact' });
    t.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        Utils.el('th', {}, 'Client'), Utils.el('th', {}, 'Message'), Utils.el('th', {}, 'Time'), Utils.el('th', {}, 'Status')
    )));
    const tb = Utils.el('tbody');
    inquiries.forEach(i => {
        const tr = Utils.el('tr');
        tr.appendChild(Utils.el('td', { class: 'row-title' }, i.client));
        tr.appendChild(Utils.el('td', {}, i.msg));
        tr.appendChild(Utils.el('td', { class: 'miseso-muted' }, i.time));
        tr.appendChild(Utils.el('td', {}, Utils.el('span', { class: `m-badge m-badge--${i.status === 'Open' ? 'warning' : 'success'} m-badge--dot` }, i.status)));
        tb.appendChild(tr);
    });
    t.appendChild(tb);
    inqBody.appendChild(t);
    page.appendChild(inqCard);
}

function openNewLead(leads) {
    const body = Utils.el('div', { html: `
        <div class="m-field"><label class="m-field__label">Project / Lead name <span class="req">*</span></label><input class="m-input" id="ld-name" /></div>
        <div class="m-field--row">
            <div class="m-field"><label class="m-field__label">Contact person</label><input class="m-input" id="ld-contact" /></div>
            <div class="m-field"><label class="m-field__label">Phone</label><input class="m-input" id="ld-phone" placeholder="+251 ..." /></div>
        </div>
        <div class="m-field--row-3">
            <div class="m-field"><label class="m-field__label">Source</label>
                <select class="m-select" id="ld-src"><option>Referral</option><option>Website</option><option>Walk-in</option><option>LinkedIn</option><option>Email campaign</option></select>
            </div>
            <div class="m-field"><label class="m-field__label">Stage</label>
                <select class="m-select" id="ld-stage"><option>New</option><option>Site Visit</option><option>Quotation</option><option>Negotiation</option><option>Won</option></select>
            </div>
            <div class="m-field"><label class="m-field__label">Value (ETB)</label><input class="m-input" id="ld-value" type="number" /></div>
        </div>
        <div class="m-field"><label class="m-field__label">First contact date</label><input class="m-input et-gr-datepicker" id="ld-date" /></div>
    `});
    Utils.openModal({
        title: 'New lead',
        body,
        footer: [
            App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
            App.btn({ label: 'Add to pipeline', icon: 'check', kind: 'gold', onClick: async () => {
                const payload = {
                    id: 'LEAD-' + Date.now(),
                    name: body.querySelector('#ld-name').value,
                    contact: body.querySelector('#ld-contact').value,
                    phone: body.querySelector('#ld-phone').value,
                    email: '',
                    source: body.querySelector('#ld-src').value,
                    stage: body.querySelector('#ld-stage').value,
                    value: parseInt(body.querySelector('#ld-value').value || 0),
                    owner: 'Bethlehem Tesh.',
                    date: Utils.etDate('#ld-date') || Utils.dateOnlyIso(),
                };
                const res = await DataStore.create('leads', payload);
                Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : 'Lead added to pipeline.', res.status === 'offline' ? 'warning' : 'success');
                Utils.closeModal();
                init();
            }})
        ]
    });
    setTimeout(() => EtGrDatePicker.init('#ld-date', { defaultCalendar: 'ET' }), 50);
}

init();
