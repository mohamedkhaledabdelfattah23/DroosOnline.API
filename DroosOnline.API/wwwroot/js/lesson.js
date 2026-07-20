/* ============================================================
   DroosOnline – Lesson Page (lesson.js)
   Routes: #lesson?courseId=X&lessonId=Y
   ============================================================ */

/* ─── State ─────────────────────────────────────────────────── */
const LessonState = {
  courseId: null,
  lessonId: null,
  lessons: [],       
  currentIndex: 0,
  completed: new Set(),
  resources: [],
  recorded: null,
  activeTab: 'description',
  courseTitle: '',
};



/* ─── Entry Point ────────────────────────────────────────────── */
async function renderLessonPage(params = {}) {
  if (!Auth.requireAuth()) return;

  const { courseId, lessonId } = params;

  if (!courseId) {
    Router.navigate('dashboard');
    return;
  }

  // Reset state
  LessonState.courseId = courseId;
  LessonState.lessonId = lessonId || null;
  LessonState.lessons = [];
  LessonState.resources = [];
  LessonState.recorded = null;
  LessonState.activeTab = 'description';

  // Render dark shell immediately
  setPage(`
    <div class="lesson-page">
      <div class="lesson-topbar">
        <button class="lesson-topbar__back"
                onclick="Router.navigate('course', {id:'${courseId}'})">
          ← Back
        </button>
        <div class="lesson-topbar__divider"></div>
        <div class="lesson-topbar__course-title" id="topbar-course-title">
          Loading…
        </div>
      </div>
 
      <div class="lesson-main">
        <div class="lesson-loading">
          <div class="loader-ring" style="border-color:rgba(255,255,255,0.1); border-top-color:#4f46e5;"></div>
          <span>Loading lesson…</span>
        </div>
      </div>
 
      <div class="lesson-sidebar">
        <div class="lesson-sidebar__head">
          <div class="lesson-sidebar__title">Course Content</div>
        </div>
        <div style="padding:var(--space-4); color:rgba(255,255,255,0.3); font-size:var(--text-sm);">
          Loading lessons…
        </div>
      </div>
    </div>
  `);

  // 1. Fetch all lessons for the course
  try {
    const lessonsData = await LessonsAPI.byCourse(courseId);
    LessonState.lessons = Array.isArray(lessonsData) ? lessonsData : [];
  } catch (err) {
    showLessonError(`Could not load lessons: ${err.message || 'Unknown error'}`);
    return;
  }

  if (!LessonState.lessons.length) {
    showLessonError('This course has no lessons yet.');
    return;
  }

  // Sort lessons by order
  LessonState.lessons.sort((a, b) => (a.lessonOrder ?? 0) - (b.lessonOrder ?? 0));

  // 2. Determine which lesson to show
  if (lessonId) {
    LessonState.currentIndex = LessonState.lessons.findIndex(
      l => String(l.id) === String(lessonId)
    );
    if (LessonState.currentIndex === -1) LessonState.currentIndex = 0;
  } else {
    LessonState.currentIndex = 0;
  }

  // 3. Try to get course title from cached catalog or course detail
  try {
    const catalog = await CoursesAPI.publicCatalog();
    const course = (catalog || []).find(c => String(c.id) === String(courseId));
    LessonState.courseTitle = course?.title || `Course #${courseId}`;
  } catch {
    LessonState.courseTitle = `Course #${courseId}`;
  }

  // 4. Render full lesson UI
  await loadLesson(LessonState.currentIndex);
}

/* ─── Load & Render a Specific Lesson ───────────────────────── */
async function loadLesson(index) {
  LessonState.currentIndex = index;
  const lesson = LessonState.lessons[index];
  if (!lesson) return;

  LessonState.lessonId = lesson.id;

  // Fetch resources and recorded in parallel
  //const [resources, recorded] = await Promise.allSettled([
  //  ResourcesAPI.byLesson(lesson.id),
  //  RecordedAPI.byLesson(lesson.id),
    //]);

    const [resources, recorded, assignments] = await Promise.allSettled([
        ResourcesAPI.byLesson(lesson.id),
        RecordedAPI.byLesson(lesson.id),
        api.get(`/api/Assignments/lesson/${lesson.id}`).catch(() => []),
    ]);

    LessonState.assignments = assignments.status === 'fulfilled'
        ? (Array.isArray(assignments.value) ? assignments.value : [])
        : [];



  LessonState.resources = resources.status === 'fulfilled' && Array.isArray(resources.value)
    ? resources.value
    : [];

  LessonState.recorded = recorded.status === 'fulfilled'
    ? (Array.isArray(recorded.value) ? recorded.value[0] : recorded.value)
    : null;

    LessonState.assignments = assignments.status === 'fulfilled' && Array.isArray(assignments.value)
        ? assignments.value
        : [];

  // Render full page
  renderLessonUI();
}

/* ─── Full Page Render ───────────────────────────────────────── */
function renderLessonUI() {
  const lesson = LessonState.lessons[LessonState.currentIndex];
  const total = LessonState.lessons.length;
  const current = LessonState.currentIndex;
  const progress = total > 0
    ? Math.round((LessonState.completed.size / total) * 100)
    : 0;
  const isCompleted = LessonState.completed.has(String(lesson.id));

  const typeMap = {
    'recorded': { label: '🎬 Video', badge: 'video' },
    'live': { label: '🔴 Live', badge: 'live' },
    'quiz': { label: '❓ Quiz', badge: 'quiz' },
  };
  const typeKey = (lesson.lessonType || '').toLowerCase();
  const typeInfo = typeMap[typeKey] || { label: '📄 Lesson', badge: 'lesson' };

  setPage(`
    <div class="lesson-page">
 
      <!-- Top Bar -->
      <div class="lesson-topbar">
        <button class="lesson-topbar__back"
                onclick="Router.navigate('course', {id:'${LessonState.courseId}'})">
          ← Back to Course
        </button>
        <div class="lesson-topbar__divider"></div>
        <div class="lesson-topbar__course-title">
          ${escapeHtml(LessonState.courseTitle)}
        </div>
        <div class="lesson-topbar__progress">
          <div class="lesson-topbar__progress-bar">
            <div class="lesson-topbar__progress-fill" style="width:${progress}%"></div>
          </div>
          <span class="lesson-topbar__progress-label">
            ${LessonState.completed.size}/${total} done
          </span>
        </div>
      </div>
 
      <!-- Main Content -->
      <div class="lesson-main">
 
        <!-- Video Player -->
        <div class="lesson-player">
          <div class="lesson-player__wrap">
            ${renderVideoPlayer(lesson, LessonState.recorded)}
          </div>
        </div>
 
        <!-- Lesson Info -->
        <div class="lesson-info">
          <div class="lesson-info__header">
            <div style="flex:1; min-width:0;">
              <div class="lesson-info__meta">
                <span class="lesson-info__type-badge lesson-info__type-badge--${typeInfo.badge}">
                  ${typeInfo.label}
                </span>
                <span class="lesson-info__order">
                  Lesson ${current + 1} of ${total}
                </span>
              </div>
              <h1 class="lesson-info__title">
                ${escapeHtml(lesson.title || `Lesson ${current + 1}`)}
              </h1>
            </div>
 
            <!-- Mark Complete Button -->
            <button
                id="mark-complete-btn"
                ...
            >...</button>

              
              ${lesson.quizzes?.length > 0 ? `
                <button class="btn btn-secondary"
                        style="margin-top:var(--space-3);"
                        onclick="Router.navigate('quiz', {id:'${lesson.quizzes[0].id}'})">
                  ❓ Take Quiz
                </button>
              ` : ''}



            <button
              id="mark-complete-btn"
              class="lesson-complete-btn ${isCompleted ? 'completed' : ''}"
              onclick="handleMarkComplete('${lesson.id}')"
              ${isCompleted ? 'disabled' : ''}
            >
              ${isCompleted
      ? '<span>✅</span> Completed'
      : '<span>○</span> Mark Complete'}
            </button>


          </div>
 
          ${lesson.description
      ? `<p class="lesson-info__desc">${escapeHtml(lesson.description)}</p>`
      : ''}
        </div>
 
        <!-- Tabs -->
        <div class="lesson-tabs">
          <button class="lesson-tab ${LessonState.activeTab === 'description' ? 'active' : ''}"
                  onclick="switchTab('description')">
            📄 Overview
          </button>
          <button class="lesson-tab ${LessonState.activeTab === 'resources' ? 'active' : ''}"
                  onclick="switchTab('resources')">
            📎 Resources
            ${LessonState.resources.length
      ? `<span class="lesson-tab-count">${LessonState.resources.length}</span>`
      : ''}
          </button>
          <button class="lesson-tab ${LessonState.activeTab === 'assignments' ? 'active' : ''}"
        onclick="switchTab('assignments')">
          📝 Assignments
          ${LessonState.assignments.length
                  ? `<span class="lesson-tab-count">${LessonState.assignments.length}</span>`
                  : ''}
        </button>
          ${LessonState.recorded?.videoUrl ? `
          <button class="lesson-tab ${LessonState.activeTab === 'video' ? 'active' : ''}"
                  onclick="switchTab('video')">
            🎬 Video Info
          </button>` : ''}
        </div>
 
        <!-- Tab Panels -->
        <div id="tab-description"
             class="lesson-tab-panel ${LessonState.activeTab === 'description' ? 'active' : ''}">
          <div class="lesson-description">
            ${lesson.description
      ? escapeHtml(lesson.description)
      : '<span style="color:rgba(255,255,255,0.25);">No description provided for this lesson.</span>'}
          </div>
          ${lesson.lessonType?.toLowerCase() === 'live'
      ? renderLiveSessionInfo()
      : ''}
        </div>
 
        <div id="tab-resources"
             class="lesson-tab-panel ${LessonState.activeTab === 'resources' ? 'active' : ''}">
          ${renderResourcesList()}
        </div>
        <div id="tab-assignments"
          class="lesson-tab-panel ${LessonState.activeTab === 'assignments' ? 'active' : ''}">
          ${renderAssignmentsList()}
        </div>
 
        ${LessonState.recorded?.videoUrl ? `
        <div id="tab-video"
             class="lesson-tab-panel ${LessonState.activeTab === 'video' ? 'active' : ''}">
          ${renderVideoInfo()}
        </div>` : ''}
 
        <!-- Prev / Next Navigation -->
        <div class="lesson-nav">
          <button class="lesson-nav__btn"
                  onclick="navigateLesson(${current - 1})"
                  ${current === 0 ? 'disabled' : ''}>
            ← Previous
          </button>
 
          <div class="lesson-nav__info">
            ${current + 1} / ${total}
          </div>
 
          <button class="lesson-nav__btn lesson-nav__btn--next"
                  onclick="navigateLesson(${current + 1})"
                  ${current === total - 1 ? 'disabled' : ''}>
            Next →
          </button>
        </div>
 
      </div>
 
      <!-- Sidebar -->
      <div class="lesson-sidebar">
        <div class="lesson-sidebar__head">
          <div class="lesson-sidebar__title">Course Content</div>
          <div class="lesson-sidebar__progress">
            <div class="lesson-sidebar__progress-bar">
              <div class="lesson-sidebar__progress-fill" style="width:${progress}%"></div>
            </div>
            <span class="lesson-sidebar__progress-label">${progress}%</span>
          </div>
        </div>
 
        <div class="lesson-sidebar__list">
          ${LessonState.lessons.map((l, i) => renderSidebarItem(l, i)).join('')}
        </div>
      </div>
 
    </div>
  `);

  // Scroll active sidebar item into view
  setTimeout(() => {
    document.querySelector('.lesson-sidebar__item.active')
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, 100);
}

/* ─── Video Player ───────────────────────────────────────────── */

function renderVideoPlayer(lesson, recorded) {
  const typeKey = (lesson.lessonType || '').toLowerCase();
  const videoUrl = recorded?.videoUrl
    ? (recorded.videoUrl.startsWith('http')
      ? recorded.videoUrl
      : `https://localhost:7107${recorded.videoUrl}`)
    : '';
  const hasQuiz = lesson.quizzes?.length > 0;
  const quizId = lesson.quizzes?.[0]?.id;

  // ── LIVE ──────────────────────────────────────────────────────
  if (typeKey === 'live') {
    if (videoUrl) {
      return `
        <video class="lesson-player__video" controls preload="metadata" crossorigin="anonymous">
          <source src="${escapeHtml(videoUrl)}" type="video/mp4" />
          <source src="${escapeHtml(videoUrl)}" type="video/webm" />
          Your browser does not support the video tag.
        </video>`;
    }
    return `
      <div class="lesson-player__placeholder">
        <div class="lesson-player__placeholder-icon">🔴</div>
        <h3>Live Session</h3>
        <p>Your instructor will share the meeting link before the session begins.</p>
      </div>`;
  }

  // ── RECORDED — 
  if (typeKey === 'recorded' || typeKey === '' || typeKey === 'video') {

    if (!videoUrl) {
      return `
        <div class="lesson-player__placeholder">
          <div class="lesson-player__placeholder-icon">🎬</div>
          <h3>No Video Yet</h3>
          <p>No video has been uploaded for this lesson yet. Check back later.</p>
          ${hasQuiz ? `
            <button class="btn btn-secondary"
                    style="margin-top:var(--space-4);"
                    onclick="Router.navigate('quiz', {id:'${quizId}'})">
              ❓ Take Quiz
            </button>` : ''}
        </div>`;
    }

    // YouTube
    const ytId = extractYouTubeId(videoUrl);
    if (ytId) {
      return `
        <iframe class="lesson-player__iframe"
                src="https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
                title="${escapeHtml(lesson.title || 'Lesson Video')}">
        </iframe>`;
    }

    // Vimeo
    const vimeoId = extractVimeoId(videoUrl);
    if (vimeoId) {
      return `
        <iframe class="lesson-player__iframe"
                src="https://player.vimeo.com/video/${vimeoId}?title=0&byline=0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowfullscreen
                title="${escapeHtml(lesson.title || 'Lesson Video')}">
        </iframe>`;
    }

    
    return `
      <video class="lesson-player__video"
             controls
             controlsList="nodownload"
             preload="metadata">
        <source src="${escapeHtml(videoUrl)}" type="video/mp4" />
        <source src="${escapeHtml(videoUrl)}" type="video/webm" />
        <source src="${escapeHtml(videoUrl)}" type="video/ogg" />
        Your browser does not support the video tag.
      </video>`;
  }

  // ── QUIZ ONLY (typeKey === 'quiz')
  if (typeKey === 'quiz' && hasQuiz) {
    return `
      <div class="lesson-player__placeholder">
        <div class="lesson-player__placeholder-icon">❓</div>
        <h3>${escapeHtml(lesson.quizzes?.[0]?.title || 'Quiz')}</h3>
        <p>This lesson has a quiz. Click below to start!</p>
        <button class="btn btn-primary"
                style="margin-top:var(--space-4);"
                onclick="Router.navigate('quiz', {id:'${quizId}'})">
          🚀 Start Quiz
        </button>
      </div>`;
  }

  // ── Fallback ──────────────────────────────────────────────────
  return `
    <div class="lesson-player__placeholder">
      <div class="lesson-player__placeholder-icon">📄</div>
      <h3>Lesson Content</h3>
      <p>See the description and resources tabs below.</p>
    </div>`;
}
/* ─── Resources Tab ──────────────────────────────────────────── */
function renderResourcesList() {
  if (!LessonState.resources.length) {
    return `
      <div class="resources-empty">
        <span>📂</span>
        <p>No resources attached to this lesson.</p>
      </div>`;
  }

  const iconMap = {
    pdf: '📄', doc: '📝', docx: '📝',
    xls: '📊', xlsx: '📊',
    ppt: '📑', pptx: '📑',
    zip: '🗜️', rar: '🗜️',
    mp4: '🎬', mp3: '🎵',
    png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️',
    txt: '📃',
  };

  return `
    <div class="resources-list">
      ${LessonState.resources.map(r => {
    const ext = (r.fileName || '').split('.').pop().toLowerCase();
    const icon = iconMap[ext] || '📎';
    const name = escapeHtml(r.fileName || 'Resource');
    const url = r.filePath ? `https://localhost:7107${r.filePath}` : '#';
    const uploadedAt = r.uploadedAt
      ? new Date(r.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : '';

    return `
          <a class="resource-item"
             href="${escapeHtml(url)}"
             target="_blank"
             rel="noopener"
             download="${name}">
            <div class="resource-item__icon-wrap">${icon}</div>
            <div class="resource-item__info">
              <div class="resource-item__name">${name}</div>
              ${uploadedAt
        ? `<div class="resource-item__meta">Added ${uploadedAt}</div>`
        : ''}
            </div>
            <button class="resource-item__download"
                    onclick="event.stopPropagation(); downloadResource('${escapeHtml(url)}', '${name}')">
              ⬇ Download
            </button>
          </a>`;
  }).join('')}
    </div>`;
}

/* ─── Video Info Tab ─────────────────────────────────────────── */

function renderVideoInfo() {
  const rec = LessonState.recorded;
  if (!rec) return '';

  const duration = rec.duration ? formatDuration(rec.duration) : 'N/A';
  
  const fileName = rec.videoUrl
    ? rec.videoUrl.split('/').pop().split('?')[0]
    : 'video';

  return `
    <div style="display:flex; flex-direction:column; gap:var(--space-4);">
      <div style="display:flex; gap:var(--space-6);">
        <div>
          <div style="font-size:var(--text-xs); color:rgba(255,255,255,0.35); margin-bottom:4px;">Duration</div>
          <div style="font-size:var(--text-sm); font-weight:600; color:white;">⏱ ${duration}</div>
        </div>
        <div>
          <div style="font-size:var(--text-xs); color:rgba(255,255,255,0.35); margin-bottom:4px;">Type</div>
          <div style="font-size:var(--text-sm); font-weight:600; color:white;">🎬 Recorded</div>
        </div>
        <div>
          <div style="font-size:var(--text-xs); color:rgba(255,255,255,0.35); margin-bottom:4px;">File</div>
          <div style="font-size:var(--text-sm); font-weight:600; color:white; word-break:break-all;">
            ${escapeHtml(fileName)}
          </div>
        </div>
      </div>
    </div>`;
}



/* ─── Live Session Info ──────────────────────────────────────── */
function renderLiveSessionInfo() {
  return `
    <div style="margin-top:var(--space-5); padding:var(--space-5);
                background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.2);
                border-radius:var(--radius-lg);">
      <div style="font-size:var(--text-sm); font-weight:600; color:#fca5a5; margin-bottom:var(--space-2);">
        🔴 Live Session Instructions
      </div>
      <p style="font-size:var(--text-sm); color:rgba(255,255,255,0.5); line-height:var(--leading-relaxed);">
        This lesson has a live session component. Your instructor will share the meeting
        link before the session begins. Make sure you have a stable internet connection
        and a working microphone/camera.
      </p>
    </div>`;
}

/* ─── Sidebar Item ───────────────────────────────────────────── */
function renderSidebarItem(lesson, index) {
  const isActive = index === LessonState.currentIndex;
  const isCompleted = LessonState.completed.has(String(lesson.id));

  const typeIcons = {
    'recorded': '🎬',
    'live': '🔴',
    'quiz': '❓',
  };
  const icon = typeIcons[(lesson.lessonType || '').toLowerCase()] || '📄';

  return `
    <div class="lesson-sidebar__item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}"
         onclick="navigateLesson(${index})">
      <div class="lesson-sidebar__num">
        ${isCompleted ? '✓' : index + 1}
      </div>
      <div class="lesson-sidebar__item-info">
        <div class="lesson-sidebar__item-title">
          ${escapeHtml(lesson.title || `Lesson ${index + 1}`)}
        </div>
        <div class="lesson-sidebar__item-type">
          ${lesson.lessonType || 'Lesson'}
        </div>
      </div>
      <span class="lesson-sidebar__item-icon">${icon}</span>
    </div>`;
}

/* ─── Mark Complete ──────────────────────────────────────────── */
async function handleMarkComplete(lessonId) {
  const btn = document.getElementById('mark-complete-btn');
  if (!btn || btn.disabled) return;

  btn.disabled = true;
  btn.classList.add('loading');
  btn.innerHTML = '';

  try {
    await CoursesAPI.completeLesson(lessonId);
    LessonState.completed.add(String(lessonId));

    // Update button
    btn.classList.remove('loading');
    btn.classList.add('completed');
    btn.innerHTML = '<span>✅</span> Completed';

    // Update sidebar item
    const idx = LessonState.currentIndex;
    const item = document.querySelectorAll('.lesson-sidebar__item')[idx];
    if (item) {
      item.classList.add('completed');
      const num = item.querySelector('.lesson-sidebar__num');
      if (num) num.textContent = '✓';
    }

    // Update progress bars
    const total = LessonState.lessons.length;
    const done = LessonState.completed.size;
    const progress = Math.round((done / total) * 100);
    const pct = `${progress}%`;

    document.querySelector('.lesson-topbar__progress-fill')?.style.setProperty('width', pct);
    document.querySelector('.lesson-topbar__progress-label')
      && (document.querySelector('.lesson-topbar__progress-label').textContent = `${done}/${total} done`);
    document.querySelector('.lesson-sidebar__progress-fill')?.style.setProperty('width', pct);
    document.querySelector('.lesson-sidebar__progress-label')
      && (document.querySelector('.lesson-sidebar__progress-label').textContent = pct);

    Toast.show('✅ Lesson marked as complete!', 'success');

    // Auto-advance to next lesson after 1.5s
    const next = LessonState.currentIndex + 1;
    const currentLesson = LessonState.lessons[LessonState.currentIndex];
    const quizzes = currentLesson.quizzes || currentLesson.Quizzes || [];
    const hasQuiz = Array.isArray(quizzes) && quizzes.length > 0;
    const quizId = quizzes[0]?.id || quizzes[0]?.Id;

    console.log('quizzes array:', quizzes);
    console.log('quizzes:', JSON.stringify(quizzes));
    console.log('quizId being sent:', quizId);

    console.log('currentLesson:', currentLesson);
    console.log('hasQuiz:', hasQuiz, 'quizId:', quizId);

    if (hasQuiz && quizId) {
      setTimeout(() => {
        Toast.show('❓ Complete the quiz for this lesson!', 'info', 3000);
        setTimeout(() => Router.navigate('quiz', { id: quizId }), 1000);
      }, 1500);
    } else if (next < LessonState.lessons.length) {
      setTimeout(() => {
        Toast.show('▶ Loading next lesson…', 'info', 2000);
        setTimeout(() => navigateLesson(next), 1000);
      }, 1500);
    } else {
      Toast.show('🎉 You completed all lessons!', 'success', 6000);
    }

  } catch (err) {
    btn.disabled = false;
    btn.classList.remove('loading');
    btn.innerHTML = '<span>○</span> Mark Complete';

    const msg = err?.message || 'Failed to mark complete.';
    
    if (err?.status === 400 || msg.toLowerCase().includes('already')) {
      LessonState.completed.add(String(lessonId));
      btn.classList.add('completed');
      btn.innerHTML = '<span>✅</span> Completed';
      Toast.show('Already marked as complete.', 'info');
    } else {
      Toast.show(msg, 'error');
    }
  }
}

/* ─── Navigate Between Lessons ──────────────────────────────── */


async function navigateLesson(index) {
  const total = LessonState.lessons.length;
  if (index < 0 || index >= total) return;

  const lesson = LessonState.lessons[index];


  window._lessonNavigating = true;
  history.replaceState(
    { lessonNav: true },
    '',
    `#lesson?courseId=${LessonState.courseId}&lessonId=${lesson.id}`
  );
 
  setTimeout(() => { window._lessonNavigating = false; }, 100);

  const playerWrap = document.querySelector('.lesson-player__wrap');
  if (playerWrap) {
    playerWrap.innerHTML = `
            <div class="lesson-player__placeholder">
                <div class="loader-ring" style="border-color:rgba(255,255,255,0.1);border-top-color:#4f46e5;"></div>
            </div>`;
  }

  await loadLesson(index);
}

/* ─── Switch Tabs ────────────────────────────────────────────── */
function switchTab(tab) {
  LessonState.activeTab = tab;

  document.querySelectorAll('.lesson-tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.lesson-tab-panel').forEach(el => el.classList.remove('active'));

  document.querySelector(`.lesson-tab[onclick="switchTab('${tab}')"]`)
    ?.classList.add('active');
  document.getElementById(`tab-${tab}`)?.classList.add('active');
}

/* ─── Download Resource ──────────────────────────────────────── */
function downloadResource(url, filename) {
  if (!url || url === '#') {
    Toast.show('Resource URL not available.', 'warning');
    return;
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'resource';
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  Toast.show(`⬇ Downloading ${filename}…`, 'success');
}

/* ─── Error Screen ───────────────────────────────────────────── */
function showLessonError(message) {
  setPage(`
    <div style="min-height:calc(100vh - var(--navbar-height));
                background:#0f0e1a;
                display:flex; align-items:center; justify-content:center;">
      <div style="text-align:center; color:rgba(255,255,255,0.5); padding:var(--space-8);">
        <div style="font-size:3rem; margin-bottom:var(--space-4);">⚠️</div>
        <h3 style="color:white; font-size:var(--text-xl); margin-bottom:var(--space-3);">
          Could Not Load Lesson
        </h3>
        <p style="margin-bottom:var(--space-6); font-size:var(--text-sm);">
          ${escapeHtml(message)}
        </p>
        <button class="btn btn-primary"
                onclick="Router.navigate('dashboard')">
          ← Back to Dashboard
        </button>
      </div>
    </div>
  `);
}



/* ─── Assignment ───────────────────────────────────────────── */

function renderAssignmentsList() {
    if (!LessonState.assignments.length) {
        return `
      <div class="resources-empty">
        <span>📝</span>
        <p>No assignments for this lesson.</p>
      </div>`;
    }

    return `
    <div class="resources-list">
      ${LessonState.assignments.map(a => `
        <div class="resource-item" style="flex-direction:column; align-items:flex-start; gap:var(--space-3);">
          <div style="width:100%;">
            <div class="resource-item__name">📝 ${escapeHtml(a.title || 'Assignment')}</div>
            ${a.description ? `<div class="resource-item__meta">${escapeHtml(a.description)}</div>` : ''}
            ${a.dueDate ? `<div class="resource-item__meta">📅 Due: ${new Date(a.dueDate).toLocaleDateString('en-US', { dateStyle: 'medium' })}</div>` : ''}
          </div>
          <div style="width:100%;">
            <input type="file" id="assignment-file-${a.id}"
                   style="display:none;"
                   onchange="handleAssignmentUpload('${a.id}', this)"/>
            <button class="btn btn-primary btn-sm"
                    onclick="document.getElementById('assignment-file-${a.id}').click()">
              📤 Submit Assignment
            </button>
            <span id="assignment-status-${a.id}" style="font-size:var(--text-xs); margin-left:var(--space-3); color:rgba(255,255,255,0.5);"></span>
          </div>
        </div>`).join('')}
    </div>`;
}

async function handleAssignmentUpload(assignmentId, input) {
    const file = input.files[0];
    if (!file) return;

    const status = document.getElementById(`assignment-status-${assignmentId}`);
    if (status) status.textContent = '⏳ Uploading…';

    const formData = new FormData();
    formData.append('file', file);

    try {
        await AssignmentsAPI.submit(assignmentId, formData);
        if (status) status.textContent = '✅ Submitted!';
        Toast.show('✅ Assignment submitted successfully!', 'success');
    } catch (err) {
        if (status) status.textContent = '❌ Failed';
        Toast.show(err?.message || 'Submission failed.', 'error');
    }
}



/* ─── Utility Helpers ────────────────────────────────────────── */
function extractYouTubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/))([^&?/\s]{11})/);
  return m ? m[1] : null;
}

function extractVimeoId(url) {
  if (!url) return null;
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}

function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return 'N/A';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

/* ─── Expose ─────────────────────────────────────────────────── */
window.renderLessonPage = renderLessonPage;
window.navigateLesson = navigateLesson;
window.handleMarkComplete = handleMarkComplete;
window.switchTab = switchTab;
window.downloadResource = downloadResource;
window.handleAssignmentUpload = handleAssignmentUpload;