/* ============================================================
   MISESO  —  HR & PEOPLE MODULE
   Employees, attendance, leave, performance, recruitment.
   ============================================================ */
Auth.require();
App.buildShell({
    title: 'HR & People',
    crumbs: '<span class="sep">›</span>People<span class="sep">›</span>HR',
    active: 'hr_module',
});

const main = Utils.$('.miseso-main');
const page = Utils.el('div', { class: 'miseso-page' });
main.appendChild(page);

let employees = [];
let leave     = [];
let attend    = [];

async function init() {
    const data = await DataStore.loadAll(['employees', 'leave', 'attendance']);
    employees = data.employees || [];
    leave     = data.leave     || [];
    attend    = data.attendance || [];
    paint();
}

function paint() {
    page.appendChild(App.pageHeader({
        eyebrow: 'People',
        title: 'Human Resources',
        lead: 'Manage the people who make MISESO — from onboarding to performance reviews.',
        actions: [
            App.btn({ label: 'Payroll',     icon: 'cash',  kind: 'ghost' }),
            App.btn({ label: 'New employee', icon: 'plus',  kind: 'gold', onClick: openNewEmployee }),
        ]
    }));

    const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-4' });
    k.appendChild(App.kpi({ label: 'Headcount',       value: Utils.num(employees.length), delta: 2, icon: 'users' }));
    k.appendChild(App.kpi({ label: 'On Leave Today',  value: Utils.num(1), delta: 0, icon: 'calendar' }));
    k.appendChild(App.kpi({ label: 'Pending Leave',   value: Utils.num(leave.filter(l => l.status === 'Pending').length), delta: 0, icon: 'inbox' }));
    k.appendChild(App.kpi({ label: 'Avg. Tenure',     value: '2.4y', delta: 0, icon: 'clock' }));
    page.appendChild(k);

    let activeTab = 'employees';
    const tabs = Utils.el('div', { class: 'm-tabs' });
    const TAB_DEFS = [
        { id: 'employees',  label: 'Employees',  count: employees.length },
        { id: 'attendance', label: 'Attendance', count: attend.length },
        { id: 'leave',      label: 'Leave',      count: leave.length },
        { id: 'performance',label: 'Performance',count: employees.length },
        { id: 'recruitment',label: 'Recruitment',count: 3 },
    ];
    function paintTabs() {
        Utils.clear(tabs);
        TAB_DEFS.forEach(t => tabs.appendChild(
            Utils.el('button', { class: 'm-tab' + (t.id === activeTab ? ' is-active' : ''), onclick: () => { activeTab = t.id; paintTabs(); paintBody(); } },
                t.label, Utils.el('span', { class: 'm-tab__count' }, String(t.count))
            )
        ));
    }
    page.appendChild(tabs);

    const bodyCard = App.card({ title: '', body: '', flush: true });
    const body = Utils.$('.m-card__body', bodyCard);
    page.appendChild(bodyCard);

    function paintBody() {
        Utils.clear(body);
        if (activeTab === 'employees') body.appendChild(employeesTable());
        else if (activeTab === 'attendance') body.appendChild(attendanceTable());
        else if (activeTab === 'leave') body.appendChild(leaveTable());
        else if (activeTab === 'performance') body.appendChild(performanceTable());
        else if (activeTab === 'recruitment') body.appendChild(recruitmentTable());
    }

    function badge(kind, text) { return Utils.el('span', { class: `m-badge m-badge--${kind} m-badge--dot` }, text); }
    function th(t) { return Utils.el('th', {}, t); }

    function employeesTable() {
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Employee'), th('Department'), th('Phone'), th('Email'), th('Joined'), th('Salary'), th('Status'), th('')
        )));
        const tbody = Utils.el('tbody');
        if (!employees.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 8 }, Utils.el('div', { class: 'm-empty' }, 'No employees yet.')))); }
        employees.forEach(e => {
            const tr = Utils.el('tr');
            const av = Utils.el('div', { class: 'miseso-avatar', style: { background: Utils.avatarColor(e.name), width: '32px', height: '32px', display: 'inline-grid', placeItems: 'center', borderRadius: '50%', color: '#000', fontWeight: 700, fontSize: '12px', marginRight: '10px' } }, Utils.avatarInitials(e.name));
            const cell = Utils.el('td', {});
            cell.appendChild(av);
            cell.appendChild(document.createTextNode(e.name));
            cell.appendChild(Utils.el('div', { class: 'row-sub' }, (e.role || '').toUpperCase()));
            tr.appendChild(cell);
            tr.appendChild(Utils.el('td', {}, e.dept));
            tr.appendChild(Utils.el('td', { class: 'miseso-mono' }, e.phone));
            tr.appendChild(Utils.el('td', {}, e.email));
            tr.appendChild(Utils.el('td', {}, Utils.date(e.join_date || e.joinDate)));
            tr.appendChild(Utils.el('td', {}, Utils.money(e.salary)));
            tr.appendChild(Utils.el('td', {}, badge(e.status === 'Active' ? 'success' : e.status === 'On Leave' ? 'warning' : 'info', e.status)));
            const acts = Utils.el('td', {});
            const aw = Utils.el('div', { class: 'm-table__actions' });
            aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--ghost m-btn--icon', title: 'View', onclick: () => openEmployee(e), html: Icons.get('eye', 14) }));
            aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--ghost m-btn--icon', title: 'Edit', onclick: () => Utils.toast('Edit drawer opens inline.', 'info'), html: Icons.get('edit', 14) }));
            acts.appendChild(aw);
            tr.appendChild(acts);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    function attendanceTable() {
        const wrap = Utils.el('div');
        const filt = Utils.el('div', { class: 'miseso-row m-mb-3' });
        const dateInput = Utils.el('input', { class: 'm-input et-gr-datepicker', style: { maxWidth: '220px' }, id: 'att-date' });
        filt.appendChild(Utils.el('div', { class: 'm-field__label' }, 'Date:'));
        filt.appendChild(dateInput);
        wrap.appendChild(filt);

        const today = Utils.dateOnlyIso();
        const todayRecs = attend.filter(a => a.date === today);

        const k = Utils.el('div', { class: 'miseso-grid miseso-grid-4 m-mb-3' });
        k.appendChild(App.kpi({ label: 'Present', value: todayRecs.filter(r => r.status === 'Present').length, icon: 'check' }));
        k.appendChild(App.kpi({ label: 'Late',    value: todayRecs.filter(r => r.status === 'Late').length,    icon: 'warning' }));
        k.appendChild(App.kpi({ label: 'Absent',  value: 0, icon: 'x' }));
        k.appendChild(App.kpi({ label: 'Hours logged', value: '38h', icon: 'clock' }));
        wrap.appendChild(k);

        const table = Utils.el('table', { class: 'm-table m-table--clean m-table--compact' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Employee'), th('Department'), th('In'), th('Out'), th('Hours'), th('Status')
        )));
        const tbody = Utils.el('tbody');
        if (!todayRecs.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 6 }, Utils.el('div', { class: 'm-empty' }, 'No attendance for today.')))); }
        todayRecs.forEach(r => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', {}, r.name));
            tr.appendChild(Utils.el('td', {}, r.dept));
            tr.appendChild(Utils.el('td', { class: 'miseso-mono' }, r.time_in || r.in || ''));
            tr.appendChild(Utils.el('td', { class: 'miseso-mono' }, r.time_out || r.out || ''));
            let hours = '—';
            if (r.time_in && r.time_out) {
                const ti = (r.time_in || '').split(':');
                const to = (r.time_out || '').split(':');
                if (ti.length === 2 && to.length === 2) {
                    const inM = parseInt(ti[0])*60 + parseInt(ti[1]);
                    const outM = parseInt(to[0])*60 + parseInt(to[1]);
                    hours = ((outM - inM) / 60).toFixed(1) + 'h';
                }
            }
            tr.appendChild(Utils.el('td', {}, hours));
            tr.appendChild(Utils.el('td', {}, badge(r.status === 'Present' ? 'success' : 'warning', r.status)));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);

        setTimeout(() => EtGrDatePicker.init('#att-date', { defaultCalendar: 'ET' }), 50);
        return wrap;
    }

    function leaveTable() {
        const wrap = Utils.el('div');
        const head = Utils.el('div', { class: 'miseso-row m-mb-3' });
        head.appendChild(Utils.el('div', { class: 'm-field__label' }, `${leave.length} requests — 2 awaiting approval`));
        head.appendChild(Utils.el('div', { class: 'miseso-spacer' }));
        head.appendChild(App.btn({ label: 'Request leave', icon: 'plus', kind: 'gold', size: 'sm', onClick: openNewLeave }));
        wrap.appendChild(head);

        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Employee'), th('Type'), th('From'), th('To'), th('Days'), th('Reason'), th('Status'), th('')
        )));
        const tbody = Utils.el('tbody');
        if (!leave.length) { tbody.appendChild(Utils.el('tr', {}, Utils.el('td', { colspan: 8 }, Utils.el('div', { class: 'm-empty' }, 'No leave requests.')))); }
        leave.forEach(l => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', {}, l.emp_name || l.emp));
            tr.appendChild(Utils.el('td', {}, badge('info', l.type)));
            tr.appendChild(Utils.el('td', {}, Utils.date(l.date_from || l.from)));
            tr.appendChild(Utils.el('td', {}, Utils.date(l.date_to || l.to)));
            tr.appendChild(Utils.el('td', {}, l.days));
            tr.appendChild(Utils.el('td', { class: 'miseso-muted' }, l.reason));
            tr.appendChild(Utils.el('td', {}, badge(l.status === 'Approved' ? 'success' : l.status === 'Pending' ? 'warning' : 'danger', l.status)));
            const acts = Utils.el('td', {});
            if (l.status === 'Pending') {
                const aw = Utils.el('div', { class: 'm-table__actions' });
                aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--gold m-btn--sm', onclick: () => approveLeave(l.id, 'Approved'), html: Icons.get('check', 12) + ' Approve' }));
                aw.appendChild(Utils.el('button', { class: 'm-btn m-btn--danger m-btn--sm', onclick: () => approveLeave(l.id, 'Rejected'), html: Icons.get('x', 12) + ' Reject' }));
                acts.appendChild(aw);
            }
            tr.appendChild(acts);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    async function approveLeave(id, status) {
        await DataStore.update('leave', id, { status });
        const l = leave.find(x => x.id === id);
        if (l) l.status = status;
        Utils.toast(`Leave request ${status.toLowerCase()}.`, status === 'Approved' ? 'success' : 'info');
        paintBody();
    }

    function performanceTable() {
        const wrap = Utils.el('div');
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Employee'), th('Department'), th('Attendance %'), th('Tasks Done'), th('Quality'), th('Overall'), th('Last review')
        )));
        const tbody = Utils.el('tbody');
        employees.forEach((e, i) => {
            const att = (90 + (i % 8)).toFixed(0);
            const tasks = 35 + (i * 3) % 30;
            const quality = (3.5 + (i % 5) * 0.3).toFixed(1);
            const overall = ((parseFloat(att) + tasks + parseFloat(quality) * 14) / 3).toFixed(0);
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', {}, e.name));
            tr.appendChild(Utils.el('td', {}, e.dept));
            tr.appendChild(Utils.el('td', {}, att + '%'));
            tr.appendChild(Utils.el('td', {}, tasks));
            tr.appendChild(Utils.el('td', {}, '★ ' + quality));
            tr.appendChild(Utils.el('td', {}, badge(overall > 85 ? 'success' : overall > 75 ? 'gold' : 'warning', overall + '/100')));
            tr.appendChild(Utils.el('td', { class: 'miseso-muted' }, 'Q1 2026'));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    function recruitmentTable() {
        const wrap = Utils.el('div');
        const list = [
            { role: 'Senior Interior Designer', dept: 'Design',       status: 'Interviewing', applicants: 12 },
            { role: 'Procurement Officer',      dept: 'Procurement',  status: 'Shortlisted',  applicants:  8 },
            { role: 'BOQ Engineer',             dept: 'BOQ',          status: 'New',          applicants: 23 },
        ];
        const table = Utils.el('table', { class: 'm-table m-table--clean' });
        table.appendChild(Utils.el('thead', {}, Utils.el('tr', {},
            th('Role'), th('Department'), th('Applicants'), th('Stage'), th('Hiring manager'), th('')
        )));
        const tbody = Utils.el('tbody');
        list.forEach(j => {
            const tr = Utils.el('tr');
            tr.appendChild(Utils.el('td', { class: 'row-title' }, j.role));
            tr.appendChild(Utils.el('td', {}, j.dept));
            tr.appendChild(Utils.el('td', {}, String(j.applicants)));
            tr.appendChild(Utils.el('td', {}, badge(j.status === 'New' ? 'info' : j.status === 'Shortlisted' ? 'gold' : 'success', j.status)));
            tr.appendChild(Utils.el('td', { class: 'miseso-muted' }, 'Henok Tadesse'));
            const acts = Utils.el('td', {});
            acts.appendChild(App.btn({ label: 'View pipeline', kind: 'ghost', size: 'sm' }));
            tr.appendChild(acts);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    function openEmployee(e) {
        const body = Utils.el('div');
        body.innerHTML = `
            <div style="display:flex; gap:16px; align-items:center; margin-bottom: 16px;">
                <div class="miseso-avatar" style="background:${Utils.avatarColor(e.name)}; width:64px; height:64px; font-size:22px;">${Utils.avatarInitials(e.name)}</div>
                <div>
                    <h3 style="margin:0;">${e.name}</h3>
                    <div class="miseso-muted">${(e.role || '').toUpperCase()} · ${e.dept || ''}</div>
                </div>
            </div>
            <div class="miseso-grid" style="grid-template-columns: 1fr 1fr; gap: 12px;">
                <div><b>Phone</b><div class="miseso-muted">${e.phone || ''}</div></div>
                <div><b>Email</b><div class="miseso-muted">${e.email || ''}</div></div>
                <div><b>Joined</b><div class="miseso-muted">${Utils.date(e.join_date || e.joinDate)}</div></div>
                <div><b>Salary</b><div class="miseso-muted">${Utils.money(e.salary)}/mo</div></div>
                <div><b>Status</b><div>${badge(e.status === 'Active' ? 'success' : 'warning', e.status)}</div></div>
            </div>
        `;
        Utils.openModal({
            title: 'Employee profile',
            body,
            footer: [
                App.btn({ label: 'Close', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Open full record', icon: 'arrow-right', kind: 'gold' }),
            ]
        });
    }

    function openNewEmployee() {
        const body = Utils.el('div', { html: `
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Full name <span class="req">*</span></label><input class="m-input" id="ne-name" /></div>
                <div class="m-field"><label class="m-field__label">Role</label>
                    <select class="m-select" id="ne-role">
                        ${Object.values(Permissions.ROLES).map(r => `<option value="${r.id}">${r.name}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Department</label>
                    <select class="m-select" id="ne-dept">
                        <option>Executive</option><option>Operations</option><option>Project</option>
                        <option>HR</option><option>Finance</option><option>BOQ</option>
                        <option>Design</option><option>Procurement</option><option>Tender</option>
                        <option>Site</option><option>Logistics</option><option>Admin</option>
                        <option>Marketing</option>
                    </select>
                </div>
                <div class="m-field"><label class="m-field__label">Phone</label><input class="m-input" id="ne-phone" placeholder="+251 ..." /></div>
            </div>
            <div class="m-field--row">
                <div class="m-field"><label class="m-field__label">Email</label><input class="m-input" id="ne-email" type="email" /></div>
                <div class="m-field"><label class="m-field__label">Salary (ETB/mo)</label><input class="m-input" id="ne-salary" type="number" /></div>
            </div>
            <div class="m-field"><label class="m-field__label">Join date</label><input class="m-input et-gr-datepicker" id="ne-join" /></div>
        ` });
        Utils.openModal({
            title: 'Add new employee',
            size: 'lg',
            body,
            footer: [
                App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Save employee', icon: 'check', kind: 'gold', onClick: async () => {
                    const name = body.querySelector('#ne-name').value.trim();
                    if (!name) { Utils.toast('Name is required.', 'danger'); return; }
                    const payload = {
                        id: 'EMP-' + Date.now(),
                        name,
                        role: body.querySelector('#ne-role').value,
                        dept: body.querySelector('#ne-dept').value,
                        phone: body.querySelector('#ne-phone').value,
                        email: body.querySelector('#ne-email').value,
                        salary: parseInt(body.querySelector('#ne-salary').value || 0),
                        join_date: Utils.etDate('#ne-join') || Utils.dateOnlyIso(),
                        status: 'Active',
                    };
                    const res = await DataStore.create('employees', payload);
                    Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : `${name} added to the team.`, res.status === 'offline' ? 'warning' : 'success');
                    Utils.closeModal();
                    init();
                }})
            ]
        });
        setTimeout(() => EtGrDatePicker.init('#ne-join', { defaultCalendar: 'ET' }), 50);
    }

    function openNewLeave() {
        const body = Utils.el('div', { html: `
            <div class="m-field"><label class="m-field__label">Employee</label>
                <select class="m-select" id="lv-emp">${employees.map(e => `<option>${e.name}</option>`).join('')}</select>
            </div>
            <div class="m-field--row-3">
                <div class="m-field"><label class="m-field__label">Type</label>
                    <select class="m-select" id="lv-type"><option>Annual</option><option>Sick</option><option>Unpaid</option><option>Maternity</option></select>
                </div>
                <div class="m-field"><label class="m-field__label">From</label><input class="m-input et-gr-datepicker" id="lv-from" /></div>
                <div class="m-field"><label class="m-field__label">To</label><input class="m-input et-gr-datepicker" id="lv-to" /></div>
            </div>
            <div class="m-field"><label class="m-field__label">Reason</label><textarea class="m-textarea" id="lv-reason"></textarea></div>
        ` });
        Utils.openModal({
            title: 'Request leave',
            body,
            footer: [
                App.btn({ label: 'Cancel', kind: 'ghost', onClick: Utils.closeModal }),
                App.btn({ label: 'Submit request', icon: 'check', kind: 'gold', onClick: async () => {
                    const payload = {
                        id: 'LV-' + Date.now(),
                        emp_name: body.querySelector('#lv-emp').value,
                        type: body.querySelector('#lv-type').value,
                        date_from: Utils.etDate('#lv-from') || Utils.dateOnlyIso(),
                        date_to:   Utils.etDate('#lv-to')   || Utils.dateOnlyIso(),
                        days: 1,
                        reason: body.querySelector('#lv-reason').value,
                        status: 'Pending',
                    };
                    const res = await DataStore.create('leave', payload);
                    Utils.toast(res.status === 'offline' ? 'Saved locally (API offline).' : 'Leave request submitted.', res.status === 'offline' ? 'warning' : 'success');
                    Utils.closeModal();
                    init();
                }})
            ]
        });
        setTimeout(() => {
            EtGrDatePicker.init('#lv-from', { defaultCalendar: 'ET' });
            EtGrDatePicker.init('#lv-to',   { defaultCalendar: 'ET' });
        }, 50);
    }

    paintTabs();
    paintBody();
}

init();
