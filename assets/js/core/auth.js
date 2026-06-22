/* ============================================================
   MISESO  —  AUTH
   Simple role-based session in localStorage.
   Demo credentials are pre-seeded for every role in seed.js.
   ============================================================ */
const Auth = (function () {
    const SESSION_KEY = 'auth.session';

    const current = Storage.get(SESSION_KEY, null);

    function login(roleId, password) {
        const users = Storage.get('users', []);
        const user = users.find(u => u.role === roleId && u.password === password);
        if (!user) return { ok: false, error: 'Invalid credentials for selected role.' };
        if (user.disabled) return { ok: false, error: 'This account is disabled. Contact IT Admin.' };
        const session = {
            id: user.id,
            name: user.name,
            role: user.role,
            email: user.email,
            avatar: user.avatar,
            loggedInAt: new Date().toISOString(),
        };
        Storage.set(SESSION_KEY, session);
        return { ok: true, session };
    }

    function logout() {
        Storage.remove(SESSION_KEY);
        // Correctly resolves redirect to root index.html from any directory level
        const isSubfolder = window.location.pathname.includes('/pages/');
        window.location.href = isSubfolder ? '../index.html' : 'index.html';
    }

    function require() {
        const s = Storage.get(SESSION_KEY, null);
        if (!s) { 
            const isSubfolder = window.location.pathname.includes('/pages/');
            window.location.href = isSubfolder ? '../index.html' : 'index.html'; 
            return null; 
        }
        return s;
    }

    function currentUser() { return Storage.get(SESSION_KEY, null); }

    return { login, logout, require, currentUser };
})();