/* ============================================================
   DroosOnline – Courses System (courses.js)
   ============================================================ */

/* ─── State ─────────────────────────────────────────────────── */
const CoursesState = {
  all: [],   
  filtered: [],   
  enrolling: new Set(),  
  enrolled: new Set(),  
  view: 'grid',     
  sortBy: 'newest',
  activeFilter: 'all',
  query: '',
  page: 1,
  perPage: 9,
};

/* ─── CATALOG PAGE ────────────────────────────────────────── */
async function renderCoursesPage(params = {}) {
  
  if (params.q) CoursesState.query = params.q;

  setPage(`
    <!-- Page Header -->
    <div class="courses-header">
      <div class="container">
        <div class="courses-header__inner">
          <div class="courses-header__tag">✨ 1,200+ Courses Available</div>
          <h1>Expand Your <span>Knowledge</span></h1>
          <p class="courses-header__sub">
            Learn from expert instructors. Build real skills.
            Advance your career at your own pace.
          </p>
          <div class="courses-header__search">
            <span class="courses-header__search-icon">🔍</span>
            <input
              type="search"
              id="courses-search-input"
              placeholder="Search courses, topics, skills…"
              value="${CoursesState.query}"
              autocomplete="off"
            />
            <button class="courses-header__search-btn"
                    onclick="applySearch()">Search</button>
          </div>
        </div>
      </div>
    </div>
 
    <!-- Main Content -->
    <div class="container" style="padding-top: var(--space-8); padding-bottom: var(--space-16);">
 
      <!-- Toolbar -->
      <div class="courses-toolbar">
        <div class="courses-toolbar__left">
          <div class="filter-chips" id="filter-chips">
            ${renderFilterChips()}
          </div>
        </div>
        <div class="courses-toolbar__right">
          <span class="courses-count" id="courses-count"></span>
          <select class="sort-select" id="sort-select" onchange="applySort(this.value)">
            <option value="newest"  ${CoursesState.sortBy === 'newest' ? 'selected' : ''}>Newest</option>
            <option value="oldest"  ${CoursesState.sortBy === 'oldest' ? 'selected' : ''}>Oldest</option>
            <option value="price-asc"  ${CoursesState.sortBy === 'price-asc' ? 'selected' : ''}>Price ↑</option>
            <option value="price-desc" ${CoursesState.sortBy === 'price-desc' ? 'selected' : ''}>Price ↓</option>
            <option value="az"      ${CoursesState.sortBy === 'az' ? 'selected' : ''}>A → Z</option>
          </select>
          <div class="view-toggle">
            <button class="view-btn ${CoursesState.view === 'grid' ? 'active' : ''}"
                    onclick="setView('grid')" title="Grid view">⊞</button>
            <button class="view-btn ${CoursesState.view === 'list' ? 'active' : ''}"
                    onclick="setView('list')" title="List view">≡</button>
          </div>
        </div>
      </div>
 
      <!-- Grid -->
      <div class="courses-grid ${CoursesState.view === 'list' ? 'list-view' : ''}" id="courses-grid">
        ${renderSkeletonCards(CoursesState.perPage)}
      </div>
 
      <!-- Pagination -->
      <div id="courses-pagination"></div>
    </div>
  `);

  
  document.getElementById('courses-search-input')
    ?.addEventListener('keydown', e => { if (e.key === 'Enter') applySearch(); });

  
  if (Auth.isLoggedIn()) {
    try {
      const myCourses = await EnrollmentsAPI.myCourses();
      (myCourses || []).forEach(e => CoursesState.enrolled.add(String(e.courseId || e.course?.id)));
    } catch { /* not critical */ }
  }

  // Fetch & render
  await loadCourses();
}

/* ─── Fetch courses from API ─────────────────────────────── */
async function loadCourses() {
  try {
    const data = await CoursesAPI.publicCatalog();
    CoursesState.all = Array.isArray(data) ? data : [];
  } catch (err) {
    CoursesState.all = [];
    showCoursesError(err.message || 'Failed to load courses.');
    return;
  }
  applyFiltersAndRender();
}

/* ─── Filter + Sort + Render pipeline ───────────────────── */
function applyFiltersAndRender() {
  let list = [...CoursesState.all];

  // 1. Search query
  const q = CoursesState.query.toLowerCase().trim();
  if (q) {
    list = list.filter(c =>
      c.title?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q) ||
      c.teacher?.fullName?.toLowerCase().includes(q)
    );
  }

  // 2. Category filter
  if (CoursesState.activeFilter !== 'all') {
    if (CoursesState.activeFilter === 'free') {
      list = list.filter(c => !c.price || c.price === 0);
    } else if (CoursesState.activeFilter === 'published') {
      list = list.filter(c => c.isPublished);
    }
  }

  // 3. Sort
  list = sortCourses(list, CoursesState.sortBy);

  CoursesState.filtered = list;
  CoursesState.page = 1;
  renderCoursesGrid();
}

function sortCourses(list, by) {
  const arr = [...list];
  switch (by) {
    case 'newest': return arr.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    case 'oldest': return arr.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    case 'price-asc': return arr.sort((a, b) => (a.price || 0) - (b.price || 0));
    case 'price-desc': return arr.sort((a, b) => (b.price || 0) - (a.price || 0));
    case 'az': return arr.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    default: return arr;
  }
}

/* ─── Render the courses grid ────────────────────────────── */
function renderCoursesGrid() {
  const grid = document.getElementById('courses-grid');
  const pager = document.getElementById('courses-pagination');
  const count = document.getElementById('courses-count');
  if (!grid) return;

  const { filtered, page, perPage, view } = CoursesState;
  const total = filtered.length;
  const start = (page - 1) * perPage;
  const slice = filtered.slice(start, start + perPage);

  // Update grid class
  grid.className = `courses-grid ${view === 'list' ? 'list-view' : ''}`;

  
  if (count) {
    count.innerHTML = `<strong>${total}</strong> course${total !== 1 ? 's' : ''} found`;
  }

  // Empty state
  if (!slice.length) {
    grid.innerHTML = `
      <div class="courses-empty">
        <span class="courses-empty__icon">🔍</span>
        <h3>No courses found</h3>
        <p>${CoursesState.query
        ? `No results for "<strong>${escapeHtml(CoursesState.query)}</strong>". Try different keywords.`
        : 'No courses are available right now. Check back soon!'
      }</p>
        ${CoursesState.query || CoursesState.activeFilter !== 'all' ? `
          <button class="btn btn-primary" onclick="clearFilters()">
            Clear Filters
          </button>` : ''}
      </div>`;
    if (pager) pager.innerHTML = '';
    return;
  }

  
  grid.innerHTML = slice.map((course, i) =>
    renderCourseCard(course, i)
  ).join('');

  
  if (pager) pager.innerHTML = renderPagination(total, page, perPage);


  grid.classList.add('stagger-children');
}

/* ─── Course Card HTML ───────────────────────────────────── */
function renderCourseCard(course, index = 0) {
  const id = course.id;
  const title = escapeHtml(course.title || 'Untitled Course');
  const desc = escapeHtml(course.description || '');
  const instructor = course.teacher?.fullName || course.teacherName || 'Instructor';
  const initials = getInitialsFrom(instructor);
  const price = course.price;
  const isFree = !price || price === 0;
  const priceLabel = isFree ? 'Free' : `$${price}`;
  const isEnrolled = CoursesState.enrolled.has(String(id));
  const lessonCount = course.lessons?.length ?? 0;
  const createdAt = course.createdAt
    ? new Date(course.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '';

  return `
    <article class="course-card animate-fade-in"
             style="animation-delay:${index * 0.05}s"
             onclick="handleCardClick(event, '${id}')">
 
      <!-- Thumbnail -->
      <div class="course-card__thumb">
       ${course.thumbnailUrl
      ? `<img src="https://localhost:7107${course.thumbnailUrl}" 
             alt="${escapeHtml(course.title)}"
             style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`
      : `<div class="course-thumb-placeholder">📚</div>`
    }
        
        ${isEnrolled ? `
          <div class="course-card__enrolled-badge">
            ✅ Enrolled
          </div>` : ''}
        <div class="course-card__price-badge ${isFree ? 'free' : ''}">
          ${priceLabel}
        </div>
      </div>
 
      <!-- Body -->
      <div class="course-card__body">
        <div class="course-card__meta">
          <span class="course-card__category">Course</span>
          ${createdAt ? `<span class="course-card__published">${createdAt}</span>` : ''}
        </div>
 
        <h3 class="course-card__title">${title}</h3>
 
        ${desc ? `<p class="course-card__desc">${desc}</p>` : ''}
 
        <div class="course-card__instructor">
          <div class="course-card__instructor-avatar">${initials}</div>
          <span>${escapeHtml(instructor)}</span>
        </div>
 
        <div class="course-card__stats">
          <span class="course-card__stat">📖 ${lessonCount} lesson${lessonCount !== 1 ? 's' : ''}</span>
          ${course.isPublished
      ? `<span class="course-card__stat">🟢 Published</span>`
      : `<span class="course-card__stat">🔴 Draft</span>`}
        </div>
      </div>
 
      <!-- Footer -->
      <div class="course-card__footer">
        <span class="course-card__price ${isFree ? 'free-price' : ''}">
          ${priceLabel}
        </span>
        <button
          id="enroll-btn-${id}"
          class="course-card__enroll-btn ${isEnrolled ? 'enrolled' : ''}"
          onclick="event.stopPropagation(); handleEnroll('${id}')"
          ${isEnrolled ? 'disabled' : ''}
        >
          ${isEnrolled ? '✅ Enrolled' : '🚀 Enroll Now'}
        </button>
      </div>
    </article>
  `;
}

/* ─── Skeleton Cards ─────────────────────────────────────── */
function renderSkeletonCards(count = 6) {
  return Array.from({ length: count }, () => `
    <article class="course-card course-card--skeleton">
      <div class="course-card__thumb"></div>
      <div class="course-card__body">
        <div class="skeleton skeleton-text w-1/2 h-4"></div>
        <div class="skeleton skeleton-text w-full h-5" style="margin-top:8px;"></div>
        <div class="skeleton skeleton-text w-3/4 h-4"></div>
        <div class="skeleton skeleton-text w-1/2 h-4" style="margin-top:var(--space-3);"></div>
      </div>
      <div class="course-card__footer" style="border-top:1px solid var(--color-border);">
        <div class="skeleton skeleton-text w-1/2 h-5"></div>
        <div class="skeleton skeleton-text" style="width:90px; height:30px; border-radius:999px;"></div>
      </div>
    </article>
  `).join('');
}

/* ─── Enroll Handler ─────────────────────────────────────── */
async function handleEnroll(courseId) {
  courseId = String(courseId);

  if (!Auth.isLoggedIn()) {
    Toast.show('Please log in to enroll in a course.', 'warning');
    Router.navigate('login');
    return;
  }

  if (CoursesState.enrolling.has(courseId)) return;
  if (CoursesState.enrolled.has(courseId)) {
    Router.navigate('course', { id: courseId });
    return;
  }

  // Set loading
  CoursesState.enrolling.add(courseId);
  const btn = document.getElementById(`enroll-btn-${courseId}`);
  if (btn) {
    btn.disabled = true;
    btn.classList.add('loading');
    btn.textContent = '';
  }

  try {
    await CoursesAPI.enroll(courseId);
    CoursesState.enrolled.add(courseId);
    CoursesState.enrolling.delete(courseId);

    // Update button UI
    if (btn) {
      btn.classList.remove('loading');
      btn.classList.add('enrolled');
      btn.textContent = '✅ Enrolled';
      btn.disabled = true;
    }

    // Update enrolled badge on card
    const card = btn?.closest('.course-card');
    const thumb = card?.querySelector('.course-card__thumb');
    if (thumb && !thumb.querySelector('.course-card__enrolled-badge')) {
      const badge = document.createElement('div');
      badge.className = 'course-card__enrolled-badge';
      badge.innerHTML = '✅ Enrolled';
      thumb.appendChild(badge);
    }

    Toast.show('🎉 Enrolled successfully! Start learning now.', 'success');

    // Prompt to go to dashboard
    setTimeout(() => {
      Toast.show('Go to Dashboard to access your course.', 'info', 5000);
    }, 1200);

  } catch (err) {
    CoursesState.enrolling.delete(courseId);
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('loading');
      btn.textContent = '🚀 Enroll Now';
    }

    const msg = err?.message || 'Enrollment failed. Please try again.';

    // Handle "already enrolled" gracefully
    if (err?.status === 400 || msg.toLowerCase().includes('already')) {
      CoursesState.enrolled.add(courseId);
      if (btn) {
        btn.classList.add('enrolled');
        btn.textContent = '✅ Enrolled';
        btn.disabled = true;
      }
      Toast.show('You are already enrolled in this course.', 'info');
    } else {
      Toast.show(msg, 'error');
    }
  }
}

/* ─── Card Click → Detail ────────────────────────────────── */
function handleCardClick(e, courseId) {
  
  if (e.target.closest('.course-card__enroll-btn')) return;
  Router.navigate('course', { id: courseId });
}

/* ─── Filter Chips ───────────────────────────────────────── */
function renderFilterChips() {
  const filters = [
    { key: 'all', label: '🌐 All' },
    { key: 'published', label: '🟢 Published' },
    { key: 'free', label: '🆓 Free' },
  ];
  return filters.map(f => `
    <button class="filter-chip ${CoursesState.activeFilter === f.key ? 'active' : ''}"
            onclick="setFilter('${f.key}')">
      ${f.label}
    </button>`
  ).join('');
}

function setFilter(key) {
  CoursesState.activeFilter = key;
  const chips = document.getElementById('filter-chips');
  if (chips) chips.innerHTML = renderFilterChips();
  applyFiltersAndRender();
}

/* ─── Search ─────────────────────────────────────────────── */
function applySearch() {
  const input = document.getElementById('courses-search-input');
  CoursesState.query = input?.value?.trim() || '';
  applyFiltersAndRender();
}

function clearFilters() {
  CoursesState.query = '';
  CoursesState.activeFilter = 'all';
  const input = document.getElementById('courses-search-input');
  if (input) input.value = '';
  const chips = document.getElementById('filter-chips');
  if (chips) chips.innerHTML = renderFilterChips();
  applyFiltersAndRender();
}

/* ─── Sort ───────────────────────────────────────────────── */
function applySort(value) {
  CoursesState.sortBy = value;
  applyFiltersAndRender();
}

/* ─── View Toggle ────────────────────────────────────────── */
function setView(view) {
  CoursesState.view = view;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.view-btn[onclick="setView('${view}')"]`)?.classList.add('active');
  const grid = document.getElementById('courses-grid');
  if (grid) grid.className = `courses-grid ${view === 'list' ? 'list-view' : ''}`;
}

/* ─── Pagination ─────────────────────────────────────────── */
function renderPagination(total, current, perPage) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return '';

  const maxVisible = 5;
  let start = Math.max(1, current - 2);
  let end = Math.min(pages, start + maxVisible - 1);
  if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

  let html = `<div class="pagination">`;
  html += `<button class="pagination__btn" onclick="goToPage(${current - 1})"
             ${current === 1 ? 'disabled' : ''}>‹</button>`;

  if (start > 1) {
    html += `<button class="pagination__btn" onclick="goToPage(1)">1</button>`;
    if (start > 2) html += `<span style="padding:0 4px; color:var(--color-text-muted);">…</span>`;
  }

  for (let i = start; i <= end; i++) {
    html += `<button class="pagination__btn ${i === current ? 'active' : ''}"
               onclick="goToPage(${i})">${i}</button>`;
  }

  if (end < pages) {
    if (end < pages - 1) html += `<span style="padding:0 4px; color:var(--color-text-muted);">…</span>`;
    html += `<button class="pagination__btn" onclick="goToPage(${pages})">${pages}</button>`;
  }

  html += `<button class="pagination__btn" onclick="goToPage(${current + 1})"
             ${current === pages ? 'disabled' : ''}>›</button>`;
  html += `</div>`;
  return html;
}

function goToPage(page) {
  const pages = Math.ceil(CoursesState.filtered.length / CoursesState.perPage);
  if (page < 1 || page > pages) return;
  CoursesState.page = page;
  renderCoursesGrid();
  window.scrollTo({ top: document.querySelector('.courses-toolbar')?.offsetTop - 90 || 0, behavior: 'smooth' });
}

/* ─── Error State ────────────────────────────────────────── */
function showCoursesError(message) {
  const grid = document.getElementById('courses-grid');
  if (!grid) return;
  grid.innerHTML = `
    <div class="courses-empty">
      <span class="courses-empty__icon">⚠️</span>
      <h3>Something went wrong</h3>
      <p>${escapeHtml(message)}</p>
      <button class="btn btn-primary" onclick="loadCourses()">Try Again</button>
    </div>`;
}

/* ────────────────────────────────────────────────────────────
   COURSE DETAIL PAGE
───────────────────────────────────────────────────────────── */
async function renderCourseDetailPage(params = {}) {
  const courseId = params.id;
  if (!courseId) { Router.navigate('courses'); return; }

  
  setPage(`
    <div class="course-detail">
      <div class="course-detail__hero">
        <div class="container">
          <div style="display:flex; align-items:center; justify-content:center; min-height:300px;">
            <div class="loader-ring"></div>
          </div>
        </div>
      </div>
    </div>
  `);

  let course, enrolled = false;

  // Fetch course details
  try {
    course = await CoursesAPI.fullContent(courseId);
  } catch (err) {
    
    course = CoursesState.all.find(c => String(c.id) === String(courseId));
    if (!course) {
      setPage(`
        <div class="empty-state section">
          <div class="empty-icon">📭</div>
          <h3>Course Not Found</h3>
          <p>${escapeHtml(err?.message || 'This course could not be loaded.')}</p>
          <br>
          <button class="btn btn-primary" onclick="Router.navigate('courses')">← Back to Courses</button>
        </div>
      `);
      return;
    }
  }

  // Check enrollment status
  if (Auth.isLoggedIn()) {
    enrolled = CoursesState.enrolled.has(String(courseId));
    if (!enrolled) {
      try {
        const myCourses = await EnrollmentsAPI.myCourses();
        enrolled = (myCourses || []).some(e =>
          String(e.courseId || e.course?.id) === String(courseId)
        );
        if (enrolled) CoursesState.enrolled.add(String(courseId));
      } catch { /* ignore */ }
    }
  }

  const title = escapeHtml(course.title || 'Untitled Course');
  const desc = escapeHtml(course.description || '');
  const instructor = course.teacher?.fullName || course.teacherName || 'Instructor';
  const initials = getInitialsFrom(instructor);
  const price = course.price;
  const isFree = !price || price === 0;
  const priceLabel = isFree ? 'Free' : `$${price}`;
  const lessons = course.lessons || [];
  const createdAt = course.createdAt
    ? new Date(course.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })
    : 'N/A';

  setPage(`
    <div class="course-detail">
 
      <!-- Hero -->
      <div class="course-detail__hero">
        <div class="container">
          <div class="course-detail__hero-grid">
 
            <!-- Left: Info -->
            <div>
              <div class="breadcrumb">
                <a onclick="Router.navigate('home')">Home</a>
                <span>›</span>
                <a onclick="Router.navigate('courses')">Courses</a>
                <span>›</span>
                <span style="color:rgba(255,255,255,0.7);">${title}</span>
              </div>
 
              <div class="course-detail__tag">📚 Course</div>
 
              <h1 class="course-detail__title">${title}</h1>
 
              ${desc ? `<p class="course-detail__desc">${desc}</p>` : ''}
 
              <div class="course-detail__meta-row">
                <div class="course-detail__meta-item">
                  👤 <strong>${escapeHtml(instructor)}</strong>
                </div>
                <div class="course-detail__meta-item">
                  📖 <strong>${lessons.length}</strong> lessons
                </div>
                <div class="course-detail__meta-item">
                  📅 <strong>${createdAt}</strong>
                </div>
                <div class="course-detail__meta-item">
                  ${course.isPublished
      ? '🟢 <strong>Published</strong>'
      : '🔴 <strong>Draft</strong>'}
                </div>
              </div>
            </div>
 
            <!-- Right: Enroll Card -->
            <div>
              <div class="course-detail__enroll-card">
                <div class="course-detail__enroll-preview">📚</div>
                <div class="course-detail__enroll-body">
                  <div class="course-detail__enroll-price ${isFree ? 'free' : ''}">
                    ${priceLabel}
                  </div>
 
                  <button
                    id="detail-enroll-btn"
                    class="course-detail__enroll-btn ${enrolled ? 'enrolled' : ''}"
                    onclick="handleDetailEnroll('${courseId}')"
                    ${enrolled ? 'disabled' : ''}
                  >
                    ${enrolled
      ? '✅ Already Enrolled'
      : `🚀 Enroll ${isFree ? 'for Free' : 'Now'}`}
                  </button>
 
                  <div class="course-detail__includes">
                    <div class="course-detail__include-item">
                      <span>📖</span>
                      <span>${lessons.length} lesson${lessons.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div class="course-detail__include-item">
                      <span>📱</span>
                      <span>Access on all devices</span>
                    </div>
                    <div class="course-detail__include-item">
                      <span>♾️</span>
                      <span>Full lifetime access</span>
                    </div>
                    <div class="course-detail__include-item">
                      <span>🏆</span>
                      <span>Certificate of completion</span>
                    </div>
                    ${!Auth.isLoggedIn() ? `
                    <div class="course-detail__include-item" style="margin-top:var(--space-3); padding-top:var(--space-3); border-top:1px solid var(--color-border);">
                      <span>🔐</span>
                      <span style="font-size:var(--text-xs); color:var(--color-text-muted);">
                        <a onclick="Router.navigate('login')" style="color:var(--color-primary); cursor:pointer;">Sign in</a>
                        to enroll
                      </span>
                    </div>` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
 
      <!-- Body -->
      <div class="course-detail__body">
        <div class="container">
          <div class="course-detail__body-grid">
 
            <!-- Left: Lessons + Instructor -->
            <div>
              <!-- Lessons -->
              <div class="course-detail__section">
                <h2 class="course-detail__section-title">
                  📖 Course Content
                  <span style="font-size:var(--text-sm); font-weight:var(--weight-regular); color:var(--color-text-muted); margin-left:var(--space-3);">
                    ${lessons.length} lesson${lessons.length !== 1 ? 's' : ''}
                  </span>
                </h2>
 
                ${lessons.length
      ? `<div class="lesson-list">${lessons.map((l, i) => renderLessonItem(l, i)).join('')}</div>`
      : `<div class="empty-state" style="padding:var(--space-10) 0;">
                      <div class="empty-icon">📭</div>
                      <p>No lessons added yet.</p>
                    </div>`
    }
              </div>
 
              <!-- Instructor -->
              <div class="course-detail__section">
                <h2 class="course-detail__section-title">👤 Your Instructor</h2>
                <div class="instructor-card">
                  <div class="instructor-card__avatar">${initials}</div>
                  <div>
                    <div class="instructor-card__name">${escapeHtml(instructor)}</div>
                    <div class="instructor-card__bio">
                      Expert instructor on DroosOnline. Passionate about sharing knowledge
                      and helping students build real-world skills.
                    </div>
                  </div>
                </div>
              </div>
            </div>
 
            <!-- Right: Sidebar placeholder (sticky card rendered in hero on desktop) -->
            <div class="hide-mobile"></div>
          </div>
        </div>
      </div>
 
    </div>
  `);
}

/* ─── Lesson Item ────────────────────────────────────────── */
function renderLessonItem(lesson, index) {
  const typeMap = {
    'recorded': { label: '🎬 Video', cls: 'lesson-type-recorded' },
    'live': { label: '🔴 Live', cls: 'lesson-type-live' },
    'quiz': { label: '❓ Quiz', cls: 'lesson-type-quiz' },
  };
  const typeKey = (lesson.lessonType || '').toLowerCase();
  const typeInfo = typeMap[typeKey] || { label: '📄 Lesson', cls: 'lesson-type-default' };

  return `
    <div class="lesson-item">
      <div class="lesson-item__icon">${index + 1 <= 9 ? `0${index + 1}` : index + 1}</div>
      <div class="lesson-item__info">
        <div class="lesson-item__title">${escapeHtml(lesson.title || `Lesson ${index + 1}`)}</div>
        ${lesson.description
      ? `<div class="lesson-item__meta">${escapeHtml(lesson.description).substring(0, 80)}${lesson.description.length > 80 ? '…' : ''}</div>`
      : ''}
      </div>
      <span class="lesson-item__type ${typeInfo.cls}">${typeInfo.label}</span>
    </div>
  `;
}

/* ─── Detail Page Enroll ─────────────────────────────────── */
async function handleDetailEnroll(courseId) {
  if (!Auth.isLoggedIn()) {
    Toast.show('Please log in to enroll.', 'warning');
    Router.navigate('login');
    return;
  }

  const btn = document.getElementById('detail-enroll-btn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('loading');
    btn.textContent = '';
  }

  try {
    await CoursesAPI.enroll(courseId);
    CoursesState.enrolled.add(String(courseId));

    if (btn) {
      btn.classList.remove('loading');
      btn.classList.add('enrolled');
      btn.textContent = '✅ Enrolled Successfully!';
    }

    Toast.show('🎉 Enrolled! Go to Dashboard to start learning.', 'success');
    setTimeout(() => Router.navigate('dashboard'), 2000);

  } catch (err) {
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('loading');
      btn.textContent = '🚀 Enroll Now';
    }

    const msg = err?.message || 'Enrollment failed.';
    if (err?.status === 400 || msg.toLowerCase().includes('already')) {
      CoursesState.enrolled.add(String(courseId));
      if (btn) {
        btn.classList.add('enrolled');
        btn.textContent = '✅ Already Enrolled';
        btn.disabled = true;
      }
      Toast.show('You are already enrolled in this course.', 'info');
    } else {
      Toast.show(msg, 'error');
    }
  }
}

/* ─── Utilities ──────────────────────────────────────────── */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getInitialsFrom(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderCoursesPage = renderCoursesPage;
window.renderCourseDetailPage = renderCourseDetailPage;
window.handleEnroll = handleEnroll;
window.handleDetailEnroll = handleDetailEnroll;
window.handleCardClick = handleCardClick;
window.applySearch = applySearch;
window.applySort = applySort;
window.setFilter = setFilter;
window.setView = setView;
window.clearFilters = clearFilters;
window.goToPage = goToPage;
window.loadCourses = loadCourses;
window.escapeHtml = escapeHtml;