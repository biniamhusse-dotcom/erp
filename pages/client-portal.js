/* ============================================================
   MISESO  —  CLIENT PORTAL
   Public-facing view for the client role. Shows their
   projects, documents, invoices and approvals.
   ============================================================ */
Auth.require();
App.buildShell({
    title: 'Client Portal',
    crumbs: '<span class="sep">›</span>Client',
    active: 'client_portal'
});

const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

async function init() {
    const [projects, documents, invoices] = await DataStore.loadAll(['projects', 'documents', 'invoices']);

    page.appendChild(App.pageHeader({
        eyebrow: 'Client',
        title: 'Welcome to your Project Portal',
        lead: 'Track your project progress, view documents, approve milestones, and download invoices.',
    }));

    const myProjects = projects.slice(0, 1);
    const myInvoices = invoices.slice(0, 3);
    const myDocs     = documents.slice(0, 5);

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-3 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Active projects', value: Utils.num(myProjects.length), delta: 0, icon: 'briefcase', dark: true }));
    k.appendChild(App.kpi({ label: 'Open approvals',  value: '2',                         delta: 0, icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Pending invoices', value: Utils.num(myInvoices.filter(i => i.status !== 'Paid').length), delta: 0, icon: 'cash' }));
    page.appendChild(k);

    // Project card
    if (myProjects.length) {
        const p = myProjects[0];
        const card = App.card({ eyebrow: 'Project', icon: 'briefcase', title: p.name, flush: true, body: '' });
        const body = Utils.$('.m-card__body', card);
        body.innerHTML = `
            <div style="padding: 8px 0 16px;">
                <div class="miseso-row" style="justify-content:space-between; margin-bottom: 12px;">
                    <div><div class="m-badge m-badge--gold">${p.id || ''}</div></div>
                    <div class="m-badge m-badge--info">${p.status || 'In Progress'}</div>
                </div>
                <div class="m-progress"><div class="m-progress__bar" style="width: ${p.progress || 0}%"></div></div>
                <div class="miseso-row" style="justify-content:space-between; margin-top: 8px; font-size: 12px; color: var(--c-text-3);">
                    <span>${p.progress || 0}% complete</span><span>Target: ${Utils.date(p.deadline_date || p.deadlineDate)}</span>
                </div>
            </div>
        `;
        page.appendChild(card);
    }

    // Two columns: Documents + Invoices
    const row = Utils.el('div', { class: 'miseso-grid', style: { gridTemplateColumns: '1.4fr 1fr', gap: '16px', marginTop: '16px' } });

    // Documents
    const docCard = App.card({ title: 'Recent documents', icon: 'folder', flush: true, body: '' });
    const docBody = Utils.$('.m-card__body', docCard);
    if (!myDocs.length) {
        docBody.appendChild(Utils.el('div', { class: 'm-empty' }, 'No documents shared yet.'));
    } else {
        const list = Utils.el('div');
        myDocs.forEach(d => {
            list.appendChild(Utils.el('div', { class: 'm-list__item' },
                Utils.el('div', { class: 'miseso-avatar', style: { background: 'var(--c-gold-soft)', color: 'var(--c-gold-3)', width: '34px', height: '34px', borderRadius: '50%', display: 'grid', placeItems: 'center' }, html: Icons.get('file-text', 14) }),
                Utils.el('div', { style: { flex: '1' } },
                    Utils.el('div', { class: 'm-list__title' }, d.name),
                    Utils.el('div', { class: 'm-list__sub' }, `${d.category} · ${Utils.date(d.date)}`)
                ),
                App.btn({ label: 'Download', icon: 'download', kind: 'ghost', size: 'sm' })
            ));
        });
        docBody.appendChild(list);
    }
    row.appendChild(docCard);

    // Invoices
    const invCard = App.card({ title: 'Invoices', icon: 'cash', flush: true, body: '' });
    const invBody = Utils.$('.m-card__body', invCard);
    if (!myInvoices.length) {
        invBody.appendChild(Utils.el('div', { class: 'm-empty' }, 'No invoices issued.'));
    } else {
        const t = Utils.el('table', { class: 'm-table m-table--clean m-table--compact' });
        t.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            Utils.el('th', {}, 'Invoice'),
            Utils.el('th', {}, 'Amount'),
            Utils.el('th', {}, 'Status')
        )));
        const tb = Utils.el('tbody');
        myInvoices.forEach(i => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, i.id || ''));
            tr.appendChild(Utils.el('td', {}, Utils.money(i.amount)));
            const status = i.status || 'Sent';
            tr.appendChild(Utils.el('td', {},
                Utils.el('span', { class: `m-badge m-badge--${status === 'Paid' ? 'success' : status === 'Overdue' ? 'danger' : 'gold'} m-badge--dot` }, status)
            ));
            tb.appendChild(tr);
        });
        t.appendChild(tb); invBody.appendChild(t);
    }
    row.appendChild(invCard);

    page.appendChild(row);
    if (window.innerWidth < 1100) row.style.gridTemplateColumns = '1fr';
}

init();
