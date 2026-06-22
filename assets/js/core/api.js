/**
 * MISESO ERP - FRONTEND API CLIENT
 * Handles asynchronous HTTP transactions with the PHP backend
 */
const API = (function () {
    // Detect environment-specific directory depth relatively
    const isSubfolder = window.location.pathname.includes('/pages/');
    const apiRoot = isSubfolder ? '../../backend/php/api/' : './backend/php/api/';

    /**
     * Executes standard secure HTTP transactions
     */
    async function request(endpoint, options = {}) {
        const url = `${apiRoot}${endpoint}`;
        
        // Define default headers
        const defaultHeaders = {
            'Content-Type': 'application/json'
        };

        // Attach current session email if user is authenticated
        const session = sessionStorage.getItem('auth.session') || localStorage.getItem('auth.session');
        if (session) {
            const parsedSession = JSON.parse(session);
            defaultHeaders['X-User-Email'] = parsedSession.email;
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            }
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP transaction error: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error(`[API Error] Transaction failed on endpoint: ${endpoint}`, error);
            throw error;
        }
    }

    function get(endpoint) {
        return request(endpoint, { method: 'GET' });
    }

    function post(endpoint, body) {
        return request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    }

    function put(endpoint, body) {
        return request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    }

    function del(endpoint) {
        return request(endpoint, { method: 'DELETE' });
    }

    return { get, post, put, delete: del };
})();