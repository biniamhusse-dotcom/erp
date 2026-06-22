/* ============================================================
   MISESO  —  PERMISSIONS / ROLES
   Single source of truth for which role can see which module.
   Mirrors the user-role matrix from the project PDF.
   ============================================================ */
const Permissions = (function () {
    const ROLES = {
        ceo:           { id: 'ceo',           name: 'CEO',                          group: 'Executive',   short: 'CEO',   icon: '★' },
        g_manager:     { id: 'g_manager',     name: 'General Manager',              group: 'Executive',   short: 'GM',    icon: '◆' },
        o_manager:     { id: 'o_manager',     name: 'Operations Manager',           group: 'Executive',   short: 'OM',    icon: '◇' },
        p_manager:     { id: 'p_manager',     name: 'Project Manager',              group: 'Project',     short: 'PM',    icon: '◈' },
        ex_assistant:  { id: 'ex_assistant',  name: 'Executive Assistant',          group: 'Executive',   short: 'EA',    icon: '◉' },
        hr:            { id: 'hr',            name: 'HR Officer',                   group: 'HR',          short: 'HR',    icon: '◐' },
        finance:       { id: 'finance',       name: 'Finance Officer',              group: 'Finance',     short: 'FIN',   icon: '◑' },
        boq:           { id: 'boq',           name: 'BOQ Surveyor',                 group: 'BOQ',         short: 'BOQ',   icon: '▤' },
        designer:      { id: 'designer',      name: 'Architect / Designer',         group: 'Design',      short: 'DSN',   icon: '▦' },
        measurement:   { id: 'measurement',   name: 'Measurement Engineer',         group: 'BOQ',         short: 'ME',    icon: '▥' },
        procurement:   { id: 'procurement',   name: 'Procurement Officer',          group: 'Procurement', short: 'PRC',   icon: '◧' },
        purchaser:     { id: 'purchaser',     name: 'Purchaser',                    group: 'Procurement', short: 'PUR',   icon: '◨' },
        tender:        { id: 'tender',        name: 'Tender Officer',               group: 'Tender',      short: 'TND',   icon: '◩' },
        site_super:    { id: 'site_super',    name: 'Site Supervisor',              group: 'Site',        short: 'SS',    icon: '◪' },
        site_coord:    { id: 'site_coord',    name: 'Site Coordinator',             group: 'Site',        short: 'SC',    icon: '◫' },
        driver:        { id: 'driver',        name: 'Driver / Logistics',           group: 'Logistics',   short: 'DRV',   icon: '▬' },
        reception:     { id: 'reception',     name: 'Receptionist',                 group: 'Admin',       short: 'REC',   icon: '▭' },
        it_admin:      { id: 'it_admin',      name: 'IT Administrator',             group: 'Admin',       short: 'IT',    icon: '▮' },
        marketer:      { id: 'marketer',      name: 'Digital Marketer',             group: 'Marketing',   short: 'MKT',   icon: '▯' },
        client:        { id: 'client',        name: 'Client / Customer',            group: 'Client',      short: 'CLI',   icon: '◇' },
    };

    // Module -> roles that can access it.  '*' = anyone authenticated.
    const MODULES = {
        dashboard:       { label: 'Dashboard',           icon: 'dashboard', group: 'Overview',      roles: '*' },
        projects:        { label: 'Projects',            icon: 'briefcase', group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','ex_assistant','hr','finance','boq','designer','measurement','procurement','purchaser','tender','site_super','site_coord','driver','reception','it_admin','marketer'] },
        site_ops:        { label: 'Site Operations',     icon: 'map',       group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','site_super','site_coord','designer','measurement'] },
        boq_module:      { label: 'Measurement & BOQ',   icon: 'ruler',     group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','boq','measurement','designer','procurement'] },
        procurement:     { label: 'Procurement',         icon: 'shopping',  group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','procurement','purchaser','site_super'] },
        tender:          { label: 'Tender',              icon: 'document',  group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','tender','boq','finance'] },
        design:          { label: 'Design Studio',       icon: 'pen',       group: 'Operations',    roles: ['ceo','g_manager','p_manager','designer','measurement','client'] },
        inventory:       { label: 'Inventory',           icon: 'package',   group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','procurement','purchaser','site_super'] },
        hr_module:       { label: 'HR & People',         icon: 'users',     group: 'People',        roles: ['ceo','g_manager','o_manager','p_manager','ex_assistant','hr','reception'] },
        finance_module:  { label: 'Finance',             icon: 'cash',      group: 'Finance',       roles: ['ceo','g_manager','o_manager','p_manager','finance','ex_assistant'] },
        crm:             { label: 'CRM / Clients',       icon: 'globe',     group: 'Customer',      roles: ['ceo','g_manager','o_manager','p_manager','reception','marketer','finance'] },
        logistics:       { label: 'Logistics & Drivers', icon: 'truck_2',   group: 'Operations',    roles: ['ceo','g_manager','o_manager','p_manager','driver','procurement'] },
        marketing:       { label: 'Marketing',           icon: 'star',      group: 'Customer',      roles: ['ceo','g_manager','o_manager','p_manager','marketer'] },
        workflows:       { label: 'Workflows',           icon: 'zap',       group: 'System',        roles: ['ceo','g_manager','o_manager','p_manager','ex_assistant'] },
        documents:       { label: 'Documents',           icon: 'folder',    group: 'System',        roles: '*' },
        reports:         { label: 'Reports & Analytics', icon: 'chart',     group: 'System',        roles: ['ceo','g_manager','o_manager','p_manager','ex_assistant','finance','hr'] },
        notifications:   { label: 'Notifications',       icon: 'bell',      group: 'System',        roles: '*' },
        users:           { label: 'User Management',     icon: 'shield',    group: 'System',        roles: ['ceo','it_admin'] },
        settings:        { label: 'Settings',            icon: 'settings',  group: 'System',        roles: ['ceo','g_manager','o_manager','it_admin','hr','finance'] },
        client_portal:   { label: 'Client Portal',       icon: 'globe',     group: 'Customer',      roles: ['client'] },
    };

    function canAccess(roleId, moduleId) {
        const m = MODULES[moduleId];
        if (!m) return false;
        if (m.roles === '*') return true;
        return m.roles.includes(roleId);
    }

    function modulesFor(roleId) {
        return Object.entries(MODULES)
            .filter(([id, m]) => m.roles === '*' || m.roles.includes(roleId))
            .map(([id, m]) => ({ id, ...m }));
    }

    /* ============================================================
       CRUD PERMISSIONS
       Fine-grained: who can create, edit, or delete a given record
       type. Resource names match the data.php `?resource=` keys.
       Any role not in the list is denied. If a resource is missing
       from the table, we fall back to the module's access list
       (everyone who can see the page can create / edit; only
       executives can delete).
       ============================================================ */
    const CRUD = {
        // Executive / planning layer
        projects: {
            create: ['ceo','g_manager','o_manager','p_manager','ex_assistant'],
            edit:   ['ceo','g_manager','o_manager','p_manager','ex_assistant'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        // Operations
        site_reports: {
            create: ['ceo','g_manager','o_manager','p_manager','site_super','site_coord','measurement'],
            edit:   ['ceo','g_manager','o_manager','p_manager','site_super','site_coord','measurement'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        boq: {
            create: ['ceo','g_manager','o_manager','p_manager','boq','measurement','designer'],
            edit:   ['ceo','g_manager','o_manager','p_manager','boq','measurement'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        procurement: { // also covers purchase_requests
            create: ['ceo','g_manager','o_manager','p_manager','procurement','purchaser'],
            edit:   ['ceo','g_manager','o_manager','p_manager','procurement','purchaser'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        tender: {
            create: ['ceo','g_manager','o_manager','p_manager','tender'],
            edit:   ['ceo','g_manager','o_manager','p_manager','tender'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        // HR
        employees: {
            create: ['ceo','g_manager','o_manager','p_manager','hr','ex_assistant'],
            edit:   ['ceo','g_manager','o_manager','p_manager','hr','ex_assistant'],
            remove: ['ceo','g_manager','it_admin'],
        },
        attendance: {
            create: ['ceo','g_manager','o_manager','p_manager','hr','site_super','site_coord'],
            edit:   ['ceo','g_manager','o_manager','p_manager','hr'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        leave: {
            create: ['ceo','g_manager','o_manager','p_manager','hr','ex_assistant','finance','procurement','purchaser','tender','boq','measurement','designer','site_super','site_coord','driver','reception','marketer','it_admin'],
            edit:   ['ceo','g_manager','o_manager','p_manager','hr'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        // Finance
        invoices: {
            create: ['ceo','g_manager','o_manager','p_manager','finance','ex_assistant'],
            edit:   ['ceo','g_manager','o_manager','p_manager','finance'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        expenses: {
            create: ['ceo','g_manager','o_manager','p_manager','finance','procurement','site_super'],
            edit:   ['ceo','g_manager','o_manager','p_manager','finance'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        // Customer
        leads: {
            create: ['ceo','g_manager','o_manager','p_manager','marketer','reception'],
            edit:   ['ceo','g_manager','o_manager','p_manager','marketer','reception'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        // Documents — any module member can upload, executives can remove
        documents: {
            create: '*',
            edit:   ['ceo','g_manager','o_manager','p_manager','it_admin'],
            remove: ['ceo','g_manager','o_manager','it_admin'],
        },
        notifications: {
            create: ['ceo','g_manager','o_manager','p_manager','it_admin'],
            edit:   ['ceo','g_manager','o_manager','p_manager','it_admin'],
            remove: ['ceo','g_manager','o_manager','p_manager','it_admin'],
        },
        // Users — only admin tier
        users: {
            create: ['ceo','it_admin'],
            edit:   ['ceo','it_admin'],
            remove: ['ceo','it_admin'],
        },
    };

    /**
     * Check whether a role can perform a CRUD action on a resource.
     *   Permissions.can('edit', 'projects')           // checks current user
     *   Permissions.can('edit', 'projects', 'pm')     // checks specific role
     */
    function can(action, resource, roleId) {
        const r = CRUD[resource];
        if (r) {
            const list = r[action];
            if (list === undefined) return false;
            if (list === '*') return true;
            if (!roleId) roleId = (Auth && Auth.currentUser && Auth.currentUser() || {}).role;
            return !!roleId && list.includes(roleId);
        }
        // Fallback: no explicit table — derive from module access.
        if (!roleId) roleId = (Auth && Auth.currentUser && Auth.currentUser() || {}).role;
        if (action === 'remove') {
            return ['ceo','g_manager','o_manager','it_admin'].includes(roleId);
        }
        return canAccess(roleId, resource);
    }

    return { ROLES, MODULES, CRUD, canAccess, modulesFor, can };
})();