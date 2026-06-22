/* ============================================================
   MISESO — PROJECTS WORKSPACE MODULE (DATABASE-DRIVEN)
   ============================================================ */
Auth.require();

App.buildShell({
    title: 'Projects',
    crumbs: '<span class="sep">›</span>Operations<span class="sep">›</span>Projects',
    active: 'projects'
});

const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

// ---- current user + permission gates ----
const _me = Auth.currentUser() || {};
const CAN_CREATE = Permissions.can('create', 'projects');
const CAN_EDIT   = Permissions.can('edit',   'projects');
const CAN_REMOVE = Permissions.can('remove', 'projects');
const CAN_ANY_ACT = CAN_EDIT || CAN_REMOVE;

const headerActions = [];
if (CAN_CREATE) {
    headerActions.push(App.btn({ label: 'New Project', icon: 'plus', kind: 'gold', onClick: () => openProjectForm() }));
}

page.appendChild(App.pageHeader({
    eyebrow: 'Operations',
    title: 'Project Portfolio',
    lead: 'Database-driven active engagements. Monitored live through MySQL.',
    actions: headerActions
}));

const listCard = App.card({ title: 'Active Portfolio', icon: 'briefcase', flush: true });
const listBody = Utils.$('.m-card__body', listCard);
page.appendChild(listCard);

async function renderProjectPortfolio() {
    Utils.clear(listBody);
    listBody.appendChild(Utils.el('div', { class: 'm-empty' }, 'Loading projects…'));
    const projectsList = await DataStore.list('projects');

    Utils.clear(listBody);
    if (!projectsList.length) {
        listBody.appendChild(Utils.el('div', { class: 'm-empty' }, 'No active projects found in database.'));
        return;
    }

    const wrap = Utils.el('div', { class: 'm-table-scroll' });
    const table = Utils.el('table', { class: 'm-table m-table--clean m-table--wrap m-table--responsive' });
    table.appendChild(Utils.el('colgroup', {},
        Utils.el('col', { style: { width: '8%'  } }),  // Project ID
        Utils.el('col', { style: { width: '15%' } }),  // Project Name
        Utils.el('col', { style: { width: '11%' } }),  // Client
        Utils.el('col', { style: { width: '9%'  } }),  // Manager
        Utils.el('col', { style: { width: '12%' } }),  // Budget
        Utils.el('col', { style: { width: '9%'  } }),  // Registered
        Utils.el('col', { style: { width: '9%'  } }),  // Target Finish
        Utils.el('col', { style: { width: '7%'  } }),  // Progress
        Utils.el('col', { style: { width: '11%' } }),  // Status
        ...(CAN_ANY_ACT ? [Utils.el('col', { style: { width: '9%' } })] : []),  // Actions
    ));
    table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
        Utils.el('th', {}, 'Project ID'),
        Utils.el('th', {}, 'Project Name'),
        Utils.el('th', {}, 'Client'),
        Utils.el('th', {}, 'Manager'),
        Utils.el('th', {}, 'Budget Allocated'),
        Utils.el('th', {}, 'Registered'),
        Utils.el('th', {}, 'Target Finish'),
        Utils.el('th', {}, 'Progress'),
        Utils.el('th', {}, 'Status'),
        ...(CAN_ANY_ACT ? [Utils.el('th', {}, 'Actions')] : [])
    )));

    const tbody = Utils.el('tbody');
    projectsList.forEach(p => {
        const status = p.status || 'Planning';
        const statusBadge = Utils.el('span', {
            class: 'm-badge m-badge--' + (status === 'Completed' || status === 'In Progress' ? 'info' :
                status === 'Nearly Done' ? 'success' :
                status === 'On Hold' ? 'warning' : 'gold') + ' m-badge--dot'
        }, status);
        const cells = [
            Utils.el('td', { class: 'row-title',       'data-label': 'Project ID'    }, p.id || ''),
            Utils.el('td', {                            'data-label': 'Project Name' }, p.name || ''),
            Utils.el('td', {                            'data-label': 'Client'       }, p.client || ''),
            Utils.el('td', {                            'data-label': 'Manager'      }, p.manager || ''),
            Utils.el('td', {                            'data-label': 'Budget'       }, Utils.money(p.budget)),
            Utils.el('td', { class: 'miseso-mono',      'data-label': 'Registered'   }, Utils.date(p.start_date)),
            Utils.el('td', { class: 'miseso-mono',      'data-label': 'Target Finish'}, Utils.date(p.deadline_date)),
            Utils.el('td', {                            'data-label': 'Progress'     }, `${p.progress || 0}%`),
            Utils.el('td', {                            'data-label': 'Status'       }, statusBadge),
        ];
        if (CAN_ANY_ACT) {
            const acts = Utils.el('div', { class: 'm-table__actions' });
            if (CAN_EDIT) {
                acts.appendChild(Utils.el('button', {
                    class: 'm-btn m-btn--ghost m-btn--sm',
                    title: 'Edit ' + (p.id || ''),
                    onclick: () => openProjectForm(p),
                    html: Icons.get('edit', 12) + '<span>Edit</span>',
                }));
            }
            if (CAN_REMOVE) {
                acts.appendChild(Utils.el('button', {
                    class: 'm-btn m-btn--ghost m-btn--sm m-btn--danger-text',
                    title: 'Delete ' + (p.id || ''),
                    onclick: () => removeProject(p),
                    html: Icons.get('trash', 12) + '<span>Delete</span>',
                }));
            }
            cells.push(Utils.el('td', { 'data-label': 'Actions' }, acts));
        }
        tbody.appendChild(Utils.el('tr', {}, ...cells));
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    listBody.appendChild(wrap);
}

renderProjectPortfolio();

/* =====================  SHARED FORM (New + Edit)  ===================== */
function openProjectForm(initial) {
    const isEdit = !!initial;
    const today = Utils.dateOnlyIso ? Utils.dateOnlyIso() : new Date().toISOString().slice(0, 10);
    const monthAhead = new Date(); monthAhead.setMonth(monthAhead.getMonth() + 6);
    const defaultEnd = monthAhead.toISOString().slice(0, 10);
    const i = initial || {};

    const body = Utils.el('div');
    body.innerHTML = `
        <div class="m-field--row">
            <div class="m-field">
                <label class="m-field__label">Project ID</label>
                <input class="m-input" id="np-id" placeholder="PRJ-101" value="${i.id || ''}" ${isEdit ? 'readonly style="background:var(--c-surface-2);cursor:not-allowed"' : ''} />
            </div>
            <div class="m-field">
                <label class="m-field__label">Project Name <span class="req">*</span></label>
                <input class="m-input" id="np-name" placeholder="Bole Apartment Interior" value="${i.name || ''}" />
            </div>
        </div>
        <div class="m-field--row">
            <div class="m-field">
                <label class="m-field__label">Client Name <span class="req">*</span></label>
                <input class="m-input" id="np-client" placeholder="Abebe Kebede" value="${i.client || ''}" />
            </div>
            <div class="m-field">
                <label class="m-field__label">Manager</label>
                <input class="m-input" id="np-manager" placeholder="Eng. Samuel" value="${i.manager || ''}" />
            </div>
        </div>
        <div class="m-field">
            <label class="m-field__label">Site</label>
            <input class="m-input" id="np-site" placeholder="Bole, Addis Ababa" value="${i.site || ''}" />
        </div>
        <div class="m-field--row">
            <div class="m-field">
                <label class="m-field__label">Registration date <span class="req">*</span></label>
                <input class="m-input et-gr-datepicker" id="np-start" value="${i.start_date || today}" placeholder="YYYY-MM-DD" />
            </div>
            <div class="m-field">
                <label class="m-field__label">Expected completion date <span class="req">*</span></label>
                <input class="m-input et-gr-datepicker" id="np-deadline" value="${i.deadline_date || defaultEnd}" placeholder="YYYY-MM-DD" />
            </div>
        </div>
        <div class="m-field--row">
            <div class="m-field">
                <label class="m-field__label">Budget Allocation (ETB)</label>
                <input class="m-input" id="np-budget" type="number" value="${i.budget != null ? i.budget : 100000}" />
            </div>
            <div class="m-field">
                <label class="m-field__label">Priority</label>
                <select class="m-input" id="np-priority">
                    ${['High','Medium','Low'].map(p => `<option${p === (i.priority || 'Medium') ? ' selected' : ''}>${p}</option>`).join('')}
                </select>
            </div>
        </div>
        ${isEdit ? `
        <div class="m-field--row">
            <div class="m-field">
                <label class="m-field__label">Progress (%)</label>
                <input class="m-input" id="np-progress" type="number" min="0" max="100" value="${i.progress || 0}" />
            </div>
            <div class="m-field">
                <label class="m-field__label">Status</label>
                <select class="m-input" id="np-status">
                    ${['Planning','In Progress','Nearly Done','Completed','On Hold'].map(s => `<option${s === (i.status || 'Planning') ? ' selected' : ''}>${s}</option>`).join('')}
                </select>
            </div>
        </div>` : ''}
    `;

    const submit = async () => {
        const name    = body.querySelector('#np-name').value.trim();
        const client  = body.querySelector('#np-client').value.trim();
        const start   = Utils.etDate('#np-start');
        const deadln  = Utils.etDate('#np-deadline');

        if (!name)         { Utils.toast('Project name is required.', 'error'); return; }
        if (!client)       { Utils.toast('Client name is required.', 'error');  return; }
        if (!start)        { Utils.toast('Registration date is required.', 'error'); return; }
        if (!deadln)       { Utils.toast('Expected completion date is required.', 'error'); return; }
        if (new Date(deadln) < new Date(start)) {
            Utils.toast('Completion date must be after the registration date.', 'error'); return;
        }

        const payload = {
            id: body.querySelector('#np-id').value.trim() || ('PRJ-' + Date.now()),
            name,
            client,
            manager:        body.querySelector('#np-manager').value.trim(),
            site:           body.querySelector('#np-site').value.trim(),
            start_date:     start,
            deadline_date:  deadln,
            budget:         parseFloat(body.querySelector('#np-budget').value) || 0,
            priority:       body.querySelector('#np-priority').value,
        };
        if (isEdit) {
            const progressEl = body.querySelector('#np-progress');
            const statusEl   = body.querySelector('#np-status');
            if (progressEl) payload.progress = Math.max(0, Math.min(100, parseInt(progressEl.value, 10) || 0));
            if (statusEl)   payload.status   = statusEl.value;
        } else {
            payload.spent    = 0;
            payload.progress = 0;
            payload.status   = 'Planning';
            payload.type     = 'Construction';
        }

        const res = isEdit
            ? await DataStore.update('projects', payload.id, payload)
            : await DataStore.create('projects', payload);

        if (res && (res.status === 'success' || res.status === 'offline')) {
            Utils.toast(isEdit ? `Project ${payload.id} updated.` : `Project ${payload.id} recorded successfully.`, 'success');
            Utils.closeModal();
            await renderProjectPortfolio();
        } else {
            Utils.toast((res && res.message) || 'Save failed.', 'error');
        }
    };

    Utils.openModal({
        title: isEdit ? `Edit Project — ${initial.id}` : 'Register New Project',
        size: 'lg',
        body,
        footer: [
            App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
            App.btn({ label: isEdit ? 'Save Changes' : 'Save Project', kind: 'gold', onClick: submit }),
        ]
    });

    setTimeout(() => {
        if (typeof EtGrDatePicker !== 'undefined') {
            EtGrDatePicker.init('#np-start',    { defaultCalendar: 'ET', timePicker: false });
            EtGrDatePicker.init('#np-deadline', { defaultCalendar: 'ET', timePicker: false });
        }
    }, 50);
}

async function removeProject(p) {
    const ok = await Utils.confirm({
        title: 'Delete project?',
        body: `<strong>${p.id}</strong> — ${p.name} will be permanently removed. Related BOQ items, invoices, expenses, and site reports will be deleted too (cascade).`,
        kind: 'danger',
        confirmLabel: 'Delete',
    });
    if (!ok) return;
    const res = await DataStore.remove('projects', p.id);
    if (res.status === 'success') {
        Utils.toast(`Project ${p.id} deleted.`, 'success');
        await renderProjectPortfolio();
    } else {
        Utils.toast('Delete failed: ' + (res.message || 'unknown error'), 'error', 6000);
    }
}
