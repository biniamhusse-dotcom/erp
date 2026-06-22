/**
 * MISESO ERP - FRONTEND DATA STORE
 * API-first with localStorage fallback.
 *
 *   const projects = await DataStore.list('projects');
 *   const inv      = await DataStore.list('invoices', { status: 'Overdue' });
 *   await DataStore.create('invoices', { id, project_id, amount, ... });
 *   await DataStore.update('invoices', id, { status: 'Paid' });
 *   await DataStore.delete('invoices', id);
 *
 * Returns a promise that resolves to an array (for list) or object (for mutations).
 * On API failure it falls back to the localStorage cache so the UI never breaks.
 */
const DataStore = (function () {
    const _cache = {}; // { resource: { data, ts } }
    const TTL = 30 * 1000; // 30s in-memory cache

    function lsKey(resource) { return 'miseso.cache.' + resource; }

    function readLocalCache(resource) {
        try {
            const raw = localStorage.getItem(lsKey(resource));
            return raw ? JSON.parse(raw) : [];
        } catch (e) { return []; }
    }

    function writeLocalCache(resource, data) {
        try { localStorage.setItem(lsKey(resource), JSON.stringify(data)); }
        catch (e) { /* quota or disabled — ignore */ }
    }

    function fresh(resource) {
        const c = _cache[resource];
        return c && (Date.now() - c.ts) < TTL ? c.data : null;
    }

    /**
     * GET a list of rows.
     * @param {string} resource - 'projects' | 'invoices' | 'employees' | ...
     * @param {object} [filters] - optional WHERE-col=val filters
     * @param {boolean} [force] - bypass in-memory cache
     */
    async function list(resource, filters = {}, force = false) {
        if (!force) {
            const c = fresh(resource);
            if (c) return c;
        }
        const qs = new URLSearchParams({ resource, ...filters }).toString();
        try {
            const data = await API.get('data.php?' + qs);
            const arr = (data && data.data) || [];
            _cache[resource] = { data: arr, ts: Date.now() };
            writeLocalCache(resource, arr);
            return arr;
        } catch (e) {
            console.warn(`[DataStore] API failed for ${resource}, using localStorage cache.`, e);
            return readLocalCache(resource);
        }
    }

    /**
     * POST — insert a row.
     * @returns {Promise<{status, id, message}>}
     */
    async function create(resource, payload) {
        try {
            const res = await API.post('data.php?resource=' + resource, payload);
            invalidate(resource);
            return res;
        } catch (e) {
            console.error(`[DataStore] create(${resource}) API failed:`, e && e.message, '\nPayload:', payload);
            // Don't silently fallback to local storage if we got a structured 4xx/5xx —
            // that hides bugs (e.g. missing NOT NULL columns) from the developer.
            if (e && e.message && /HTTP\s+[45]\d\d/.test(e.message)) {
                return { status: 'error', message: e.message };
            }
            const arr = readLocalCache(resource);
            arr.unshift(payload);
            writeLocalCache(resource, arr);
            invalidate(resource);
            return { status: 'offline', id: payload.id, message: 'Saved locally (API offline).' };
        }
    }

    /**
     * PUT — update a row.
     */
    async function update(resource, id, payload) {
        try {
            const res = await API.put('data.php?resource=' + resource + '&id=' + encodeURIComponent(id), payload);
            invalidate(resource);
            return res;
        } catch (e) {
            console.error(`[DataStore] update(${resource}/${id}) API failed:`, e && e.message, '\nPayload:', payload);
            if (e && e.message && /HTTP\s+[45]\d\d/.test(e.message)) {
                return { status: 'error', message: e.message };
            }
            const arr = readLocalCache(resource);
            const idx = arr.findIndex(x => x.id === id);
            if (idx >= 0) { arr[idx] = { ...arr[idx], ...payload }; writeLocalCache(resource, arr); }
            invalidate(resource);
            return { status: 'offline', message: 'Updated locally.' };
        }
    }

    /**
     * DELETE — remove a row.
     */
    async function remove(resource, id) {
        try {
            const res = await API.delete('data.php?resource=' + resource + '&id=' + encodeURIComponent(id));
            invalidate(resource);
            return res;
        } catch (e) {
            const arr = readLocalCache(resource).filter(x => x.id !== id);
            writeLocalCache(resource, arr);
            invalidate(resource);
            return { status: 'offline', message: 'Removed locally.' };
        }
    }

    function invalidate(resource) {
        if (resource) delete _cache[resource];
        else Object.keys(_cache).forEach(k => delete _cache[k]);
    }

    /**
     * Load multiple resources in parallel.
     *   const { projects, invoices } = await DataStore.loadAll(['projects', 'invoices']);
     */
    async function loadAll(resources) {
        const results = await Promise.all(resources.map(r => list(r)));
        const out = {};
        resources.forEach((r, i) => { out[r] = results[i]; });
        return out;
    }

    return { list, create, update, remove, invalidate, loadAll };
})();
