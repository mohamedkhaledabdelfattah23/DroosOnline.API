/* ============================================================
   DroosOnline – Navbar Component (navbar.js)
   ============================================================ */

function renderNavbar() {
  const root = document.getElementById('navbar-root');
  if (!root) return;

  const user = Auth.getUser();
  const isLoggedIn = Auth.isLoggedIn();
  const role = Auth.getUserRole();
  const initials = Auth.getInitials();
  const currentRoute = Router.getCurrentRoute();

  // Build nav link helper
  const navLink = (label, route, icon) => `
    <a class="navbar__link ${currentRoute === route ? 'active' : ''}"
       onclick="Router.navigate('${route}')" role="button">
      ${label}
    </a>`;

  // Auth buttons vs user menu
  const authSection = isLoggedIn
    ? `
  <div class="navbar__user" id="navbar-user-menu">
    <button class="navbar__user-btn" id="navbar-user-btn"
            aria-expanded="false" aria-haspopup="true">
      <div class="avatar avatar-sm">${initials}</div>
      <span class="navbar__user-name">${user?.fullName?.split(' ')[0] || 'Account'}</span>
      <span class="navbar__user-chevron">▼</span>
    </button>

    <div class="navbar__dropdown" id="navbar-dropdown" role="menu">
      <div class="navbar__dropdown-header">
        <div class="navbar__dropdown-name">${user?.fullName || 'User'}</div>
        <div class="navbar__dropdown-role">${role || 'student'}</div>
      </div>

      <button class="navbar__dropdown-item"
              onclick="Router.navigate('dashboard'); closeUserMenu()">
        <span>📊</span><span>Dashboard</span>
      </button>



      <!-- My Courses: للتيتشر يجيب كورساته، للطالب كورساته -->
      <button class="navbar__dropdown-item"
              onclick="${role === 'teacher'
      ? "Router.navigate('teacher'); closeUserMenu()"
      : "Router.navigate('enrollments'); closeUserMenu()"}">
        <span>🎓</span><span>My Courses</span>
      </button>

      <div class="navbar__dropdown-divider"></div>

      <button class="navbar__dropdown-item danger" onclick="handleLogout()">
        <span>🚪</span><span>Log Out</span>
      </button>
    </div>
  </div>`
    : `
  <button class="btn btn-secondary btn-sm"
          onclick="Router.navigate('login')">Log In</button>
  <button class="btn btn-primary btn-sm"
          onclick="Router.navigate('register')">Get Started</button>`;

  // Mobile menu auth section
  const mobileAuth = isLoggedIn
    ? `
  <div class="navbar__mobile-divider"></div>
  <div style="padding: var(--space-2) var(--space-4); display:flex; align-items:center; gap:var(--space-3);">
    <div class="avatar">${initials}</div>
    <div>
      <div style="font-weight:600; font-size:var(--text-sm);">${user?.fullName || 'User'}</div>
      <div style="font-size:var(--text-xs); color:var(--color-text-muted); text-transform:capitalize;">${role || 'student'}</div>
    </div>
  </div>
  <a class="navbar__mobile-link" onclick="Router.navigate('dashboard'); closeMobileMenu()">
    <span>📊</span> Dashboard
  </a>
  <a class="navbar__mobile-link" onclick="${role === 'teacher'
      ? "Router.navigate('teacher'); closeMobileMenu()"
      : "Router.navigate('enrollments'); closeMobileMenu()"}">
    <span>🎓</span> My Courses
  </a>
 
  <div class="navbar__mobile-divider"></div>
  <button class="btn btn-danger" style="margin:var(--space-2) var(--space-4);"
          onclick="handleLogout()">🚪 Log Out</button>`
    : `
  <div class="navbar__mobile-actions">
    <button class="btn btn-outline btn-lg"
            onclick="Router.navigate('login'); closeMobileMenu()">Log In</button>
    <button class="btn btn-primary btn-lg"
            onclick="Router.navigate('register'); closeMobileMenu()">Get Started</button>
  </div>`;

  root.innerHTML = `
    <nav class="navbar navbar--solid" id="main-navbar" role="navigation" aria-label="Main navigation">
      <div class="navbar__inner">
 
        <!-- Logo -->
        <a class="navbar__logo" onclick="Router.navigate('home')" role="button" aria-label="DroosOnline Home">
          <div class="navbar__logo-icon">🎓</div>
          <span class="navbar__logo-text">DroosOnline</span>
        </a>
 
        <!-- Desktop Nav Links -->
        <nav class="navbar__nav" aria-label="Primary">
          ${navLink('Home', 'home')}
          ${navLink('Courses', 'courses')}
          ${navLink('About', 'about')}
          ${navLink('Contact', 'contact')}
        </nav>
 
        <!-- Search -->
        <div class="navbar__search" role="search">
          <span class="navbar__search-icon">🔍</span>
          <input
            type="search"
            class="navbar__search-input"
            id="navbar-search"
            placeholder="Search courses…"
            autocomplete="off"
            aria-label="Search courses"
          />
          <div class="navbar__search-dropdown" id="navbar-search-dropdown" role="listbox"></div>
        </div>
 
        <!-- Auth / User -->
        <div class="navbar__actions">
          ${authSection}
        </div>
 
        <!-- Mobile Hamburger -->
        <button class="navbar__hamburger" id="navbar-hamburger"
                aria-label="Toggle menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
 
    <!-- Mobile Drawer -->
    <div class="navbar__mobile-menu" id="navbar-mobile-menu" role="dialog" aria-modal="true">
      <!-- Mobile Search -->
      <div class="navbar__mobile-search">
        <span class="navbar__mobile-search-icon">🔍</span>
        <input type="search" placeholder="Search courses…"
               id="navbar-mobile-search" aria-label="Search courses" />
      </div>
 
      <!-- Mobile Nav Links -->
      <a class="navbar__mobile-link ${currentRoute === 'home' ? 'active' : ''}"
         onclick="Router.navigate('home'); closeMobileMenu()">
        <span>🏠</span> Home
      </a>
      <a class="navbar__mobile-link ${currentRoute === 'courses' ? 'active' : ''}"
         onclick="Router.navigate('courses'); closeMobileMenu()">
        <span>📚</span> Courses
      </a>
      <a class="navbar__mobile-link ${currentRoute === 'about' ? 'active' : ''}"
         onclick="Router.navigate('about'); closeMobileMenu()">
        <span>ℹ️</span> About
      </a>
      <a class="navbar__mobile-link ${currentRoute === 'contact' ? 'active' : ''}"
         onclick="Router.navigate('contact'); closeMobileMenu()">
        <span>📬</span> Contact
      </a>
 
      ${mobileAuth}
    </div>
  `;

  // ── Scroll behavior: transparent → solid ──────────────────
  initNavbarScroll();

  // ── Hamburger toggle ──────────────────────────────────────
  const hamburger = document.getElementById('navbar-hamburger');
  const mobileMenu = document.getElementById('navbar-mobile-menu');

  hamburger?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // ── User dropdown ─────────────────────────────────────────
  const userBtn = document.getElementById('navbar-user-btn');
  const userDropdown = document.getElementById('navbar-dropdown');

  userBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = userDropdown.classList.toggle('open');
    userBtn.setAttribute('aria-expanded', isOpen);
  });

  document.addEventListener('click', () => {
    userDropdown?.classList.remove('open');
    userBtn?.setAttribute('aria-expanded', false);
  });

  // ── Search ────────────────────────────────────────────────
  initNavbarSearch();
}

// ── Scroll handler ────────────────────────────────────────────
function initNavbarScroll() {
  const navbar = document.getElementById('main-navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.remove('navbar--solid', 'navbar--transparent');
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled', 'navbar--transparent');
      navbar.classList.add('navbar--solid');
    }
  };

  
  window.removeEventListener('scroll', window._navbarScrollHandler);
  window._navbarScrollHandler = onScroll;
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on init
}

// ── Search with debounce ──────────────────────────────────────
function initNavbarSearch() {
  const input = document.getElementById('navbar-search');
  const dropdown = document.getElementById('navbar-search-dropdown');
  const mInput = document.getElementById('navbar-mobile-search');
  if (!input || !dropdown) return;

  let timer;

  const doSearch = async (query) => {
    if (!query || query.length < 2) {
      dropdown.classList.remove('visible');
      return;
    }

    try {
      const courses = await CoursesAPI.publicCatalog();
      const results = courses
        .filter(c =>
          c.title?.toLowerCase().includes(query.toLowerCase()) ||
          c.description?.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 5);

      if (!results.length) {
        dropdown.innerHTML = `
          <div style="padding:var(--space-4); text-align:center; color:var(--color-text-muted); font-size:var(--text-sm);">
            No courses found
          </div>`;
      } else {
        dropdown.innerHTML = results.map(c => `
          <div class="navbar__search-result"
               onclick="Router.navigate('course', {id:'${c.id}'}); document.getElementById('navbar-search').value=''; document.getElementById('navbar-search-dropdown').classList.remove('visible');">
            <div class="navbar__search-result-icon">📖</div>
            <div>
              <div style="font-weight:500;">${c.title}</div>
              <div style="font-size:var(--text-xs); color:var(--color-text-muted);">
                ${c.teacher?.fullName || 'Teacher'} · $${c.price ?? 'Free'}
              </div>
            </div>
          </div>`).join('');
      }
      dropdown.classList.add('visible');
    } catch {
      
      dropdown.classList.remove('visible');
    }
  };

  input.addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => doSearch(e.target.value.trim()), 350);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      clearTimeout(timer);
      Router.navigate('courses', { q: e.target.value });
      dropdown.classList.remove('visible');
    }
    if (e.key === 'Escape') dropdown.classList.remove('visible');
  });

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target)) dropdown.classList.remove('visible');
  });

  // Sync mobile search → navigate
  mInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      Router.navigate('courses', { q: e.target.value });
      closeMobileMenu();
    }
  });
}

// ── Close helpers (called from inline HTML) ───────────────────
function closeMobileMenu() {
  document.getElementById('navbar-mobile-menu')?.classList.remove('open');
  document.getElementById('navbar-hamburger')?.classList.remove('open');
  document.body.style.overflow = '';
}

function closeUserMenu() {
  document.getElementById('navbar-dropdown')?.classList.remove('open');
}

// ── Logout handler ────────────────────────────────────────────
function handleLogout() {
  Auth.logout();
  closeUserMenu();
  closeMobileMenu();
  Toast.show('You have been logged out.', 'info');
  Router.navigate('home');
}

// ── Expose ────────────────────────────────────────────────────
window.renderNavbar = renderNavbar;
window.closeMobileMenu = closeMobileMenu;
window.closeUserMenu = closeUserMenu;
window.handleLogout = handleLogout;