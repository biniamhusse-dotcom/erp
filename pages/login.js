/* ============================================================
   MISESO — LOGIN CONTROLLER (DATABASE-AWARE)
   ============================================================ */
const M = Utils; 
Seed.run();

// Inject dynamic icon marks
document.getElementById('toggle-pw-icon').innerHTML = Icons.get('eye', 14);
document.getElementById('sign-in-icon').innerHTML = Icons.get('arrow-right', 14);

// Render the grid selector for roles
const grid = document.getElementById('role-grid');
const roleInput = document.getElementById('role-input');
const ROLE_ORDER = [
    'ceo','g_manager','o_manager','p_manager','ex_assistant',
    'hr','finance','boq','measurement','designer',
    'procurement','purchaser','tender','site_super','site_coord',
    'driver','reception','it_admin','marketer','client'
];

ROLE_ORDER.forEach(rid => {
    const r = Permissions.ROLES[rid];
    if (r) {
        const card = Utils.el('div', {
            class: 'role-card',
            'data-role': rid,
            onclick: () => selectRole(rid)
        },
            Utils.el('div', { class: 'role-icon' }, r.icon),
            Utils.el('div', { class: 'role-name' }, r.short),
            Utils.el('div', { class: 'role-group' }, r.group)
        );
        grid.appendChild(card);
    }
});

function selectRole(rid) {
    roleInput.value = rid;
    Utils.$$('.role-card').forEach(c => c.classList.toggle('is-selected', c.dataset.role === rid));

    const u = (Storage.get('users', []) || []).find(x => x.role === rid);
    const pw = document.getElementById('password-input');
    const em = document.getElementById('email-input');
    if (u) {
        if (pw) pw.placeholder = `Password for ${u.name}`;
        if (em && !em.dataset.touched) em.value = u.email;
    }
}

// Mark the email field as user-edited so role-selection no longer overwrites it
document.getElementById('email-input').addEventListener('input', e => {
    e.target.dataset.touched = e.target.value ? '1' : '';
});

// Pre-select CEO role
selectRole('ceo');

// Password visibility toggle
document.getElementById('toggle-pw').addEventListener('click', () => {
    const pw = document.getElementById('password-input');
    const isText = pw.type === 'text';
    pw.type = isText ? 'password' : 'text';
    document.getElementById('toggle-pw-icon').innerHTML = Icons.get(isText ? 'eye' : 'lock', 14);
});

// Dynamic form submission with server/local fallback
document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const role = roleInput.value;
    const emailValue = document.getElementById('email-input').value.trim();
    const pw = document.getElementById('password-input').value;

    if (!role) { Utils.toast('Please select a role.', 'danger'); return; }
    if (!emailValue) { Utils.toast('Please enter your email.', 'danger'); return; }
    if (!pw) { Utils.toast('Please enter the password.', 'danger'); return; }

    const btn = document.getElementById('sign-in-btn');
    const form = document.getElementById('login-form');
    btn.disabled = true;
    btn.querySelector('span:last-child').textContent = 'Connecting...';

    try {
        // Attempt database authentication via PHP API
        const response = await API.post('login.php', { email: emailValue, password: pw });
        
        if (response.status === 'success') {
            Storage.set('auth.session', response.session);
            Utils.toast(`Welcome, ${response.session.name}! (Connected)`, 'success');
            setTimeout(() => {
                window.location.href = role === 'client' ? 'pages/client-portal.html' : 'dashboard.html';
            }, 500);
        } else {
            throw new Error(response.message || 'Verification failed.');
        }
    } catch (networkError) {
        console.warn("[Session Offline] Falling back to pre-seeded localStorage validation.");
        
        // Local fallback logic
        const localSession = Auth.login(role, pw);
        if (!localSession.ok) {
            form.classList.add('is-shake');
            setTimeout(() => form.classList.remove('is-shake'), 400);
            Utils.toast(localSession.error, 'danger');
            btn.disabled = false;
            btn.querySelector('span:last-child').textContent = 'Sign in to MISESO';
        } else {
            Utils.toast(`Welcome, ${localSession.session.name}! (Local)`, 'success');
            setTimeout(() => {
                window.location.href = role === 'client' ? 'pages/client-portal.html' : 'dashboard.html';
            }, 500);
        }
    }
});

// Double click shortcut for demo
grid.addEventListener('dblclick', e => {
    const card = e.target.closest('.role-card');
    if (!card) return;
    document.getElementById('password-input').value = 'demo1234';
    const em = document.getElementById('email-input');
    if (em) { em.value = em.value || 'ceo@miseso.et'; em.dataset.touched = '1'; }
    Utils.toast('Demo credentials auto-filled.', 'info');
});

// Initialize Datepicker pill
EtGrDatePicker.init('#login-date-input', { defaultCalendar: 'ET', timePicker: false });

// Inject email icon
const emailIcon = document.getElementById('email-icon');
if (emailIcon) emailIcon.innerHTML = Icons.get('mail', 14);