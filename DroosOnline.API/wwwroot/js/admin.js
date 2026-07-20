/* ============================================================
   DroosOnline – Admin Dashboard (admin.js)
   ============================================================ */

async function renderAdminDashboardPage() {
    if (!Auth.requireAuth('admin')) return;

    const user = Auth.getUser();
    const initials = Auth.getInitials();

    setPage(`
    <div class="teacher-page">

      <!-- Banner -->
      <div class="teacher-banner" style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%);">
        <div class="container">
          <div class="teacher-banner__inner">
            <div class="teacher-banner__left">
              <div class="teacher-banner__avatar" style="background:var(--color-danger);">${initials}</div>
              <div>
               
                <div class="teacher-banner__name">${escapeHtml(user?.fullName || 'Administrator')}</div>
                <div class="teacher-banner__badge" style="background:rgba(239,68,68,0.15);color:#ef4444;">
                  🔴 Administrator
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="container">
        <div class="teacher-stats-wrap">
          <div class="teacher-stats" id="admin-stats">
            ${[1, 2, 3, 4].map(() => `
              <div class="stat-card">
                <div class="skeleton" style="width:48px;height:48px;border-radius:var(--radius-lg);flex-shrink:0;"></div>
                <div style="flex:1;">
                  <div class="skeleton skeleton-text h-5 w-1/2" style="margin-bottom:8px;"></div>
                  <div class="skeleton skeleton-text h-4 w-3/4"></div>
                </div>
              </div>`).join('')}
          </div>
        </div>

        <div class="teacher-grid">

          <!-- Users -->
          <div>
            <div class="teacher-section">
              <div class="teacher-section__head">
                <div class="teacher-section__title">
                  <div class="teacher-section__icon">👥</div>
                  All Users
                  <span class="dash-section__count" id="admin-users-count">…</span>
                </div>
                <input type="text" id="admin-users-search"
                       class="t-form-input" style="width:200px;padding:6px 12px;font-size:var(--text-sm);"
                       placeholder="🔍 Search users…"
                       oninput="filterAdminUsers(this.value)"/>
              </div>
              <div id="admin-users-container">
                <div style="display:flex;justify-content:center;padding:var(--space-8);">
                  <div class="loader-ring"></div>
                </div>
              </div>
            </div>

            <!-- Courses -->
            <div class="teacher-section" style="margin-top:var(--space-6);">
              <div class="teacher-section__head">
                <div class="teacher-section__title">
                  <div class="teacher-section__icon">📚</div>
                  All Courses
                  <span class="dash-section__count" id="admin-courses-count">…</span>
                </div>
              </div>
              <div id="admin-courses-container">
                <div style="display:flex;justify-content:center;padding:var(--space-8);">
                  <div class="loader-ring"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="teacher-sidebar">
            <div class="dash-widget">
              <div class="dash-widget__head"><span class="dash-widget__title">👤 Account</span></div>
              <div class="dash-widget__body">
                ${[
            ['✉️', 'Email', user?.email || '—'],
            ['🎓', 'Role', 'Administrator'],
            ['✅', 'Status', user?.isActive ? '🟢 Active' : '🔴 Inactive'],
        ].map(([icon, label, val]) => `
                  <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-2) 0;border-bottom:1px solid var(--color-border);">
                    <span style="font-size:16px;width:20px;text-align:center;">${icon}</span>
                    <div style="flex:1;min-width:0;">
                      <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${label}</div>
                      <div style="font-size:var(--text-sm);font-weight:500;">${escapeHtml(String(val))}</div>
                    </div>
                  </div>`).join('')}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `);

    await loadAdminData();
}

/* ─── State ──────────────────────────────────────────────── */
const AdminState = { users: [], courses: [] };

/* ─── Load Data ──────────────────────────────────────────── */



async function loadAdminData() {
    await Promise.allSettled([
        loadAdminUsers(),
        loadAdminCourses(),
    ]);
    renderAdminStats();
}

async function loadAdminUsers() {
    try {
        
        const users = await api.get('/api/Admin/users');
        AdminState.users = Array.isArray(users) ? users : [];
    } catch {
        AdminState.users = [];
    }
   // renderAdminStats();
    renderAdminUsers(AdminState.users);
}

async function loadAdminCourses() {
    try {
        const courses = await api.get('/api/Admin/courses');
        AdminState.courses = Array.isArray(courses) ? courses : [];
    } catch {
     
        try {
            AdminState.courses = await CoursesAPI.getAll?.() || [];
        } catch {
            AdminState.courses = [];
        }
    }
    renderAdminCourses();
}

/* ─── Stats ──────────────────────────────────────────────── */
function renderAdminStats() {
    const totalUsers = AdminState.users.length;
    const teachers = AdminState.users.filter(u =>
        u.role?.toLowerCase() === 'teacher' ||
        u.userRoles?.some(r => r.role?.name?.toLowerCase() === 'teacher')
    ).length;
    //const students = totalUsers - teachers;
    const students = AdminState.users.filter(u =>
        u.role?.toLowerCase() === 'student' ||
        u.userRoles?.some(r => r.role?.name?.toLowerCase() === 'student')
    ).length;




    const courses = AdminState.courses.length;

    const el = document.getElementById('admin-stats');
    if (!el) return;

    el.innerHTML = [
        { icon: '👥', val: totalUsers, label: 'Total Users', cls: 'blue', sub: 'Registered accounts' },
        { icon: '👨‍🎓', val: students, label: 'Students', cls: 'green', sub: 'Active learners' },
        { icon: '👩‍🏫', val: teachers, label: 'Teachers', cls: 'purple', sub: 'Course instructors' },
        { icon: '📚', val: courses, label: 'Total Courses', cls: 'amber', sub: 'On the platform' },
    ].map((s, i) => `
      <div class="stat-card" style="animation-delay:${i * .05}s">
        <div class="stat-card__icon stat-card__icon--${s.cls}">${s.icon}</div>
        <div class="stat-card__info">
          <div class="stat-card__value">${s.val}</div>
          <div class="stat-card__label">${s.label}</div>
          <div class="stat-card__trend up">${s.sub}</div>
        </div>
      </div>`).join('');
}

/* ─── Users Table ────────────────────────────────────────── */
function renderAdminUsers(users) {
    const container = document.getElementById('admin-users-container');
    const badge = document.getElementById('admin-users-count');
    if (badge) badge.textContent = users.length;
    if (!container) return;

    if (!users.length) {
        container.innerHTML = `
          <div class="t-empty">
            <span class="t-empty__icon">👥</span>
            <h3>No users found</h3>
            <p>No API data yet — endpoint ready when available.</p>
          </div>`;
        return;
    }

    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="t-students-table">
          <thead>
            <tr>
              <th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => {
        const name = u.fullName || '—';
        const email = u.email || '—';
        const role = u.role || u.userRoles?.[0]?.role?.name || 'Student';
        const active = u.isActive !== false;
        const date = u.createdAt
            ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : '—';
        const initials = name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
        return `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:var(--space-3);">
                      <div class="t-student-avatar">${initials}</div>
                      <span style="font-weight:500;">${escapeHtml(name)}</span>
                    </div>
                  </td>
                  <td>${escapeHtml(email)}</td>
                  <td><span style="font-size:var(--text-xs);padding:2px 8px;border-radius:999px;
                      background:${role.toLowerCase() === 'teacher' ? 'rgba(139,92,246,.15)' : 'rgba(59,130,246,.15)'};
                      color:${role.toLowerCase() === 'teacher' ? '#7c3aed' : '#2563eb'};font-weight:600;">
                    ${escapeHtml(role)}
                  </span></td>
                  <td>${active ? '🟢 Active' : '🔴 Inactive'}</td>
                  <td>${date}</td>
                </tr>`;
    }).join('')}
          </tbody>
        </table>
      </div>`;
}

function filterAdminUsers(query) {
    const q = query.toLowerCase();
    const filtered = AdminState.users.filter(u =>
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
    );
    renderAdminUsers(filtered);
}

/* ─── Courses Table ──────────────────────────────────────── */
function renderAdminCourses() {
    const container = document.getElementById('admin-courses-container');
    const badge = document.getElementById('admin-courses-count');
    if (badge) badge.textContent = AdminState.courses.length;
    if (!container) return;

    if (!AdminState.courses.length) {
        container.innerHTML = `
          <div class="t-empty">
            <span class="t-empty__icon">📚</span>
            <h3>No courses found</h3>
            <p>No API data yet — endpoint ready when available.</p>
          </div>`;
        return;
    }

    container.innerHTML = `
      <div class="teacher-courses-grid stagger-children">
        ${AdminState.courses.map((c, i) => `
          <div class="teacher-course-card" style="animation-delay:${i * .06}s">
            <div class="teacher-course-card__thumb"><span>📚</span>
              <span class="teacher-course-card__status ${c.isPublished ? 'teacher-course-card__status--published' : 'teacher-course-card__status--draft'}">
                ${c.isPublished ? '🟢 Published' : '🟡 Draft'}
              </span>
            </div>
            <div class="teacher-course-card__body">
              <div class="teacher-course-card__title">${escapeHtml(c.title || 'Untitled')}</div>
              <div class="teacher-course-card__meta">
                <span>👩‍🏫 ${escapeHtml(c.teacher?.fullName || 'Unknown')}</span>
                <span>📖 ${c.lessonsCount || c.lessons?.length || 0}  lessons</span>
              </div>
            </div>
          </div>`).join('')}
      </div>`;
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderAdminDashboardPage = renderAdminDashboardPage;
window.loadAdminData = loadAdminData;
window.filterAdminUsers = filterAdminUsers;