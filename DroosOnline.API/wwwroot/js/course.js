/* ============================================================
   DroosOnline – Course Detail Page (course.js)
   Route: #course?id=X
   ============================================================ */

/* ─── Entry Point ────────────────────────────────────────── */
//async function renderCourseDetailPage(params = {}) {
//  const courseId = params.id;
//  if (!courseId) { Router.navigate('courses'); return; }

//  // Loading shell
//  setPage(`
//    <div class="cd-loader">
//      <div class="loader-ring" style="width:56px;height:56px;border-width:4px;"></div>
//    </div>
//  `);

//  let course, enrolled = false;


//  try {
//    course = await CoursesAPI.fullContent(courseId);
//  } catch (err) {

//    try {
//      const catalog = await CoursesAPI.publicCatalog();
//      course = (catalog || []).find(c => String(c.id) === String(courseId));
//    } catch { course = null; }

//    if (!course) {
//      setPage(`
//        <div class="empty-state section">
//          <div class="empty-icon">📭</div>
//          <h3>Course Not Found</h3>
//          <p>${escapeHtml(err?.message || 'This course could not be loaded.')}</p>
//          <br>
//          <button class="btn btn-primary" onclick="Router.navigate('courses')">
//            ← Back to Courses
//          </button>
//        </div>`);
//      return;
//    }
//  }


//  if (Auth.isLoggedIn() && Auth.isStudent()) {
//    try {
//      const myCourses = await EnrollmentsAPI.myCourses();
//      enrolled = (myCourses || []).some(e =>
//        String(e.courseId || e.course?.id) === String(courseId)
//      );
//    } catch { /* ignore */ }
//  }

//  renderCourseUI(course, enrolled, courseId);
//}



async function renderCourseDetailPage(params = {}) {
    const courseId = params.id;
    if (!courseId) { Router.navigate('courses'); return; }

    setPage(`
    <div class="cd-loader">
      <div class="loader-ring" style="width:56px;height:56px;border-width:4px;"></div>
    </div>
  `);

    let course, enrolled = false;

    try {
        course = await CoursesAPI.fullContent(courseId);

        // جيب teacherName من catalog لو مش موجود في fullContent
        if (!course.teacher?.fullName && !course.teacherName) {
            try {
                const catalog = await CoursesAPI.publicCatalog();
                const match = catalog.find(c => String(c.id) === String(courseId));
                if (match) course.teacherName = match.teacherName;
            } catch { }
        }

    } catch (err) {
        try {
            const catalog = await CoursesAPI.publicCatalog();
            course = (catalog || []).find(c => String(c.id) === String(courseId));
        } catch { course = null; }

        if (!course) {
            setPage(`
        <div class="empty-state section">
          <div class="empty-icon">📭</div>
          <h3>Course Not Found</h3>
          <p>${escapeHtml(err?.message || 'This course could not be loaded.')}</p>
          <br>
          <button class="btn btn-primary" onclick="Router.navigate('courses')">
            ← Back to Courses
          </button>
        </div>`);
            return;
        }
    }

    if (Auth.isLoggedIn() && Auth.isStudent()) {
        try {
            const myCourses = await EnrollmentsAPI.myCourses();
            enrolled = (myCourses || []).some(e =>
                String(e.courseId || e.course?.id) === String(courseId)
            );
        } catch { /* ignore */ }
    }

    renderCourseUI(course, enrolled, courseId);
}





/* ─── Render Full Course Page ────────────────────────────── */


function renderCourseUI(course, enrolled, courseId) {
  const title = escapeHtml(course.title || 'Untitled Course');
  const desc = escapeHtml(course.description || '');
  //const instructor = course.teacher?.fullName || course.teacherName || 'Instructor';
    const instructor =
        course.teacher?.fullName ||
        course.teacherName ||
        course.teacher?.name ||
        'Unknown Instructor';
  const initials = getInitialsFrom(instructor);
  const price = course.price;
  const isFree = !price || price === 0;
  const priceLabel = isFree ? 'Free' : `$${price}`;
  const lessons = course.lessons || [];
  const lessonCount = lessons.length || course.lessonsCount || 0;
  const createdAt = course.createdAt
    ? new Date(course.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })
    : 'N/A';

  // Compute totals

  const videoLessons = lessons.filter(l => (l.lessonType || '').toLowerCase() === 'recorded').length;
  const quizLessons = lessons.filter(l => (l.lessonType || '').toLowerCase() === 'quiz').length;
  const liveLessons = lessons.filter(l => (l.lessonType || '').toLowerCase() === 'live').length;

  // What you'll learn (generic if not from API)
  const learnItems = [
    'Build real-world projects from scratch',
    'Understand core concepts deeply',
    'Apply best practices and patterns',
    'Get hands-on with quizzes and exercises',
    'Learn from an industry professional',
    'Earn a shareable certificate',
  ];

  setPage(`
    <div>
 
      <!-- ════════ HERO ════════ -->
      <div class="cd-hero">
        <div class="container">
          <div class="cd-hero__grid">
 
            <!-- Left: Info -->
            <div>
              <div class="cd-breadcrumb">
                <a onclick="Router.navigate('home')">Home</a>
                <span>›</span>
                <a onclick="Router.navigate('courses')">Courses</a>
                <span>›</span>
                <span style="color:rgba(255,255,255,.75);">${title}</span>
              </div>
 
              <div class="cd-tag">📚 Online Course</div>
 
              <h1 class="cd-title">${title}</h1>
 
              ${desc ? `<p class="cd-description">${desc}</p>` : ''}
 
              <!-- Rating row -->
              <div class="cd-rating">
                <span class="cd-rating__stars">★★★★★</span>
                <span class="cd-rating__score">4.9</span>
                <span class="cd-rating__count">(2,400+ ratings)</span>
              </div>
 
              <!-- Teacher row -->
              <div class="cd-teacher-row">
                <div class="cd-teacher-avatar">${initials}</div>
                <div class="cd-teacher-name">
                  Created by <strong>${escapeHtml(instructor)}</strong>
                </div>
              </div>
 
              <!-- Meta -->
              <div class="cd-meta">
                <div class="cd-meta__item">
                  📅 Last updated <strong>${createdAt}</strong>
                </div>
                <div class="cd-meta__item">
                  📖 <strong>${lessons.length}</strong> lessons
                </div>
                ${videoLessons ? `<div class="cd-meta__item">🎬 <strong>${videoLessons}</strong> videos</div>` : ''}
                ${quizLessons ? `<div class="cd-meta__item">❓ <strong>${quizLessons}</strong> quizzes</div>` : ''}
                ${liveLessons ? `<div class="cd-meta__item">🔴 <strong>${liveLessons}</strong> live sessions</div>` : ''}
                <div class="cd-meta__item">
                  ${course.isPublished
      ? '🟢 <strong>Published</strong>'
      : '🔴 <strong>Draft</strong>'}
                </div>
              </div>
 
              <!-- Tags -->
              <div class="cd-tags">
                <span class="cd-tag-pill">📱 All Devices</span>
                <span class="cd-tag-pill">♾️ Lifetime Access</span>
                <span class="cd-tag-pill">🏆 Certificate</span>
                ${isFree ? '<span class="cd-tag-pill" style="background:rgba(16,185,129,.2);border-color:rgba(16,185,129,.3);color:#6ee7b7;">🆓 Free</span>' : ''}
              </div>
            </div>
 
            <!-- Right: Enroll Card -->
            <div>
              <div class="cd-enroll-card" id="cd-enroll-card">
                <div class="cd-enroll-preview">
                ${course.thumbnailUrl
      ? `<img src="https://localhost:7107${course.thumbnailUrl}" 
                          alt="${title}"
                          style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`
      : `📚`
    }
              </div>
                <div class="cd-enroll-body">
 
                  <div class="cd-enroll-price ${isFree ? 'free' : ''}">
                    ${priceLabel}
                    ${!isFree ? `<span style="font-size:var(--text-base);color:var(--color-text-muted);font-weight:400;margin-left:var(--space-2);">
                      <s>$${Math.round(price * 1.5)}</s>
                    </span>` : ''}
                  </div>
 
                  <!-- Enroll / Continue Button -->
                  <button
                    id="cd-enroll-btn"
                    class="cd-enroll-btn ${enrolled ? 'enrolled' : ''}"
                    onclick="handleCdEnroll('${courseId}')"
                    ${enrolled ? 'disabled' : ''}
                  >
                    ${enrolled
      ? '✅ Already Enrolled'
      : `🚀 Enroll ${isFree ? 'for Free' : 'Now'}`}
                  </button>
 
                  <!-- Go to course button (if enrolled) -->
                  ${enrolled ? `
                  <button class="cd-go-btn" onclick="Router.navigate('lesson', {courseId:'${courseId}'})">
                    ▶ Continue Learning →
                  </button>` : ''}
 
                  <!-- Guarantee -->
                  <p class="cd-guarantee">
                    🔒 30-day money-back guarantee
                  </p>
 
                  <!-- Includes -->
                  <div class="cd-includes">

                    <div class="cd-include-item"><span>📖</span><span>${lessons.length} lessons total</span></div>
                    <span class="cd-section-count">${lessonCount} lessons</span>
                    <div class="cd-include-item"><span>📱</span><span>Access on all devices</span></div>
                    <div class="cd-include-item"><span>♾️</span><span>Full lifetime access</span></div>
                    <div class="cd-include-item"><span>🏆</span><span>Certificate of completion</span></div>
                    ${videoLessons ? `<div class="cd-include-item"><span>🎬</span><span>${videoLessons} video lessons</span></div>` : ''}
                    ${quizLessons ? `<div class="cd-include-item"><span>❓</span><span>${quizLessons} knowledge quizzes</span></div>` : ''}
                    ${!Auth.isLoggedIn() ? `
                    <div style="margin-top:var(--space-3);padding-top:var(--space-3);border-top:1px solid var(--color-border);font-size:var(--text-xs);color:var(--color-text-muted);text-align:center;">
                      <a onclick="Router.navigate('login')" style="color:var(--color-primary);cursor:pointer;font-weight:600;">Sign in</a>
                      to enroll in this course
                    </div>` : ''}
                  </div>
 
                </div>
              </div>
            </div>
 
          </div>
        </div>
      </div>
 
      <!-- ════════ BODY ════════ -->
      <div class="cd-body">
        <div class="container">
          <div class="cd-body-grid">
 
            <!-- Main content -->
            <div>
 
              <!-- What You'll Learn -->
              <div class="cd-section">
                <h2 class="cd-section-title">🎯 What You'll Learn</h2>
                <div class="cd-learn-grid">
                  ${learnItems.map(item => `
                    <div class="cd-learn-item">${item}</div>`).join('')}
                </div>
              </div>
 
              <!-- Course Content -->
              <div class="cd-section">
                <h2 class="cd-section-title">
                  📖 Course Content
                  <span class="cd-section-count">${lessons.length} lessons</span>

                  <div class="cd-include-item"><span>📖</span><span>${lessonCount} lessons total</span></div>
                </h2>
 
                ${lessons.length
      ? `<div class="cd-lessons">
                      ${lessons.map((l, i) => renderLessonRow(l, i, courseId)).join('')}
                    </div>`
      : `<div class="empty-state" style="padding:var(--space-10) 0;">
                      <div class="empty-icon">📭</div>
                      <p>No lessons added yet.</p>
                    </div>`
    }
              </div>
 
              <!-- Instructor -->
              <div class="cd-section">
                <h2 class="cd-section-title">👤 Your Instructor</h2>
                <div class="cd-instructor-card">
                  <div class="cd-instructor-card__avatar">${initials}</div>
                  <div style="flex:1; min-width:0;">
                    <div class="cd-instructor-card__name">${escapeHtml(instructor)}</div>
                    <div class="cd-instructor-card__stats">
                      <span class="cd-instructor-card__stat">⭐ 4.9 rating</span>
                      <span class="cd-instructor-card__stat">🎓 2,400+ students</span>
                      <span class="cd-instructor-card__stat">📚 ${Math.max(1, Math.floor(Math.random() * 8) + 2)} courses</span>
                    </div>
                    <p class="cd-instructor-card__bio">
                      Expert instructor with years of industry experience.
                      Passionate about teaching and helping students achieve their goals through
                      practical, hands-on learning.
                    </p>
                  </div>
                </div>
              </div>
 
            </div>
 
            <!-- Sidebar -->
            <div class="cd-sidebar">
 
              <!-- Course Stats Widget -->
              <div class="cd-widget">
                <div class="cd-widget__head">📊 Course Details</div>
                <div class="cd-widget__body">
                  ${[
      ['📖', 'Lessons', lessons.length],
      ['📖', 'Lessons', lessonCount],
      ['🎬', 'Videos', videoLessons || 0],
      ['❓', 'Quizzes', quizLessons || 0],
      ['🔴', 'Live', liveLessons || 0],
      ['📅', 'Updated', createdAt],
      ['🌐', 'Language', 'English'],
      ['📜', 'Certificate', 'Yes'],
    ].map(([icon, label, val]) => `
                    <div class="cd-widget-stat-row">
                      <span class="cd-widget-stat-label">${icon} ${label}</span>
                      <span class="cd-widget-stat-val">${val}</span>
                    </div>`).join('')}
                </div>
              </div>
 
              <!-- Share Widget -->
              <div class="cd-widget">
                <div class="cd-widget__head">🔗 Share this Course</div>
                <div class="cd-widget__body">
                  <div style="display:flex; gap:var(--space-3);">
                    ${['𝕏 Twitter', 'in LinkedIn', '📧 Email'].map(s => `
                      <button onclick="Toast.show('Link copied! 📋','success')"
                              style="flex:1;padding:var(--space-2) var(--space-3);background:var(--color-surface-2);border:1.5px solid var(--color-border);border-radius:var(--radius-md);font-family:var(--font-body);font-size:var(--text-xs);font-weight:600;color:var(--color-text-secondary);cursor:pointer;transition:var(--transition-fast);"
                              onmouseover="this.style.borderColor='var(--color-primary)';this.style.color='var(--color-primary)';"
                              onmouseout="this.style.borderColor='var(--color-border)';this.style.color='var(--color-text-secondary)';">
                        ${s}
                      </button>`).join('')}
                  </div>
                </div>
              </div>
 
              <!-- Related / Explore More -->
              <div class="cd-widget">
                <div class="cd-widget__head">✨ Explore More</div>
                <div class="cd-widget__body" style="padding:var(--space-4);">
                  <button class="btn btn-secondary" style="width:100%; margin-bottom:var(--space-3);"
                          onclick="Router.navigate('courses')">
                    🔍 Browse All Courses
                  </button>
                  ${Auth.isLoggedIn() ? `
                  <button class="btn btn-secondary" style="width:100%;"
                          onclick="Router.navigate('dashboard')">
                    📊 My Dashboard
                  </button>` : `
                  <button class="btn btn-primary" style="width:100%;"
                          onclick="Router.navigate('register')">
                    🎓 Join for Free
                  </button>`}
                </div>
              </div>
 
            </div>
          </div>
        </div>
      </div>
 
    </div>
  `);
}

/* ─── Lesson Row ─────────────────────────────────────────── */
function renderLessonRow(lesson, index, courseId) {
  const typeKey = (lesson.lessonType || '').toLowerCase();
  const typeMap = {
    'recorded': { label: '🎬 Video', cls: 'cd-badge-video' },
    'live': { label: '🔴 Live', cls: 'cd-badge-live' },
    'quiz': { label: '❓ Quiz', cls: 'cd-badge-quiz' },
  };
  const type = typeMap[typeKey] || { label: '📄 Lesson', cls: 'cd-badge-default' };

  return `
    <div class="cd-lesson-item"
         onclick="Router.navigate('lesson', {courseId:'${courseId}', lessonId:'${lesson.id}'})">
      <div class="cd-lesson-num">${String(index + 1).padStart(2, '0')}</div>
      <div class="cd-lesson-info">
        <div class="cd-lesson-title">
          ${escapeHtml(lesson.title || `Lesson ${index + 1}`)}
        </div>
        ${lesson.description ? `
          <div class="cd-lesson-meta">
            ${escapeHtml(lesson.description).substring(0, 70)}${lesson.description.length > 70 ? '…' : ''}
          </div>` : ''}
      </div>
      <span class="cd-lesson-badge ${type.cls}">${type.label}</span>
    </div>`;
}

/* ─── Enroll Handler ─────────────────────────────────────── */
async function handleCdEnroll(courseId) {
  if (!Auth.isLoggedIn()) {
    Toast.show('Please log in to enroll in this course.', 'warning');
    Router.navigate('login');
    return;
  }

  const btn = document.getElementById('cd-enroll-btn');
  if (!btn || btn.disabled) return;

  btn.disabled = true;
  btn.classList.add('loading');
  btn.innerHTML = '';

  try {
    await CoursesAPI.enroll(courseId);

    btn.classList.remove('loading');
    btn.classList.add('enrolled');
    btn.innerHTML = '✅ Enrolled Successfully!';

    
    const card = document.getElementById('cd-enroll-card');
    const body = card?.querySelector('.cd-enroll-body');
    if (body && !body.querySelector('.cd-go-btn')) {
      const goBtn = document.createElement('button');
      goBtn.className = 'cd-go-btn';
      goBtn.innerHTML = '▶ Continue Learning →';
      goBtn.onclick = () => Router.navigate('lesson', { courseId });
      btn.insertAdjacentElement('afterend', goBtn);
    }

    Toast.show('🎉 Enrolled! Redirecting to your course…', 'success');
    setTimeout(() => Router.navigate('lesson', { courseId }), 2000);

  } catch (err) {
    btn.disabled = false;
    btn.classList.remove('loading');
    btn.innerHTML = '🚀 Enroll Now';

    const msg = err?.message || 'Enrollment failed.';
    if (err?.status === 400 || msg.toLowerCase().includes('already')) {
      btn.classList.add('enrolled');
      btn.innerHTML = '✅ Already Enrolled';
      btn.disabled = true;
      Toast.show('You are already enrolled in this course.', 'info');
    } else {
      Toast.show(msg, 'error');
    }
  }
}

/* ─── Helpers ────────────────────────────────────────────── */
function getInitialsFrom(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderCourseDetailPage = renderCourseDetailPage;
window.handleCdEnroll = handleCdEnroll;