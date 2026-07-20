/* ============================================================
   DroosOnline – App Bootstrap & Router (main.js)
   ============================================================ */

// ─── Toast Notification System ───────────────────────────────
const Toast = (() => {
    const ICONS = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️',
    };

    function show(message, type = 'info', duration = 4000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
      <span class="toast-icon">${ICONS[type] || ICONS.info}</span>
      <span class="toast-message">${message}</span>
    `;

        container.appendChild(toast);

        // Auto-remove
        setTimeout(() => {
            toast.classList.add('removing');
            toast.addEventListener('animationend', () => toast.remove());
        }, duration);
    }

    return { show };
})();

// ─── Simple Hash Router ───────────────────────────────────────
const Router = (() => {
    const routes = {};

    function register(name, handler) {
        routes[name] = handler;
    }

    function navigate(name, params = {}) {
        const hash = params && Object.keys(params).length
            ? `#${name}?${new URLSearchParams(params).toString()}`
            : `#${name}`;
        window.location.hash = hash;
    }

    function getParams() {
        const hash = window.location.hash.slice(1);
        const [, queryStr] = hash.split('?');
        if (!queryStr) return {};
        return Object.fromEntries(new URLSearchParams(queryStr));
    }

    function getCurrentRoute() {
        const hash = window.location.hash.slice(1);
        return hash.split('?')[0] || 'home';
    }

    async function resolve() {
        const route = getCurrentRoute();
        const params = getParams();
        const handler = routes[route] || routes['404'];

        const app = document.getElementById('app');
        if (!app) return;

        // Show loading spinner
        app.innerHTML = `<div class="hero-placeholder"><div class="loader-ring"></div></div>`;

        if (handler) {
            await handler(params);
        } else {
            app.innerHTML = `
        <div class="empty-state section">
          <div class="empty-icon">🔍</div>
          <h3>Page Not Found</h3>
          <p>The page you're looking for doesn't exist.</p>
          <br>
          <button class="btn btn-primary" onclick="Router.navigate('home')">Go Home</button>
        </div>
      `;
        }

        // Re-render navbar to reflect auth state
        if (window.renderNavbar) renderNavbar();

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

   
    window.addEventListener('hashchange', () => {
       
        if (window._lessonNavigating) return;

        const route = getCurrentRoute();
        const current = document.querySelector('.lesson-page');
        if (route === 'lesson' && current) return;

        resolve();
    });

    return { register, navigate, getParams, getCurrentRoute, resolve };
})();


// ─── Render Helpers ───────────────────────────────────────────

/** Set the #app content */
function setPage(html) {
    document.getElementById('app').innerHTML = html;
}

/** Placeholder pages (will be replaced in later steps) */
function renderPlaceholderPage(title, icon = '🚧') {
    setPage(`
    <div class="empty-state section">
      <div class="empty-icon">${icon}</div>
      <h3>${title}</h3>
      <p>This page is coming soon.</p>
    </div>
  `);
}

// ─── Route Definitions (stubs – filled per step) ─────────────

Router.register('home', () => renderHomePage());
Router.register('login', () => renderLoginPage());
Router.register('register', () => renderRegisterPage());
Router.register('courses', (p) => renderCoursesPage(p));
Router.register('course', (p) => renderCourseDetailPage(p));
Router.register('about', () => renderAboutPage());
Router.register('contact', () => renderContactPage());
Router.register('lesson', (p) => renderLessonPage(p));
Router.register('quiz', (p) => renderQuizPage(p));

Router.register('teacher', () => renderTeacherPage());


Router.register('dashboard', async () => {
    const role = Auth.getUserRole();
    if (role === 'teacher') return renderTeacherPage();
    if (role === 'admin') return renderAdminDashboardPage();
    return renderDashboardPage();
});
Router.register('forgot-password', () => renderForgotPasswordPage());


Router.register('enrollments', () => renderMyCoursesPage());

//Router.register('admin', () => renderAdminDashboardPage());
Router.register('404', () => renderPlaceholderPage('404 – Not Found', '🔍'));

// ─── App Init ─────────────────────────────────────────────────

async function initApp() {
    await Auth.init();
    if (window.renderNavbar) renderNavbar();

    const role = Auth.getUserRole();
    const route = Router.getCurrentRoute();

    if (route === 'dashboard') {
        if (role === 'teacher') {
            await renderTeacherPage(); 
        } else if (role === 'admin') {
            await renderAdminDashboardPage();
        } else {
            await renderDashboardPage();
        }
    } else {
        await Router.resolve();
    }
}




// Start when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

// ─── Expose globals ───────────────────────────────────────────
window.Toast = Toast;
window.Router = Router;
window.setPage = setPage;
