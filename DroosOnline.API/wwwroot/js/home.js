/* ============================================================
   DroosOnline – Home Page (home.js)
   Route: #home
   ============================================================ */

async function renderHomePage() {
  const user = Auth.getUser();

  
  setPage(`
    <!-- ════════════════════════════════════════
         HERO
    ════════════════════════════════════════ -->
    <section class="hero">
      <div class="container">
        <div class="hero__inner">
 
          <!-- Left: Text -->
          <div class="hero__content">
            <div class="hero__badge">
              <span class="hero__badge-dot"></span>
              🎓 #1 Online Learning Platform
            </div>
 
            <h1 class="hero__title">
              Learn Without<br>
              <span class="hero__title-gradient">Limits</span><br>
              Grow Without Bounds
            </h1>
 
            <p class="hero__sub">
              Join over 50,000 learners mastering in-demand skills with
              expert-led courses. Start free, learn at your pace, land your dream career.
            </p>
 
            <div class="hero__ctas">
              <button class="btn btn-primary btn-xl"
                      onclick="Router.navigate('courses')">
                🚀 Start Learning Free
              </button>
              <button class="btn btn-ghost btn-xl"
                      onclick="Router.navigate('courses')">
                ▶ Browse Courses
              </button>
            </div>
 
            <div class="hero__search">
              <span class="hero__search-icon">🔍</span>
              <input type="text" id="hero-search"
                     placeholder="Search courses, skills, topics…"
                     autocomplete="off"
                     onkeydown="if(event.key==='Enter') heroSearch()" />
              <button class="hero__search-btn" onclick="heroSearch()">Search</button>
            </div>
 
            <div class="hero__proof" style="margin-top: var(--space-6);">
              <div class="hero__proof-avatars">
                ${['AM', 'SR', 'KH', 'JD', 'LP'].map(i => `<div class="hero__proof-avatar">${i}</div>`).join('')}
              </div>
              <div class="hero__proof-text">
                <strong>50,000+</strong> learners already enrolled
              </div>
            </div>
          </div>
 
          <!-- Right: Visual Cards -->
          <div class="hero__visual">
            <!-- Main card -->
            <div class="hero__card hero__card--main">
              <div class="hero__card-label">📊 Your Progress</div>
              <div class="hero__card-title">Full-Stack Web Development</div>
              <div class="hero__card-progress">
                <div class="hero__card-progress-head">
                  <span>Progress</span>
                  <span id="hero-progress-pct">0%</span>
                </div>
                <div class="hero__card-progress-bar">
                  <div class="hero__card-progress-fill" id="hero-progress-fill" style="width:0%"></div>
                </div>
              </div>
              <div class="hero__card-stats">
                <div class="hero__card-stat">
                  <span class="hero__card-stat-val">24</span>
                  <span class="hero__card-stat-label">Lessons</span>
                </div>
                <div class="hero__card-stat">
                  <span class="hero__card-stat-val">8h</span>
                  <span class="hero__card-stat-label">Content</span>
                </div>
                <div class="hero__card-stat">
                  <span class="hero__card-stat-val">4.9★</span>
                  <span class="hero__card-stat-label">Rating</span>
                </div>
              </div>
            </div>
 
            <!-- Mini cards row -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-4);">
              <div class="hero__card hero__card--mini">
                <div class="hero__card-icon">🏆</div>
                <div class="hero__card-info">
                  <div class="hero__card-info-val">1,200+</div>
                  <div class="hero__card-info-label">Courses</div>
                </div>
              </div>
              <div class="hero__card hero__card--mini">
                <div class="hero__card-icon">👩‍🏫</div>
                <div class="hero__card-info">
                  <div class="hero__card-info-val">300+</div>
                  <div class="hero__card-info-label">Experts</div>
                </div>
              </div>
              <div class="hero__card hero__card--mini">
                <div class="hero__card-icon">🎓</div>
                <div class="hero__card-info">
                  <div class="hero__card-info-val">50K+</div>
                  <div class="hero__card-info-label">Students</div>
                </div>
              </div>
              <div class="hero__card hero__card--mini">
                <div class="hero__card-icon">⭐</div>
                <div class="hero__card-info">
                  <div class="hero__card-info-val">4.9/5</div>
                  <div class="hero__card-info-label">Rating</div>
                </div>
              </div>
            </div>
          </div>
 
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         STATS BAR
    ════════════════════════════════════════ -->
    <section class="stats-section">
      <div class="container">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-item__value" data-target="50000">0</div>
            <div class="stat-item__label">Active Students</div>
          </div>
          <div class="stat-item">
            <div class="stat-item__value" data-target="1200">0</div>
            <div class="stat-item__label">Expert Courses</div>
          </div>
          <div class="stat-item">
            <div class="stat-item__value" data-target="300">0</div>
            <div class="stat-item__label">Top Instructors</div>
          </div>
          <div class="stat-item">
            <div class="stat-item__value" data-suffix="%"  data-target="98">0</div>
            <div class="stat-item__label">Satisfaction Rate</div>
          </div>
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         CATEGORIES
    ════════════════════════════════════════ -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-label">Categories</div>
          <h2>Browse by <span class="text-gradient">Topic</span></h2>
          <p>Find the perfect course across our wide range of subjects and disciplines.</p>
        </div>
        <div class="categories-grid">
          ${renderCategories()}
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         FEATURED COURSES
    ════════════════════════════════════════ -->
    <section class="section" style="background: var(--color-bg);">
      <div class="container">
        <div class="section-header">
          <div class="section-label">Featured</div>
          <h2>Most Popular <span class="text-gradient">Courses</span></h2>
          <p>Hand-picked courses loved by thousands of students worldwide.</p>
        </div>
        <div class="featured-grid stagger-children" id="featured-courses">
          ${renderCourseSkeleton(3)}
        </div>
        <div style="text-align:center; margin-top:var(--space-10);">
          <button class="btn btn-secondary btn-lg" onclick="Router.navigate('courses')">
            View All Courses →
          </button>
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         HOW IT WORKS
    ════════════════════════════════════════ -->
    <section class="section how-it-works">
      <div class="container">
        <div class="section-header">
          <div class="section-label">Process</div>
          <h2>How It <span class="text-gradient">Works</span></h2>
          <p>Get started in 4 simple steps and begin your learning journey today.</p>
        </div>
        <div class="steps-grid">
          ${[
      { num: '1', icon: '🔍', title: 'Find Your Course', desc: 'Browse 1,200+ expert-led courses across every topic imaginable.' },
      { num: '2', icon: '📝', title: 'Create Free Account', desc: 'Sign up in seconds. No credit card required to get started.' },
      { num: '3', icon: '🎬', title: 'Start Learning', desc: 'Watch HD videos, complete quizzes and hands-on assignments.' },
      { num: '4', icon: '🏆', title: 'Earn Certificate', desc: 'Get a certificate of completion to share with employers.' },
    ].map((s, i) => `
            <div class="step-card" style="animation-delay:${i * 0.1}s;">
              <div class="step-card__num">${s.num}</div>
              <span class="step-card__icon">${s.icon}</span>
              <div class="step-card__title">${s.title}</div>
              <p class="step-card__desc">${s.desc}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         TESTIMONIALS
    ════════════════════════════════════════ -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-label">Reviews</div>
          <h2>What Our <span class="text-gradient">Students Say</span></h2>
          <p>Thousands of learners have transformed their careers with DroosOnline.</p>
        </div>
        <div class="testimonials-grid stagger-children">
          ${renderTestimonials()}
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         TOP INSTRUCTORS
    ════════════════════════════════════════ -->
    <section class="section" style="background:var(--color-bg);">
      <div class="container">
        <div class="section-header">
          <div class="section-label">Instructors</div>
          <h2>Learn from the <span class="text-gradient">Best</span></h2>
          <p>Our instructors are industry professionals with years of real-world experience.</p>
        </div>
        <div class="instructors-grid stagger-children" id="instructors-grid">
          ${renderInstructorSkeletons()}
        </div>
      </div>
    </section>
 
    <!-- ════════════════════════════════════════
         CTA BANNER
    ════════════════════════════════════════ -->
    <div class="container">
      <div class="cta-banner">
        <div class="cta-banner__inner">
          <div class="cta-banner__tag">🚀 Limited Time Offer</div>
          <h2>Start Learning<br>for Free Today</h2>
          <p>
            Join 50,000+ students already learning on DroosOnline.
            No credit card required. Cancel anytime.
          </p>
          <div class="cta-banner__actions">
            ${Auth.isLoggedIn()
      ? `<button class="btn btn-primary btn-xl" onclick="Router.navigate('courses')">
                   🎓 Continue Learning →
                 </button>`
      : `<button class="btn btn-primary btn-xl" onclick="Router.navigate('register')">
                   🎓 Get Started Free →
                 </button>
                 <button class="btn btn-ghost btn-xl" onclick="Router.navigate('login')">
                   Sign In
                 </button>`
    }
          </div>
        </div>
      </div>
    </div>
  `);

 
  setTimeout(() => {
    const fill = document.getElementById('hero-progress-fill');
    const pct = document.getElementById('hero-progress-pct');
    if (fill) fill.style.width = '72%';
    if (pct) pct.textContent = '72%';
  }, 500);

  // Animate stat counters
  animateCounters();

  // Load featured courses from API
  loadFeaturedCourses();

  // Load instructors from catalog
  loadInstructors();
}

/* ─── Hero Search ────────────────────────────────────────── */
function heroSearch() {
  const val = document.getElementById('hero-search')?.value?.trim();
  if (val) Router.navigate('courses', { q: val });
  else Router.navigate('courses');
}

/* ─── Categories Data ────────────────────────────────────── */
function renderCategories() {
  const cats = [
    { icon: '💻', title: 'Web Development', count: '320+ courses', filter: 'web' },
    { icon: '🎨', title: 'UI / UX Design', count: '180+ courses', filter: 'design' },
    { icon: '📊', title: 'Data Science', count: '210+ courses', filter: 'data' },
    { icon: '📱', title: 'Mobile Apps', count: '150+ courses', filter: 'mobile' },
    { icon: '🔐', title: 'Cybersecurity', count: '90+ courses', filter: 'security' },
    { icon: '🤖', title: 'AI & Machine Learning', count: '140+ courses', filter: 'ai' },
    { icon: '💼', title: 'Business', count: '260+ courses', filter: 'business' },
    { icon: '📸', title: 'Photography', count: '110+ courses', filter: 'photo' },
  ];
  return cats.map(c => `
    <div class="category-card" onclick="Router.navigate('courses', {cat:'${c.filter}'})">
      <div class="category-card__icon-wrap">
        <span class="category-card__icon">${c.icon}</span>
      </div>
      <div class="category-card__title">${c.title}</div>
      <div class="category-card__count">${c.count}</div>
    </div>`).join('');
}

/* ─── Featured Courses (from API) ───────────────────────── */
async function loadFeaturedCourses() {
  const grid = document.getElementById('featured-courses');
  if (!grid) return;

  try {
    const courses = await CoursesAPI.publicCatalog();
      const featured = (courses || []).slice(0, 6);

    if (!featured.length) {
      grid.innerHTML = `
        <div style="grid-column:1/-1; text-align:center; padding:var(--space-12);">
          <div style="font-size:3rem; margin-bottom:var(--space-4);">📚</div>
          <h3 style="color:var(--color-text);">Courses Coming Soon</h3>
          <p style="color:var(--color-text-secondary);">Our instructors are preparing amazing content!</p>
        </div>`;
      return;
    }

    grid.innerHTML = featured.map((c, i) => {
      const isFree = !c.price || c.price === 0;
      const inst = c.teacher?.fullName || 'Instructor';
      const initials = inst.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      const lessons = c.lessons?.length ?? 0;

      return `
        <article class="course-card" style="animation-delay:${i * 0.05}s"
                 onclick="Router.navigate('course', {id:'${c.id}'})">
          <div class="course-card__thumb">
            ${c.thumbnailUrl
              ? `<img src="${c.thumbnailUrl}" alt="${escapeHtml(c.title)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
            <div class="course-card__thumb-placeholder" style="display:none;">📚</div>`
              : `<div class="course-card__thumb-placeholder">📚</div>`
                }
            <div class="course-card__price-badge ${isFree ? 'free' : ''}">
              ${isFree ? 'Free' : '$' + c.price}
            </div>
          </div>
          <div class="course-card__body">
            <div class="course-card__meta">
              <span class="course-card__category">Course</span>
              ${c.createdAt ? `<span class="course-card__published">${new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>` : ''}
            </div>
            <h3 class="course-card__title">${escapeHtml(c.title || 'Untitled')}</h3>
            ${c.description ? `<p class="course-card__desc">${escapeHtml(c.description)}</p>` : ''}
            <div class="course-card__instructor">
              <div class="course-card__instructor-avatar">${initials}</div>
              <span>${escapeHtml(inst)}</span>
            </div>
            <div class="course-card__stats">
              <span class="course-card__stat">📖 ${lessons} lessons</span>
              <span class="course-card__stat">⭐ 4.8</span>
            </div>
          </div>
          <div class="course-card__footer">
            <span class="course-card__price ${isFree ? 'free-price' : ''}">
              ${isFree ? 'Free' : '$' + c.price}
            </span>
            <button class="course-card__enroll-btn"
                    onclick="event.stopPropagation(); homeEnroll('${c.id}', this)">
              🚀 Enroll
            </button>
          </div>
        </article>`;
    }).join('');

  } catch {
    grid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:var(--space-10);">
        <div style="font-size:2.5rem; margin-bottom:var(--space-3);">⚡</div>
        <p style="color:var(--color-text-secondary);">Courses loading soon — check back shortly!</p>
        <button class="btn btn-primary" style="margin-top:var(--space-4);"
                onclick="Router.navigate('courses')">Browse All Courses</button>
      </div>`;
  }
}










/* ─── Quick Enroll from Home ────────────────────────────── */
async function homeEnroll(courseId, btn) {
  if (!Auth.isLoggedIn()) {
    Toast.show('Please log in to enroll.', 'warning');
    Router.navigate('login');
    return;
  }
  btn.disabled = true;
  btn.classList.add('loading');
  btn.textContent = '';
  try {
    await CoursesAPI.enroll(courseId);
    btn.classList.remove('loading');
    btn.classList.add('enrolled');
    btn.textContent = '✅ Enrolled';
    Toast.show('🎉 Enrolled! Go to Dashboard to start.', 'success');
  } catch (err) {
    btn.disabled = false;
    btn.classList.remove('loading');
    btn.textContent = '🚀 Enroll';
    const msg = err?.message || 'Enrollment failed.';
    if (msg.toLowerCase().includes('already')) {
      btn.textContent = '✅ Enrolled';
      btn.disabled = true;
      Toast.show('Already enrolled.', 'info');
    } else {
      Toast.show(msg, 'error');
    }
  }
}

/* ─── Instructors (from catalog teachers) ───────────────── */
async function loadInstructors() {
  const grid = document.getElementById('instructors-grid');
  if (!grid) return;

  try {
    const courses = await CoursesAPI.publicCatalog();
    const teacherMap = {};
    (courses || []).forEach(c => {
      if (c.teacher?.id && !teacherMap[c.teacher.id]) {
        teacherMap[c.teacher.id] = { ...c.teacher, courseCount: 1 };
      } else if (c.teacher?.id) {
        teacherMap[c.teacher.id].courseCount++;
      }
    });

    const teachers = Object.values(teacherMap).slice(0, 4);

    if (!teachers.length) {
      grid.innerHTML = `
        ${[1, 2, 3, 4].map(() => `
          <div class="instructor-mini-card">
            <div class="instructor-mini-card__avatar" style="background:var(--gradient-soft);color:var(--color-text-muted);">👤</div>
            <div class="instructor-mini-card__name">Expert Instructor</div>
            <div class="instructor-mini-card__role">Course Creator</div>
          </div>`).join('')}`;
      return;
    }

    grid.innerHTML = teachers.map(t => {
      const initials = (t.fullName || '?').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      return `
        <div class="instructor-mini-card">
          <div class="instructor-mini-card__avatar">${initials}</div>
          <div class="instructor-mini-card__name">${escapeHtml(t.fullName || 'Instructor')}</div>
          <div class="instructor-mini-card__role">Course Instructor</div>
          <div class="instructor-mini-card__stats">
            <div class="instructor-mini-card__stat">
              <div class="instructor-mini-card__stat-val">${t.courseCount}</div>
              <div class="instructor-mini-card__stat-label">Courses</div>
            </div>
            <div class="instructor-mini-card__stat">
              <div class="instructor-mini-card__stat-val">4.9★</div>
              <div class="instructor-mini-card__stat-label">Rating</div>
            </div>
          </div>
        </div>`;
    }).join('');

  } catch {
    // Silently show placeholders
    grid.innerHTML = [1, 2, 3, 4].map((_, i) => `
      <div class="instructor-mini-card">
        <div class="instructor-mini-card__avatar">${['AK', 'SM', 'MH', 'JD'][i]}</div>
        <div class="instructor-mini-card__name">${['Ahmed Kamal', 'Sara Mohamed', 'Mohamed Hassan', 'John Doe'][i]}</div>
        <div class="instructor-mini-card__role">Senior Instructor</div>
        <div class="instructor-mini-card__stats">
          <div class="instructor-mini-card__stat">
            <div class="instructor-mini-card__stat-val">${[12, 8, 15, 6][i]}</div>
            <div class="instructor-mini-card__stat-label">Courses</div>
          </div>
          <div class="instructor-mini-card__stat">
            <div class="instructor-mini-card__stat-val">4.9★</div>
            <div class="instructor-mini-card__stat-label">Rating</div>
          </div>
        </div>
      </div>`).join('');
  }
}

/* ─── Testimonials ───────────────────────────────────────── */
function renderTestimonials() {
  const reviews = [
    { text: 'DroosOnline completely transformed my career. I went from a complete beginner to landing a full-stack developer job in just 10 months. The courses are incredibly practical.', name: 'Ahmed Kamal', role: 'Full-Stack Developer', initials: 'AK', stars: 5 },
    { text: 'The UI/UX design courses here are world-class. The instructor feedback and community support helped me build a portfolio that got me hired at a top agency.', name: 'Sara Mohamed', role: 'UI/UX Designer', initials: 'SM', stars: 5 },
    { text: 'I\'ve tried many online platforms but DroosOnline stands out. The structured learning paths and real projects make all the difference. Highly recommended!', name: 'Khaled Hassan', role: 'Data Scientist', initials: 'KH', stars: 5 },
    { text: 'Excellent platform for learning at your own pace. The instructors are real experts and the quizzes really help reinforce what you learn. Worth every penny!', name: 'Layla Ahmed', role: 'Mobile Developer', initials: 'LA', stars: 5 },
    { text: 'I upgraded my skills in cybersecurity and got a promotion within 3 months. The content is always up-to-date and very relevant to current industry needs.', name: 'Omar Sayed', role: 'Security Engineer', initials: 'OS', stars: 5 },
    { text: 'Best investment I ever made in my education. The certificate I earned from DroosOnline opened doors I never thought possible. Thank you for this amazing platform!', name: 'Nour Ibrahim', role: 'Product Manager', initials: 'NI', stars: 5 },
  ];

  return reviews.slice(0, 3).map(r => `
    <div class="testimonial-card">
      <div class="testimonial-card__stars">${'⭐'.repeat(r.stars)}</div>
      <div class="testimonial-card__quote">"</div>
      <p class="testimonial-card__text">${r.text}</p>
      <div class="testimonial-card__author">
        <div class="testimonial-card__avatar">${r.initials}</div>
        <div>
          <div class="testimonial-card__name">${r.name}</div>
          <div class="testimonial-card__role">${r.role}</div>
        </div>
      </div>
    </div>`).join('');
}

/* ─── Skeleton Loaders ───────────────────────────────────── */
function renderCourseSkeleton(count = 3) {
  return Array.from({ length: count }, () => `
    <div class="course-card course-card--skeleton">
      <div class="course-card__thumb"></div>
      <div class="course-card__body">
        <div class="skeleton skeleton-text w-1/2 h-4"></div>
        <div class="skeleton skeleton-text w-full h-5" style="margin-top:8px;"></div>
        <div class="skeleton skeleton-text w-3/4 h-4"></div>
        <div class="skeleton skeleton-text w-1/2 h-4" style="margin-top:12px;"></div>
      </div>
      <div class="course-card__footer">
        <div class="skeleton skeleton-text w-1/2 h-5"></div>
        <div class="skeleton" style="width:80px;height:30px;border-radius:999px;"></div>
      </div>
    </div>`).join('');
}

function renderInstructorSkeletons() {
  return Array.from({ length: 4 }, () => `
    <div class="instructor-mini-card">
      <div class="skeleton" style="width:64px;height:64px;border-radius:50%;margin:0 auto var(--space-3);"></div>
      <div class="skeleton skeleton-text w-3/4 h-5" style="margin:0 auto var(--space-2);"></div>
      <div class="skeleton skeleton-text w-1/2 h-4" style="margin:0 auto;"></div>
    </div>`).join('');
}

/* ─── Counter Animation ──────────────────────────────────── */
function animateCounters() {
  const items = document.querySelectorAll('.stat-item__value[data-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '+';
      const dur = 1800;
      const step = 16;
      const inc = target / (dur / step);
      let cur = 0;

      const timer = setInterval(() => {
        cur += inc;
        if (cur >= target) {
          cur = target;
          clearInterval(timer);
        }
        el.textContent = Math.floor(cur).toLocaleString() + suffix;
      }, step);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  items.forEach(el => observer.observe(el));
}

/* ─── Wire Router + Expose ───────────────────────────────── */
window.renderHomePage = renderHomePage;
window.heroSearch = heroSearch;
window.homeEnroll = homeEnroll;