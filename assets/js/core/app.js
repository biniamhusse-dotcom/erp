/* ============================================================
   MISESO  —  APP SHELL
   Builds the sidebar, topbar, and main content area.  Every
   page loads this AFTER auth.js so we know who's logged in.
   ============================================================ */
const App = (function () {

    function buildShell(opts = {}) {
        const user = Auth.currentUser();
        
        // Detect current page depth to resolve relative paths
        const isSubfolder = window.location.pathname.includes('/pages/');
        const pathPrefix = isSubfolder ? '../' : '';
        const pagePrefix = isSubfolder ? '' : 'pages/';

        if (!user) { window.location.href = `${pathPrefix}index.html`; return; }
        const role = Permissions.ROLES[user.role];
        if (!role) { Auth.logout(); return; }

        // ------- SIDEBAR -------
        const sidebar = Utils.el('aside', { class: 'miseso-sidebar', id: 'miseso-sidebar' });
        const brand = Utils.el('div', { class: 'miseso-sidebar__brand' },
            Utils.el('div', { class: 'logo-mark' },
                Utils.el('img', {
                    src:   `${pagePrefix}../assets/img/favicon.svg`,
                    alt:   'MISESO',
                    class: 'logo-mark__img',
                })
            ),
            Utils.el('div', { class: 'brand-text' },
                Utils.el('span', { class: 'name' }, 'MISESO'),
                Utils.el('span', { class: 'tag' }, 'Luxury ERP')
            )
        );
        sidebar.appendChild(brand);

        const nav = Utils.el('nav', { class: 'miseso-sidebar__nav' });
        const allowed = Permissions.modulesFor(user.role);

        // group nav items
        const groups = {};
        allowed.forEach(m => {
            if (!groups[m.group]) groups[m.group] = [];
            groups[m.group].push(m);
        });

        // Dashboard is always first
        const ordered = [];
        if (groups['Overview']) ordered.push(['Overview', groups['Overview']]);
        delete groups['Overview'];

        const groupOrder = ['Operations', 'People', 'Finance', 'Customer', 'System'];
        groupOrder.forEach(g => { if (groups[g]) { ordered.push([g, groups[g]]); delete groups[g]; } });
        Object.entries(groups).forEach(([g, items]) => ordered.push([g, items]));

        ordered.forEach(([gname, items]) => {
            const g = Utils.el('div', { class: 'miseso-nav-group' });
            g.appendChild(Utils.el('div', { class: 'miseso-nav-group__label' }, gname));
            items.forEach(m => {
                const a = Utils.el('a', {
                    class: 'miseso-nav-item' + (opts.active === m.id ? ' is-active' : ''),
                    href: m.id === 'dashboard' ? `${pathPrefix}dashboard.html`
                        : m.id === 'client_portal' ? `${pagePrefix}client-portal.html`
                        : `${pagePrefix}${m.id}.html`,
                },
                    Utils.el('span', { class: 'icon', html: Icons.get(m.icon, 18) }),
                    Utils.el('span', { class: 'label' }, m.label)
                );
                g.appendChild(a);
            });
            nav.appendChild(g);
        });
        sidebar.appendChild(nav);

        // footer
        const footer = Utils.el('div', { class: 'miseso-sidebar__footer' },
            Utils.el('div', { class: 'miseso-avatar', style: { background: Utils.avatarColor(user.name) } }, Utils.avatarInitials(user.name)),
            Utils.el('div', { class: 'miseso-sidebar__user' },
                Utils.el('div', { class: 'name' }, user.name),
                Utils.el('div', { class: 'role' }, role.short)
            ),
            Utils.el('button', { class: 'logout-btn', title: 'Sign out', onclick: () => Auth.logout(), html: Icons.get('logout', 14) })
        );
        sidebar.appendChild(footer);

        // ------- TOPBAR -------
        const topbar = Utils.el('header', { class: 'miseso-topbar' });
        topbar.appendChild(Utils.el('button', { class: 'miseso-topbar__toggle', title: 'Toggle sidebar', onclick: toggleSidebar, html: Icons.get('menu', 18) }));
        const titleBox = Utils.el('div', { class: 'miseso-col', style: { gap: '0', lineHeight: '1.1' } },
            Utils.el('h1', { class: 'miseso-topbar__title' }, opts.title || 'MISESO'),
            opts.crumbs ? Utils.el('div', { class: 'miseso-topbar__crumbs', html: opts.crumbs }) : null
        );
        topbar.appendChild(titleBox);

        const search = Utils.el('div', { class: 'miseso-topbar__search' },
            Utils.el('span', { class: 'icon', html: Icons.get('search', 16) }),
            Utils.el('input', { type: 'text', placeholder: `Search ${opts.searchScope || 'anything'}...`, id: 'miseso-topbar-search' })
        );
        topbar.appendChild(search);

        const actions = Utils.el('div', { class: 'miseso-topbar__actions' });
        actions.appendChild(Utils.el('button', { class: 'miseso-icon-btn', title: 'Notifications', html: Icons.get('bell', 18), onclick: () => window.location.href = `${pagePrefix}notifications.html` },
            Utils.el('span', { class: 'dot' })));
        actions.appendChild(Utils.el('button', { class: 'miseso-icon-btn', title: 'Inbox', html: Icons.get('message-square', 18), onclick: () => window.location.href = `${pagePrefix}notifications.html` }));
        actions.appendChild(Utils.el('button', { class: 'miseso-icon-btn', title: 'Settings', html: Icons.get('settings', 18), onclick: () => window.location.href = `${pagePrefix}settings.html` }));
        topbar.appendChild(actions);

        const userBox = Utils.el('div', { class: 'miseso-topbar__user', onclick: () => window.location.href = `${pagePrefix}settings.html` },
            Utils.el('div', { class: 'miseso-avatar', style: { background: Utils.avatarColor(user.name), width: '30px', height: '30px', fontSize: '12px' } }, Utils.avatarInitials(user.name)),
            Utils.el('div', { class: 'miseso-col', style: { gap: '0' } },
                Utils.el('div', { class: 'name' }, user.name),
                Utils.el('div', { class: 'role' }, role.short)
            )
        );
        topbar.appendChild(userBox);

        // ------- MAIN -------
        const main = Utils.el('main', { class: 'miseso-main' });
        if (opts.content) {
            if (typeof opts.content === 'string') {
                const page = Utils.el('div', { class: 'miseso-page' });
                page.innerHTML = opts.content;
                main.appendChild(page);
            } else {
                main.appendChild(opts.content);
            }
        }

        // ------- MOUNT -------
        const app = Utils.el('div', { class: 'miseso-app' }, sidebar, topbar, main);
        document.body.innerHTML = '';
        document.body.appendChild(app);
        document.body.style.background = 'var(--c-surface-2)';

        // restore collapsed state
        if (localStorage.getItem('miseso.sidebar.collapsed') === '1') {
            app.classList.add('is-collapsed');
        }

        return { app, main, user };
    }

    function toggleSidebar() {
        const app = Utils.$('.miseso-app');
        if (!app) return;
        if (window.innerWidth <= 720) app.classList.toggle('is-mobile-open');
        else {
            app.classList.toggle('is-collapsed');
            localStorage.setItem('miseso.sidebar.collapsed', app.classList.contains('is-collapsed') ? '1' : '0');
        }
    }

    // Build a page header
    function pageHeader({ eyebrow, title, lead, actions }) {
        const head = Utils.el('div', { class: 'miseso-page__head' });
        const left = Utils.el('div', {});
        if (eyebrow) left.appendChild(Utils.el('div', { class: 'miseso-eyebrow' }, eyebrow));
        left.appendChild(Utils.el('h2', { class: 'miseso-h2', style: { margin: 0 } }, title));
        if (lead) left.appendChild(Utils.el('p', { class: 'lead' }, lead));
        head.appendChild(left);
        if (actions && actions.length) {
            const a = Utils.el('div', { class: 'actions' });
            actions.forEach(b => a.appendChild(b));
            head.appendChild(a);
        }
        return head;
    }

    // Card helpers (re-exposed for module scripts)
    function card({ title, eyebrow, icon, body, footer, flush, dark, gold, headActions }) {
        const c = Utils.el('div', { class: 'm-card' + (dark ? ' m-card--dark' : '') + (gold ? ' m-card--gold' : '') });
        if (title || eyebrow) {
            const h = Utils.el('div', { class: 'm-card__head' });
            const left = Utils.el('div', { class: 'miseso-row', style: { gap: '6px' } });
            if (icon) left.appendChild(Utils.el('span', { class: 'head-icon', html: Icons.get(icon, 16) }));
            const t = Utils.el('div', {});
            if (eyebrow) t.appendChild(Utils.el('div', { class: 'eyebrow' }, eyebrow));
            if (title) t.appendChild((typeof title === 'string') ? Utils.el('h3', {}, title) : title);
            left.appendChild(t);
            h.appendChild(left);
            if (headActions) {
                const ha = Utils.el('div', { class: 'head-actions' });
                headActions.forEach(b => ha.appendChild(b));
                h.appendChild(ha);
            }
            c.appendChild(h);
        }
        const bd = Utils.el('div', { class: 'm-card__body' + (flush ? ' m-card__body--flush' : '') });
        if (body) {
            if (typeof body === 'string') bd.innerHTML = body;
            else bd.appendChild(body);
        }
        c.appendChild(bd);
        if (footer) {
            const f = Utils.el('div', { class: 'm-card__foot' });
            if (Array.isArray(footer)) { const l = Utils.el('div', {}, footer[0]); const r = Utils.el('div', {}, footer[1]); f.appendChild(l); f.appendChild(r); }
            else if (typeof footer === 'string') f.innerHTML = footer;
            else f.appendChild(footer);
            c.appendChild(f);
        }
        return c;
    }

    // KPI Card Widget
    function kpi({ label, value, delta, icon, dark }) {
        const k = Utils.el('div', { class: 'm-kpi' + (dark ? ' m-kpi--dark' : '') });
        if (icon) k.appendChild(Utils.el('div', { class: 'm-kpi__icon', html: Icons.get(icon, 18) }));
        k.appendChild(Utils.el('div', { class: 'm-kpi__label' }, label));
        k.appendChild(Utils.el('div', { class: 'm-kpi__value' }, value));
        if (delta != null) {
            const cls = delta >= 0 ? '' : 'is-down';
            const arrow = delta >= 0 ? '↑' : '↓';
            k.appendChild(Utils.el('div', { class: `m-kpi__delta ${cls}` }, `${arrow} ${Math.abs(delta)}% vs last month`));
        }
        return k;
    }

    // Button Helper
    function btn({ label, icon, onClick, kind = 'primary', size, block, title, href, id }) {
        const attrs = { class: 'm-btn m-btn--' + kind + (size ? ' m-btn--' + size : '') + (block ? ' m-btn--block' : ''), title: title || label || '', onclick: onClick };
        if (id) attrs.id = id;
        if (href) { delete attrs.onclick; attrs.href = href; }
        const b = (href ? Utils.el('a', attrs) : Utils.el('button', attrs));
        if (icon) b.insertAdjacentHTML('afterbegin', Icons.get(icon, 14) + ' ');
        if (label) b.append(label);
        return b;
    }

    return { buildShell, pageHeader, card, kpi, btn, toggleSidebar };
})();