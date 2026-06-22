/* ============================================================
   MISESO  —  USER MANAGEMENT
   ============================================================ */
Auth.require();
App.buildShell({ title: 'User Management', crumbs: '<span class="sep">›</span>System<span class="sep">›</span>Users', active: 'users' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

async function init() {
    const users = await DataStore.list('users');
    paint(users);
}

function paint(users) {
    page.appendChild(App.pageHeader({
        eyebrow: 'System',
        title: 'User Management',
        lead: 'Manage who can sign in, what they can do, and which role they hold.',
        actions: [
            App.btn({ label: 'Audit log',  icon: 'shield', kind: 'ghost' }),
            App.btn({ label: 'Invite user', icon: 'plus',   kind: 'gold' }),
        ]
    }));

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Total users', value: Utils.num(users.length), delta: 0, icon: 'users', dark: true }));
    k.appendChild(App.kpi({ label: 'Active',      value: Utils.num(users.filter(u => !u.disabled).length), delta: 0, icon: 'check' }));
    k.appendChild(App.kpi({ label: 'Disabled',    value: Utils.num(users.filter(u => u.disabled).length), delta: 0, icon: 'lock' }));
    k.appendChild(App.kpi({ label: 'Roles',       value: Utils.num(Object.keys(Permissions.ROLES).length), delta: 0, icon: 'shield' }));
    page.appendChild(k);

    const card = App.card({ title: 'All users', icon: 'users', flush: true, body: '' });
    const body = Utils.$('.m-card__body', card);
    page.appendChild(card);

    function th(t) { return Utils.el('th', {}, t); }
    function badge(k, t) { return Utils.el('span', { class: `m-badge m-badge--${k} m-badge--dot` }, t); }

    Utils.clear(body);
    if (!users.length) {
        body.appendChild(Utils.el('div', { class: 'm-empty' }, 'No users yet.'));
        return;
    }

    const t = Utils.el('table', { class: 'm-table m-table--clean' });
    t.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        th('User'), th('Role'), th('Email'), th('Status'), th(''))));
    const tb = Utils.el('tbody');
    users.forEach(u => {
        const r = Permissions.ROLES[u.role];
        const tr = Utils.el('tr');
        const av = Utils.el('div', { class: 'miseso-avatar', style: { background: Utils.avatarColor(u.name), width: '32px', height: '32px', display: 'inline-grid', placeItems: 'center', borderRadius: '50%', color: '#000', fontWeight: 700, fontSize: '12px', marginRight: '10px' } }, Utils.avatarInitials(u.name));
        const cell = Utils.el('td', {});
        cell.appendChild(av);
        cell.appendChild(document.createTextNode(u.name));
        tr.appendChild(cell);
        tr.appendChild(Utils.el('td', {},
            Utils.el('span', { class: 'm-badge m-badge--gold' }, r ? r.short : u.role),
            Utils.el('div', { class: 'row-sub' }, r ? r.name : '')
        ));
        tr.appendChild(Utils.el('td', {}, u.email));
        tr.appendChild(Utils.el('td', {}, badge(u.disabled ? 'danger' : 'success', u.disabled ? 'Disabled' : 'Active')));
        const acts = Utils.el('td', {});
        const aw = Utils.el('div', { class: 'm-table__actions' });
        aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--ghost m-btn--sm', onclick: () => toggleUser(u.id, !u.disabled), html: (u.disabled ? Icons.get('check', 12) : Icons.get('lock', 12)) + ' ' + (u.disabled ? 'Enable' : 'Disable') }));
        aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--ghost m-btn--icon', onclick: () => Utils.toast('Reset password link sent.', 'info'), html: Icons.get('mail', 14) }));
        acts.appendChild(aw);
        tr.appendChild(acts);
        tb.appendChild(tr);
    });
    t.appendChild(tb); body.appendChild(t);
}

async function toggleUser(id, disabled) {
    await DataStore.update('users', id, { disabled });
    Utils.toast(disabled ? 'User disabled.' : 'User enabled.', 'info');
    init();
}

init();
