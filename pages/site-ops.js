/* ============================================================
   MISESO — SITE OPERATIONS MODULE
   ============================================================ */
Auth.require();
App.buildShell({
    title: 'Site Operations',
    crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Site',
    active: 'site_ops'
});

const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let projectsList = [];

async function init() {
    page.innerHTML = '';
    projectsList = await DataStore.list('projects');
    paintShell();
    await renderRecentReports();
}

function paintShell() {
    page.appendChild(App.pageHeader({
        eyebrow: 'Operations',
        title: 'Site Management',
        lead: 'Database-driven progress entries. Track site reports and workforce statistics directly in MySQL.',
        actions: [
            App.btn({ label: 'New Morning Report', icon: 'plus', kind: 'ghost', onClick: () => openReportForm('Morning') }),
            App.btn({ label: 'New Afternoon Report', icon: 'plus', kind: 'gold', onClick: () => openReportForm('Afternoon') })
        ]
    }));

    const metricGrid = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    metricGrid.appendChild(App.kpi({ label: 'Active Sites', value: Utils.num(projectsList.length), icon: 'map' }));
    page.appendChild(metricGrid);

    const splitRow = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: '1fr 1.6fr', gap: '16px' } });
    splitRow.appendChild(App.card({
        eyebrow: 'Templates',
        title: 'Supervisor Actions',
        body: templateLibrary()
    }));

    const liveReportsCard = App.card({ title: 'Recent Site Submissions', icon: 'clipboard', flush: true, body: '' });
    splitRow.appendChild(liveReportsCard);
    page.appendChild(splitRow);
    window.__siteOpsBody = Utils.$('.m-card__body', liveReportsCard);
}

function templateLibrary() {
    const wrapper = Utils.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
    const templates = [
        { label: 'File Daily Morning Report', action: () => openReportForm('Morning') },
        { label: 'File Daily Afternoon Report', action: () => openReportForm('Afternoon') }
    ];
    templates.forEach(t => {
        wrapper.appendChild(Utils.el('button', {
            class: 'm-btn m-btn--ghost m-btn--block',
            style: { textAlign: 'left', display: 'block' },
            onclick: t.action
        }, t.label));
    });
    return wrapper;
}

async function renderRecentReports() {
    const body = window.__siteOpsBody;
    if (!body) return;
    Utils.clear(body);
    const reportsList = await DataStore.list('site_reports');

    if (!reportsList.length) {
        body.appendChild(Utils.el('div', { class: 'm-empty' }, 'No report entries found in database.'));
        return;
    }

    const table = Utils.el('table', { class: 'm-table m-table--clean' });
    table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        Utils.el('th', {}, 'Date'),
        Utils.el('th', {}, 'Project Name'),
        Utils.el('th', {}, 'Report Type'),
        Utils.el('th', {}, 'Supervisor')
    )));

    const tbody = Utils.el('tbody');
    reportsList.forEach(r => {
        const proj = projectsList.find(p => p.id === r.project_id);
        const projectDisplayName = proj ? proj.name : (r.project_id || 'Unknown Project');
        tbody.appendChild(Utils.el('tr', {},
            Utils.el('td', {}, Utils.date(r.date)),
            Utils.el('td', { class: 'row-title' }, projectDisplayName),
            Utils.el('td', {}, r.type),
            Utils.el('td', {}, r.supervisor)
        ));
    });

    table.appendChild(tbody);
    body.appendChild(table);
}

function openReportForm(type) {
    const body = Utils.el('div');
    const projectOptions = projectsList.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    body.innerHTML = `
        <div class="miseso-alert m-alert m-alert--gold" style="margin-bottom: 15px;">
            <span><strong>${type} Report:</strong> Ensure all supervisor fields match physical site logs.</span>
        </div>
        <div class="m-field"><label class="m-field__label">Project Site</label>
            <select class="m-select" id="sr-proj">${projectOptions}</select>
        </div>
        <div class="m-field"><label class="m-field__label">Report Date</label>
            <input class="m-input et-gr-datepicker" id="sr-date" placeholder="Select Date" />
        </div>
        <div class="m-field"><label class="m-field__label">Site Supervisor</label>
            <input class="m-input" id="sr-super" value="${Auth.currentUser().name}" />
        </div>
    `;

    Utils.openModal({
        title: `Submit ${type} Report`,
        body,
        footer: [
            App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
            App.btn({ label: 'Submit', kind: 'gold', onClick: async () => {
                const payload = {
                    id: 'SR-' + Date.now(),
                    project_id: body.querySelector('#sr-proj').value,
                    date: Utils.etDate('#sr-date') || Utils.dateOnlyIso(),
                    type,
                    supervisor: body.querySelector('#sr-super').value
                };
                const res = await DataStore.create('site_reports', payload);
                Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : 'Site report saved.', res.status === 'offline' ? 'warning' : 'success');
                Utils.closeModal();
                await renderRecentReports();
            }})
        ]
    });

    setTimeout(() => {
        if (typeof EtGrDatePicker !== 'undefined') {
            EtGrDatePicker.init('#sr-date', { defaultCalendar: 'ET', timePicker: false });
        }
    }, 50);
}

init();
