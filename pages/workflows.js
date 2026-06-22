/* ============================================================
   MISESO  —  WORKFLOWS MODULE
   Visualises the 24 end-to-end workflows from the project PDF.
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Workflows', crumbs: '<span class="sep">›</span>System<span class="sep">›</span>Workflows', active: 'workflows' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

page.appendChild(App.pageHeader({
    eyebrow: 'System',
    title: 'Workflow Automation',
    lead: 'The 24 end-to-end processes that run MISESO — visualized and status-tracked.',
    actions: [
        App.btn({ label: 'New workflow', icon: 'plus', kind: 'gold' }),
    ]
}));

const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
k.appendChild(App.kpi({ label: 'Active workflows', value: '24', delta: 0, icon: 'zap', dark: true }));
k.appendChild(App.kpi({ label: 'Running today',     value: '37', delta: 12, icon: 'arrow-right' }));
k.appendChild(App.kpi({ label: 'Completed (week)',  value: '128', delta: 8, icon: 'check' }));
k.appendChild(App.kpi({ label: 'Bottlenecks',       value: '2', delta: -1, icon: 'warning' }));
page.appendChild(k);

const workflows = [
    { name: 'Employee onboarding & offboarding', steps: ['HR', 'Dept Head', 'IT/Admin', 'Finance', 'HR'], cat: 'HR' },
    { name: 'Daily attendance & timesheet approval', steps: ['Employee', 'PM/OM', 'HR', 'Finance'], cat: 'HR' },
    { name: 'Leave request & approval', steps: ['Employee', 'PM/OM', 'HR', 'System'], cat: 'HR' },
    { name: 'Payroll processing', steps: ['HR', 'Finance', 'CEO', 'Finance Payment'], cat: 'Finance' },
    { name: 'Project creation & approval', steps: ['CEO', 'PM', 'Finance', 'System Admin'], cat: 'Project' },
    { name: 'Site task management', steps: ['PM', 'Site Engineer', 'PM'], cat: 'Site' },
    { name: 'Daily / Weekly site report', steps: ['Site Supervisor', 'PM', 'CEO'], cat: 'Site' },
    { name: 'Site inspection & approval', steps: ['Site Supervisor', 'PM', 'CEO'], cat: 'Site' },
    { name: 'Measurement workflow', steps: ['Site Supervisor', 'Measurement Eng.', 'BOQ', 'PM', 'Finance'], cat: 'BOQ' },
    { name: 'BOQ preparation & approval', steps: ['BOQ Specialist', 'PM', 'Finance', 'CEO'], cat: 'BOQ' },
    { name: 'Variation order (VO) approval', steps: ['Client/Site', 'PM', 'BOQ', 'Finance', 'CEO'], cat: 'BOQ' },
    { name: 'Tender preparation & submission', steps: ['Tender Officer', 'BOQ', 'Finance', 'CEO'], cat: 'Tender' },
    { name: 'Quotation approval', steps: ['Project Team', 'BOQ', 'PM', 'Finance', 'CEO', 'Client'], cat: 'Sales' },
    { name: 'Procurement request & approval', steps: ['Team', 'PM', 'Procurement', 'Finance', 'CEO', 'Supplier'], cat: 'Procurement' },
    { name: 'Purchase order (PO) generation', steps: ['Procurement', 'Finance', 'Supplier', 'Storekeeper'], cat: 'Procurement' },
    { name: 'Material receiving & QA', steps: ['Supplier', 'Storekeeper', 'QA', 'Finance'], cat: 'Procurement' },
    { name: 'Expense approval', steps: ['Employee', 'PM/OM', 'Finance', 'Management', 'Finance Payment'], cat: 'Finance' },
    { name: 'Invoice & billing', steps: ['Finance', 'PM', 'Client', 'Finance Confirmation'], cat: 'Finance' },
    { name: 'Payment collection', steps: ['Client', 'Finance', 'System Update', 'CEO Report'], cat: 'Finance' },
    { name: 'Project milestone tracking', steps: ['PM', 'Site Supervisor', 'CEO', 'System Dashboard'], cat: 'Project' },
    { name: 'Drawing approval', steps: ['Designer', 'PM', 'Client/CEO', 'Site Supervisor'], cat: 'Design' },
    { name: 'Change request (VO flow)', steps: ['Client', 'PM', 'BOQ', 'Finance', 'CEO'], cat: 'Sales' },
    { name: 'Client feedback / complaint', steps: ['Client', 'Reception', 'CEO', 'PM'], cat: 'CRM' },
    { name: 'Project closure & handover', steps: ['PM', 'Finance', 'Client', 'CEO', 'System Archive'], cat: 'Project' },
];

const card = App.card({ title: 'Workflow library', icon: 'zap', body: '' });
const body = Utils.$('.m-card__body', card);
page.appendChild(card);

const grid = Utils.el('div', { class: 'miseso-grid miseso-grid-2' });
workflows.forEach(w => {
    const c = Utils.el('div', { class: 'm-card' });
    const hd = Utils.el('div', { class: 'm-card__head' });
    hd.appendChild(Utils.el('div', {},
        Utils.el('div', { class: 'eyebrow' }, w.cat),
        Utils.el('h4', {}, w.name)
    ));
    c.appendChild(hd);
    const bd = Utils.el('div', { class: 'm-card__body' });
    const tl = Utils.el('div', { class: 'm-timeline' });
    w.steps.forEach((s, i) => {
        tl.appendChild(Utils.el('div', { class: 'm-timeline__item' + (i < 2 ? ' is-done' : '') },
            Utils.el('div', { class: 'm-timeline__title' }, `${i + 1}. ${s}`),
        ));
    });
    bd.appendChild(tl);
    c.appendChild(bd);
    grid.appendChild(c);
});
body.appendChild(grid);
