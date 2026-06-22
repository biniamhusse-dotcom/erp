/* ============================================================
   MISESO  —  STORAGE  (localStorage adapter)
   All module persistence goes through here.  Falls back to an
   in-memory object if localStorage is unavailable (e.g. file://).
   ============================================================ */
const Storage = (function () {
    const PREFIX = 'miseso.v1.';
    const memFallback = {};
    let useFallback = false;

    try {
        const t = '__miseso_test__';
        localStorage.setItem(t, '1');
        localStorage.removeItem(t);
    } catch (e) {
        useFallback = true;
        console.warn('localStorage unavailable, using in-memory storage.');
    }

    function key(k) { return PREFIX + k; }

    function get(k, fallback) {
        try {
            const raw = useFallback ? memFallback[key(k)] : localStorage.getItem(key(k));
            if (raw == null) return fallback;
            return JSON.parse(raw);
        } catch (e) {
            return fallback;
        }
    }
    function set(k, v) {
        try {
            const s = JSON.stringify(v);
            if (useFallback) memFallback[key(k)] = s;
            else localStorage.setItem(key(k), s);
            return true;
        } catch (e) {
            console.error('Storage.set failed for', k, e);
            return false;
        }
    }
    function remove(k) {
        try {
            if (useFallback) delete memFallback[key(k)];
            else localStorage.removeItem(key(k));
        } catch (e) {}
    }
    function clearAll() {
        try {
            if (useFallback) {
                Object.keys(memFallback).forEach(k => { if (k.startsWith(PREFIX)) delete memFallback[k]; });
            } else {
                Object.keys(localStorage).forEach(k => { if (k.startsWith(PREFIX)) localStorage.removeItem(k); });
            }
        } catch (e) {}
    }

    return { get, set, remove, clearAll, PREFIX };
})();