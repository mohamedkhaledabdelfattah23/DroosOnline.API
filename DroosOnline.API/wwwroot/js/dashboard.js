/* ============================================================
   DroosOnline – Student Dashboard (dashboard.js)
   ============================================================ */

/* ─── Render Dashboard ───────────────────────────────────── */
async function renderDashboardPage() {
  // Guard: must be logged in
  if (!Auth.requireAuth()) return;

  const user = Auth.getUser();
  const initials = Auth.getInitials();
  const firstName = user?.fullName?.split(' ')[0] || 'Learner';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  // Render shell immediately while data loads
  setPage(`
    <div class="dashboard">

      <!-- Banner -->
      <div class="dashboard__banner">
        <div class="container">
          <div class="dashboard__banner-inner">
            <div class="dashboard__greeting">
              <div class="dashboard__avatar">${initials}</div>
              <div>
                <div class="dashboard__hello">${greeting} 👋</div>
                <div class="dashboard__name">${escapeHtml(user?.fullName || 'Student')}</div>
                <div class="dashboard__role-badge">🎓 ${Auth.getUserRole() || 'Student'}</div>
              </div>
            </div>
            <div class="dashboard__banner-actions">
              <button class="btn btn-ghost btn-sm"
                      onclick="Router.navigate('courses')">
                🔍 Browse Courses
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats row (pulls up over banner) -->
      <div class="container">
        <div class="dashboard__stats-wrap">
          <div class="dashboard__stats" id="dash-stats">
            ${renderStatSkeletons()}
          </div>
        </div>

        <!-- Main content -->
        <div class="dash-grid">

          <!-- Left: my courses + activity -->
          <div>
            <!-- My Courses section -->
            <div class="dash-section" id="my-courses-section">
              <div class="dash-section__head">
                <div class="dash-section__title">
                  <div class="dash-section__title-icon">📚</div>
                  My Courses
                  <span class="dash-section__count" id="courses-count-badge">…</span>
                </div>
                <button class="btn btn-secondary btn-sm"
                        onclick="Router.navigate('courses')">
                  + Enroll in More
                </button>
              </div>

              <!-- Skeleton while loading -->
              <div id="my-courses-container">
                ${renderCourseSkeletons(3)}
              </div>
            </div>
          </div>

          <!-- Right: sidebar -->
          <div class="dash-sidebar">

            <!-- Overall progress ring -->
            <div class="dash-widget">
              <div class="dash-widget__head">
                <span class="dash-widget__title">Overall Progress</span>
              </div>
              <div class="dash-widget__body">
                <div class="progress-ring-wrap">
                  <div class="progress-ring">
                    <svg width="120" height="120" viewBox="0 0 120 120">
                      <defs>
                        <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%"   stop-color="#4f46e5"/>
                          <stop offset="100%" stop-color="#7c3aed"/>
                        </linearGradient>
                      </defs>
                      <circle class="progress-ring__track" cx="60" cy="60" r="50"/>
                      <circle class="progress-ring__fill"  cx="60" cy="60" r="50"
                              id="progress-ring-fill"
                              stroke-dasharray="314"
                              stroke-dashoffset="314"/>
                    </svg>
                    <div class="progress-ring__center">
                      <span class="progress-ring__pct" id="progress-ring-pct">0%</span>
                      <span class="progress-ring__sub">done</span>
                    </div>
                  </div>
                  <div class="progress-ring__label" id="progress-ring-label">
                    Loading progress…
                  </div>
                </div>
              </div>
            </div>

            <!-- Quick Links -->
            <div class="dash-widget">
              <div class="dash-widget__head">
                <span class="dash-widget__title">Quick Links</span>
              </div>
              <div class="dash-widget__body" style="padding:var(--space-4);">
                <div class="quick-links">
                  <a class="quick-link" onclick="Router.navigate('courses')">
                    <div class="quick-link__icon">🔍</div>
                    <div class="quick-link__text">
                      <div class="quick-link__label">Browse</div>
                      <div class="quick-link__sub">Find courses</div>
                    </div>
                    <span class="quick-link__arrow">›</span>
                  </a>
                  <a class="quick-link" onclick="Router.navigate('profile')">
                    <div class="quick-link__icon">👤</div>
                    <div class="quick-link__text">
                      <div class="quick-link__label">Profile</div>
                      <div class="quick-link__sub">Edit info</div>
                    </div>
                    <span class="quick-link__arrow">›</span>
                  </a>
                  <a class="quick-link" onclick="Router.navigate('courses', {cat:'new'})">
                    <div class="quick-link__icon">✨</div>
                    <div class="quick-link__text">
                      <div class="quick-link__label">New</div>
                      <div class="quick-link__sub">Latest courses</div>
                    </div>
                    <span class="quick-link__arrow">›</span>
                  </a>
                  <a class="quick-link" onclick="Toast.show('Certificates coming soon!', 'info')">
                    <div class="quick-link__icon">🏆</div>
                    <div class="quick-link__text">
                      <div class="quick-link__label">Certificates</div>
                      <div class="quick-link__sub">Your awards</div>
                    </div>
                    <span class="quick-link__arrow">›</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Account info -->
            <div class="dash-widget">
              <div class="dash-widget__head">
                <span class="dash-widget__title">Account</span>
              </div>
              <div class="dash-widget__body">
                <div style="display:flex; flex-direction:column; gap:var(--space-3);">
                  ${renderAccountRow('✉️', 'Email', user?.email || '—')}
                  ${renderAccountRow('📱', 'Phone', user?.phoneNumber || '—')}
                  ${renderAccountRow('🗓️', 'Member since',
    user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : '—'
  )}
                  ${renderAccountRow('✅', 'Status',
    user?.isActive ? '🟢 Active' : '🔴 Inactive'
  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  `);

  
  await loadDashboardData();
}

/* ─── Load Data ──────────────────────────────────────────── */

async function loadDashboardData() {
  let enrollments = [];
  const role = Auth.getUserRole();

  try {
    if (role === 'teacher') {
      enrollments = await CoursesAPI.teacherMyCourses();
    } else {
      enrollments = await EnrollmentsAPI.myCourses();

     
      await Promise.all(
        enrollments.map(e => {
          const courseId = e.courseId || e.course?.id || e.id;
          return CoursesAPI.studentProgress(courseId)
            .then(lessons => {
              const total = lessons.length;
              const done = lessons.filter(l => l.isCompleted).length;
              e._progress = total > 0 ? Math.round((done / total) * 100) : 0;
            })
            .catch(() => { e._progress = 0; });
        })
      );
    }

    if (!Array.isArray(enrollments)) enrollments = [];
  } catch (err) {
    console.error('Dashboard data error:', err);
    
    const container = document.getElementById('my-courses-container');
    if (container) {
      container.innerHTML = `
        <div class="dash-empty">
          <span class="dash-empty__icon">⚠️</span>
          <h3>Couldn't load courses</h3>
          <p>${escapeHtml(err?.message || 'Something went wrong. Please try again.')}</p>
          <button class="btn btn-primary" onclick="loadDashboardData()">Retry</button>
        </div>`;
    }
    renderStats({ total: 0, inProgress: 0, completed: 0, totalLessons: 0 });
    return;
  }
  // ── Compute stats ─────────────────────────────────────────
  const total = enrollments.length;
  const completed = enrollments.filter(e => isCompleted(e)).length;
  const inProgress = total - completed;
  const totalLessons = enrollments.reduce((acc, e) => {
    
    const lessons = e.lessons || e.course?.lessons || [];
    return acc + (lessons.length || e.lessonsCount || e.course?.lessonsCount || 0);
  }, 0);

  // Update stats cards
  renderStats({ total, inProgress, completed, totalLessons });

  // Update count badge
  const badge = document.getElementById('courses-count-badge');
  if (badge) badge.textContent = total;

  // Update progress ring
  updateProgressRing(total, completed);

  // Render course cards
  renderMyCourses(enrollments);
}





/* ─── Stats Cards ────────────────────────────────────────── */
function renderStats({ total, inProgress, completed, totalLessons }) {
  const container = document.getElementById('dash-stats');
  if (!container) return;

  container.innerHTML = `
    <div class="stat-card" style="animation-delay:0.05s">
      <div class="stat-card__icon stat-card__icon--blue">📚</div>
      <div class="stat-card__info">
        <div class="stat-card__value">${total}</div>
        <div class="stat-card__label">Enrolled Courses</div>
        <div class="stat-card__trend up">
          ${total > 0 ? '↑ Keep learning!' : 'Enroll your first course'}
        </div>
      </div>
    </div>

    <div class="stat-card" style="animation-delay:0.10s">
      <div class="stat-card__icon stat-card__icon--amber">⚡</div>
      <div class="stat-card__info">
        <div class="stat-card__value">${inProgress}</div>
        <div class="stat-card__label">In Progress</div>
        <div class="stat-card__trend ${inProgress > 0 ? 'up' : ''}">
          ${inProgress > 0 ? `${inProgress} active course${inProgress > 1 ? 's' : ''}` : 'None started yet'}
        </div>
      </div>
    </div>

    <div class="stat-card" style="animation-delay:0.15s">
      <div class="stat-card__icon stat-card__icon--green">🏆</div>
      <div class="stat-card__info">
        <div class="stat-card__value">${completed}</div>
        <div class="stat-card__label">Completed</div>
        <div class="stat-card__trend ${completed > 0 ? 'up' : ''}">
          ${completed > 0 ? `${completed} certificate${completed > 1 ? 's' : ''} earned` : 'Complete your first!'}
        </div>
      </div>
    </div>

    <div class="stat-card" style="animation-delay:0.20s">
      <div class="stat-card__icon stat-card__icon--purple">📖</div>
      <div class="stat-card__info">
        <div class="stat-card__value">${totalLessons}</div>
        <div class="stat-card__label">Total Lessons</div>
        <div class="stat-card__trend up">
          Across all courses
        </div>
      </div>
    </div>
  `;
}

/* ─── Progress Ring ──────────────────────────────────────── */
function updateProgressRing(total, completed) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const circ = 2 * Math.PI * 50; // 
  const offset = circ - (pct / 100) * circ;

  const fill = document.getElementById('progress-ring-fill');
  const pctEl = document.getElementById('progress-ring-pct');
  const label = document.getElementById('progress-ring-label');

  if (fill) fill.style.strokeDashoffset = offset;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (label) label.textContent = total > 0
    ? `${completed} of ${total} course${total > 1 ? 's' : ''} completed`
    : 'Enroll in your first course';
}

/* ─── My Courses Grid ────────────────────────────────────── */
function renderMyCourses(enrollments) {
  const container = document.getElementById('my-courses-container');
  if (!container) return;

  if (!enrollments.length) {
    container.innerHTML = `
      <div class="dash-empty">
        <span class="dash-empty__icon">🎓</span>
        <h3>No courses yet</h3>
        <p>You haven't enrolled in any courses. Browse our catalog and start learning today!</p>
        <button class="btn btn-primary" onclick="Router.navigate('courses')">
          🔍 Browse Courses
        </button>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="my-courses-grid stagger-children">
      ${enrollments.map((enrollment, i) => renderMyCourseCard(enrollment, i)).join('')}
    </div>`;
}





async function renderMyCoursesPage() {
  if (!Auth.isLoggedIn()) {
    Router.navigate('login');
    return;
  }


  setPage(`
        <div class="section">
            <h2>🎓 My Courses</h2>
            <div id="my-courses-container">
                <div class="loader-ring"></div>
            </div>
        </div>
    `);

  try {
    const enrollments = await EnrollmentsAPI.myCourses();

    renderMyCourses(enrollments || []);

  } catch (err) {
    document.getElementById('my-courses-container').innerHTML = `
            <div class="dash-empty">
                <span>⚠️</span>
                <h3>Failed to load your courses</h3>
                <p>${err.message || 'Something went wrong'}</p>
            </div>
        `;
  }
}












/* ─── Individual My-Course Card ──────────────────────────── */


function renderMyCourseCard(enrollment, index) {
  const course = enrollment.course || enrollment;
  const courseId = enrollment.courseId || course.id || enrollment.id;
  const title = escapeHtml(course.title || enrollment.title || 'Untitled Course');

  const teacher =
    enrollment.teacherName ||        
    course.teacherName ||
    course.teacher?.fullName ||
    'Unknown Teacher';

  const lessonCount =
    enrollment.lessonsCount ||       
    course.lessonsCount ||
    0;

  const thumbnailUrl = enrollment.thumbnailUrl || course.thumbnailUrl || null;

  const completed = isCompleted(enrollment);
  const progress = completed ? 100 : (enrollment._progress ?? 0)

  const enrolledDate = enrollment.enrolledAt
    ? new Date(enrollment.enrolledAt).toLocaleDateString('en-US',
      { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recently';

  return `
    <div class="my-course-card"
         onclick="Router.navigate('course', {id:'${courseId}'})"
         style="animation-delay:${index * 0.06}s">
         
      
      <div class="my-course-card__thumb">
        ${thumbnailUrl
      ? `<img src="https://localhost:7107${thumbnailUrl}" 
                   alt="${title}"
                   style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`
      : `<div class="my-course-card__thumb-placeholder">📚</div>`
    }
        ${completed
      ? `<div class="my-course-card__completed-ribbon">🏆 Completed</div>`
      : ''}
        <div class="my-course-card__progress-overlay">
          <div class="my-course-card__progress-fill" style="width:${progress}%"></div>
        </div>
      </div>
      
      <div class="my-course-card__body">
        <div class="my-course-card__title">${title}</div>
        <div class="my-course-card__instructor">
          <span>👤</span>
          <span>${escapeHtml(teacher)}</span>
        </div>
        <div class="my-course-card__progress">
          <div class="my-course-card__progress-head">
            <span class="my-course-card__progress-label">
              ${completed ? 'Completed!' : `${lessonCount} lesson${lessonCount !== 1 ? 's' : ''}`}
            </span>
            <span class="my-course-card__progress-pct">${progress}%</span>
          </div>
          <div class="my-course-card__progress-bar">
            <div class="my-course-card__progress-inner" style="width:${progress}%"></div>
          </div>
        </div>
      </div>
      
      <div class="my-course-card__footer">
        <span class="my-course-card__enrolled-date">📅 Enrolled ${enrolledDate}</span>
        <span class="my-course-card__cta">${completed ? 'Review' : 'Continue'} ›</span>
      </div>
    </div>
  `;
}







/* ─── Helpers ────────────────────────────────────────────── */

function isCompleted(enrollment) {
    return !!(enrollment.completedAt || enrollment.progress === 100 || enrollment._progress === 100);
}

function renderAccountRow(icon, label, value) {
  return `
    <div style="display:flex; align-items:center; gap:var(--space-3); padding:var(--space-2) 0;">
      <span style="font-size:16px; width:20px; text-align:center;">${icon}</span>
      <div style="flex:1; min-width:0;">
        <div style="font-size:var(--text-xs); color:var(--color-text-muted);">${label}</div>
        <div style="font-size:var(--text-sm); font-weight:var(--weight-medium);
                    color:var(--color-text); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
          ${escapeHtml(String(value))}
        </div>
      </div>
    </div>`;
}

/* ─── Skeleton Loaders ───────────────────────────────────── */
function renderStatSkeletons() {
  return Array.from({ length: 4 }, () => `
    <div class="stat-card">
      <div class="skeleton" style="width:48px;height:48px;border-radius:var(--radius-lg);flex-shrink:0;"></div>
      <div style="flex:1;">
        <div class="skeleton skeleton-text h-5 w-1/2" style="margin-bottom:var(--space-2);"></div>
        <div class="skeleton skeleton-text h-4 w-3/4"></div>
      </div>
    </div>`
  ).join('');
}

function renderCourseSkeletons(count = 3) {
  return `
    <div class="dash-skeleton">
      ${Array.from({ length: count }, () => `
        <div class="dash-skeleton-card">
          <div class="skeleton-thumb"></div>
          <div class="skeleton-body">
            <div class="skeleton skeleton-text w-full h-5"></div>
            <div class="skeleton skeleton-text w-3/4 h-4"></div>
            <div class="skeleton skeleton-text w-full h-4"></div>
          </div>
        </div>`
  ).join('')}
    </div>`;
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderDashboardPage = renderDashboardPage;
window.loadDashboardData = loadDashboardData;
//window.renderMyCoursesPage = renderMyCoursesPage;

