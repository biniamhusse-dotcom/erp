/* ============================================================
   MISESO  —  NOTIFICATIONS MODULE
   ============================================================ */
Auth.require();
App.buildShell({ title: 'Notifications', crumbs: '<span class="sep">›</span>System<span class="sep">›</span>Notifications', active: 'notifications' });
const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let allNotes = [];

const FILTERS = [
    { id: 'all',       label: 'All',       icon: 'inbox'    },
    { id: 'unread',    label: 'Unread',    icon: 'bell'     },
    { id: 'approval',  label: 'Approvals', icon: 'check'    },
    { id: 'project',   label: 'Projects',  icon: 'briefcase'},
    { id: 'system',    label: 'System',    icon: 'settings' },
];

const TYPE_META = {
    leave:       { icon: 'calendar',       color: '#c8a253' },
    invoice:     { icon: 'cash',           color: '#2e6db4' },
    project:     { icon: 'briefcase',      color: '#2f9e58' },
    procurement: { icon: 'shopping',       color: '#8a6b29' },
    lead:        { icon: 'target',         color: '#c0392b' },
    system:      { icon: 'settings',       color: '#7a7a82' },
    approval:    { icon: 'check',          color: '#2f9e58' },
    mention:     { icon: 'message-square', color: '#8e44ad' },
};

let activeFilter = 'all';

async function init() {
    allNotes = await DataStore.list('notifications');
    paint();
}

function paint() {
    page.appendChild(App.pageHeader({
        eyebrow: 'System',
        title: 'Notifications',
        lead: 'Approvals, mentions, system alerts and team messages.',
        actions: [
            App.btn({ label: 'Mark all read', icon: 'check', kind: 'ghost', onClick: () => markAllRead() }),
            App.btn({ label: 'Settings',      icon: 'settings', kind: 'gold', onClick: () => Utils.toast('Notification preferences opening soon.', 'info') }),
        ]
    }));

    const filterBar = Utils.el('div', { class: 'notes-filter' });
    function buildFilterBar() {
        Utils.clear(filterBar);
        FILTERS.forEach(f => {
            const count = countFor(f.id);
            const tab = Utils.el('button', {
                class: 'notes-filter__tab' + (f.id === activeFilter ? ' is-active' : ''),
                onclick: () => { activeFilter = f.id; buildFilterBar(); render(); }
            },
                Utils.el('span', { class: 'notes-filter__icon', html: Icons.get(f.icon, 14) }),
                Utils.el('span', {}, f.label),
                count > 0 ? Utils.el('span', { class: 'notes-filter__count' }, String(count)) : null
            );
            filterBar.appendChild(tab);
        });
    }
    buildFilterBar();
    page.appendChild(filterBar);

    const card = App.card({
        title: 'Inbox',
        icon: 'inbox',
        flush: true,
        headActions: [ Utils.el('span', { class: 'notes-unread-pill', id: 'notes-unread-pill' }, '') ]
    });
    const body = Utils.$('.m-card__body', card);
    page.appendChild(card);

    function countFor(id) {
        if (id === 'all')      return allNotes.length;
        if (id === 'unread')   return allNotes.filter(n => !n.is_read).length;
        if (id === 'approval') return allNotes.filter(n => n.type === 'leave' || n.type === 'approval').length;
        if (id === 'project')  return allNotes.filter(n => n.type === 'project').length;
        if (id === 'system')   return allNotes.filter(n => n.type === 'system' || n.type === 'procurement' || n.type === 'invoice').length;
        return 0;
    }

    function render() {
        Utils.clear(body);

        const filtered = allNotes.filter(n => {
            if (activeFilter === 'all')      return true;
            if (activeFilter === 'unread')   return !n.is_read;
            if (activeFilter === 'approval') return n.type === 'leave' || n.type === 'approval';
            if (activeFilter === 'project')  return n.type === 'project';
            if (activeFilter === 'system')   return n.type === 'system' || n.type === 'procurement' || n.type === 'invoice';
            return true;
        });

        if (filtered.length === 0) {
            body.appendChild(Utils.el('div', { class: 'notes-empty' },
                Utils.el('div', { class: 'notes-empty__icon', html: Icons.get('inbox', 48) }),
                Utils.el('h4', {}, 'You are all caught up'),
                Utils.el('p', { class: 'lead' }, activeFilter === 'unread' ? 'No unread notifications.' : 'No notifications in this view.')
            ));
            return;
        }

        const buckets = { Today: [], Yesterday: [], 'This week': [], Earlier: [] };
        filtered.forEach(n => {
            const t = (n.time || '').toLowerCase();
            if (t.includes('just now') || t.includes('min') || t.includes('hour') || t.includes('today')) buckets.Today.push(n);
            else if (t.includes('yesterday')) buckets.Yesterday.push(n);
            else if (t.includes('day') || t.includes('week')) buckets['This week'].push(n);
            else buckets.Earlier.push(n);
        });

        Object.entries(buckets).forEach(([label, list]) => {
            if (list.length === 0) return;
            body.appendChild(Utils.el('div', { class: 'notes-group__label' }, label));
            list.forEach(n => body.appendChild(renderItem(n)));
        });
    }

    function renderItem(n) {
        const meta = TYPE_META[n.type] || TYPE_META.system;
        return Utils.el('div', {
            class: 'notes-item' + (n.is_read ? ' is-read' : '') + (n.urgent ? ' is-urgent' : ''),
            onclick: () => toggleRead(n.id)
        },
            Utils.el('div', { class: 'notes-item__avatar', style: { background: meta.color }, html: Icons.get(meta.icon, 16) }),
            Utils.el('div', { class: 'notes-item__body' },
                Utils.el('div', { class: 'notes-item__text' }, n.text || '(no text)'),
                Utils.el('div', { class: 'notes-item__meta' },
                    Utils.el('span', {}, n.time || ''),
                    n.project ? Utils.el('span', { class: 'notes-item__dot' }) : null,
                    n.project ? Utils.el('span', { class: 'notes-item__project' }, n.project) : null
                )
            ),
            n.is_read ? null : Utils.el('span', { class: 'notes-item__unread' }, Utils.el('span', { class: 'notes-item__unreadDot' })),
            Utils.el('button', { class: 'notes-item__action', title: 'Mark as ' + (n.is_read ? 'unread' : 'read'), html: Icons.get(n.is_read ? 'mail' : 'check', 14) })
        );
    }

    async function toggleRead(id) {
        const n = allNotes.find(x => x.id === id);
        if (!n) return;
        const newVal = !n.is_read;
        await DataStore.update('notifications', id, { is_read: newVal });
        n.is_read = newVal;
        render();
        buildFilterBar();
        updateUnreadPill();
    }

    async function markAllRead() {
        const updates = allNotes.filter(n => !n.is_read).map(n => DataStore.update('notifications', n.id, { is_read: 1 }));
        await Promise.all(updates);
        allNotes.forEach(n => n.is_read = 1);
        Utils.toast('All notifications marked as read.', 'success');
        render();
        buildFilterBar();
        updateUnreadPill();
    }

    function updateUnreadPill() {
        const pill = Utils.$('#notes-unread-pill');
        if (pill) pill.textContent = `${allNotes.filter(n => !n.is_read).length} unread`;
    }

    updateUnreadPill();
    render();
}

init();
