/* ============================================================
   DroosOnline – Auth State Manager (auth.js)
   Manages user session, role checks, and auth events
   ============================================================ */
function parseToken(token) {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch {
        return null;
    }
}
const Auth = (() => {
    let _user = null;  

    // ── State ──────────────────────────────────────────────────
    function getUser() { return _user; }
    function isLoggedIn() { return !!_user && TokenStore.exists(); }



   function getUserRole() {

    if (!_user) return null;
    const roleClaim = _user["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    return roleClaim?.toLowerCase() || _user?.role?.toLowerCase() || null;
   }

    

    function isTeacher() { return getUserRole() === 'teacher'; }
    function isStudent() { return getUserRole() === 'student'; }
    function isAdmin() { return getUserRole() === 'admin'; }

    // ── Session Bootstrap ─────────────────────────────────────
    /**
     * Called on app init. If token exists, fetches /me and
     * caches the user. Returns the user object or null.
     */
    async function init() {
        if (!TokenStore.exists()) return null;
        try {
            const tokenPayload = parseToken(TokenStore.get());
            const role = tokenPayload?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

            
            try {
                const profile = await AuthAPI.me();
                _user = { ...profile, role };
            } catch {
               
                _user = { ...tokenPayload, role };
            }

            window.dispatchEvent(new CustomEvent('auth:ready', { detail: _user }));
            return _user;
        } catch {
            TokenStore.remove();
            _user = null;
            return null;
        }
    }

    async function login(email, password) {
        const data = await AuthAPI.login({ email, password });
        if (data?.token) {
            TokenStore.set(data.token);
        }

        const tokenPayload = parseToken(TokenStore.get());
        const role = tokenPayload?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

        try {
            const profile = await AuthAPI.me();
            _user = { ...profile, role };
        } catch {
            _user = { ...tokenPayload, role };
        }

        window.dispatchEvent(new CustomEvent('auth:login', { detail: _user }));
        return _user;
    }

    function getUserRole() {
        if (!_user) return null;
        
        return _user.role?.toLowerCase() || null;
    }





    // ── Register ──────────────────────────────────────────────
    async function register(payload) {
        const data = await AuthAPI.register(payload);
        return data;
    }

    // ── Logout ────────────────────────────────────────────────
    function logout() {
        TokenStore.remove();
        _user = null;
        window.dispatchEvent(new CustomEvent('auth:logout'));
    }

    // ── Guard ─────────────────────────────────────────────────
    /**
     * Redirects to login if user is not authenticated.
     * Optionally checks for a specific role.
     */
    function requireAuth(role = null) {
        if (!isLoggedIn()) {
            Router.navigate('login');
            return false;
        }
        if (role && getUserRole() !== role) {
            Toast.show('Access denied.', 'error');
            Router.navigate('home');
            return false;
        }
        return true;
    }

    // ── Get initials for avatar ────────────────────────────────
    function getInitials() {
        if (!_user?.fullName) return '?';
        return _user.fullName
            .split(' ')
            .map(n => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    }

    // Listen for forced logout (401 from api.js)
    window.addEventListener('auth:logout', () => {
        _user = null;
    });

    return {
        init,
        login,
        register,
        logout,
        getUser,
        isLoggedIn,
        getUserRole,
        isTeacher,
        isStudent,
        isAdmin,
        requireAuth,
        getInitials,
    };
})();

window.Auth = Auth;