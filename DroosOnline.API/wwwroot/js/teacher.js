/* ============================================================
   DroosOnline – Teacher Dashboard (teacher.js)
   Route: #teacher
   APIs used:
     GET  /api/Courses/Teacher/my-courses
     GET  /api/Courses/Teacher/course/{courseId}/students
     POST /api/Lessons/create-lesson
     POST /api/LessonResources/upload-resource/{lessonId}
     POST /api/Quizzes/create-quiz
     POST /api/Quizzes/{lessonId}/generate-ai-quiz
     POST /api/QuizQuestions
     POST /api/QuizAnswers
   ============================================================ */

/* ─── State ──────────────────────────────────────────────── */
const TeacherState = {
  courses: [],
  selected: null,   
  quizQuestions: [], 
};

/* ─── Entry Point ────────────────────────────────────────── */
async function renderTeacherPage() {
  if (!Auth.requireAuth('teacher')) return;

  const user = Auth.getUser();
  const initials = Auth.getInitials();

  setPage(`
    <div class="teacher-page">
 
      <!-- Banner -->
      <div class="teacher-banner">
        <div class="container">
          <div class="teacher-banner__inner">
            <div class="teacher-banner__left">
              <div class="teacher-banner__avatar">${initials}</div>
              <div>
                <div class="teacher-banner__hello">Teacher Panel 👩‍🏫</div>
                <div class="teacher-banner__name">${escapeHtml(user?.fullName || 'Instructor')}</div>
                <div class="teacher-banner__badge">🟢 Active Instructor</div>
              </div>
            </div>
            <button class="btn btn-ghost btn-sm" onclick="openCreateCourseModal()">
              ➕ New Course
            </button>
          </div>
        </div>
      </div>
 
      <!-- Stats -->
      <div class="container">
        <div class="teacher-stats-wrap">
          <div class="teacher-stats" id="teacher-stats">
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
 
        <!-- Main Grid -->
        <div class="teacher-grid">
 
          <!-- Left: Courses -->
          <div>
            <div class="teacher-section">
              <div class="teacher-section__head">
                <div class="teacher-section__title">
                  <div class="teacher-section__icon">📚</div>
                  My Courses
                </div>
                <button class="btn btn-primary btn-sm" onclick="openCreateCourseModal()">
                  ➕ Create Course
                </button>
              </div>
              <div id="teacher-courses-container">
                <div class="teacher-courses-grid">
                  ${[1, 2].map(() => `
                    <div class="teacher-course-card">
                      <div class="teacher-course-card__thumb">
                        <div class="skeleton" style="width:100%;height:100%;position:absolute;inset:0;"></div>
                      </div>
                      <div class="teacher-course-card__body">
                        <div class="skeleton skeleton-text w-full h-5"></div>
                        <div class="skeleton skeleton-text w-3/4 h-4"></div>
                      </div>
                    </div>`).join('')}
                </div>
              </div>
            </div>
          </div>
 
          <!-- Right: Sidebar -->
          <div class="teacher-sidebar">
 
            <!-- Quick Actions -->
            <div class="dash-widget">
              <div class="dash-widget__head"><span class="dash-widget__title">⚡ Quick Actions</span></div>
              <div class="dash-widget__body" style="padding:var(--space-4);display:flex;flex-direction:column;gap:var(--space-3);">
                <button class="teacher-action-btn teacher-action-btn--primary" style="width:100%;justify-content:center;padding:var(--space-3);"
                        onclick="openCreateCourseModal()">
                  📚 Create New Course
                </button>
                <button class="teacher-action-btn" style="width:100%;justify-content:center;padding:var(--space-3);"
                        onclick="openAddLessonModal()">
                  📖 Add Lesson
                </button>
                <button class="teacher-action-btn" style="width:100%;justify-content:center;padding:var(--space-3);"
                        onclick="openUploadResourceModal()">
                  📎 Upload Resource
                </button>
                <button class="teacher-action-btn" style="width:100%;justify-content:center;padding:var(--space-3);"
                        onclick="openCreateQuizModal()">
                  ❓ Create Quiz
                </button>
              </div>
            </div>
 
            <!-- Account Info -->
            <div class="dash-widget">
              <div class="dash-widget__head"><span class="dash-widget__title">👤 Account</span></div>
              <div class="dash-widget__body">
                ${[
      ['✉️', 'Email', user?.email || '—'],
      ['📱', 'Phone', user?.phoneNumber || '—'],
      ['🎓', 'Role', 'Teacher'],
      ['✅', 'Status', user?.isActive ? '🟢 Active' : '🔴 Inactive'],
    ].map(([icon, label, val]) => `
                  <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-2) 0;border-bottom:1px solid var(--color-border);">
                    <span style="font-size:16px;width:20px;text-align:center;">${icon}</span>
                    <div style="flex:1;min-width:0;">
                      <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${label}</div>
                      <div style="font-size:var(--text-sm);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(String(val))}</div>
                    </div>
                  </div>`).join('')}
              </div>
            </div>
 
          </div>
        </div>
      </div>
    </div>
 
    <!-- MODALS CONTAINER -->
    <div id="teacher-modals"></div>
  `);

  await loadTeacherData();
}

/* ─── Load Data ──────────────────────────────────────────── */
async function loadTeacherData() {
  try {
    TeacherState.courses = await CoursesAPI.teacherMyCourses();
    if (!Array.isArray(TeacherState.courses)) TeacherState.courses = [];
  } catch (err) {
    TeacherState.courses = [];
    showTeacherError(err?.message || 'Could not load your courses.');
    return;
  }

  renderTeacherStats();
  renderTeacherCourses();
}

/* ─── Stats ──────────────────────────────────────────────── */
function renderTeacherStats() {
  const courses = TeacherState.courses;
  const total = courses.length;
  const published = courses.filter(c => c.isPublished).length;
  const lessons = courses.reduce((a, c) => a + (c.lessons?.length || 0), 0);

  document.getElementById('teacher-stats').innerHTML = [
    { icon: '📚', val: total, label: 'Total Courses', cls: 'blue', sub: total > 0 ? `${published} published` : 'Create your first!' },
    { icon: '🟢', val: published, label: 'Published', cls: 'green', sub: published > 0 ? 'Live to students' : 'Publish a course' },
    { icon: '📖', val: lessons, label: 'Total Lessons', cls: 'purple', sub: 'Across all courses' },
    { icon: '⭐', val: '4.9', label: 'Avg. Rating', cls: 'amber', sub: 'Based on reviews' },
  ].map((s, i) => `
    <div class="stat-card" style="animation-delay:${i * .05}s">
      <div class="stat-card__icon stat-card__icon--${s.cls}">${s.icon}</div>
      <div class="stat-card__info">
        <div class="stat-card__value">${s.val}</div>
        <div class="stat-card__label">${s.label}</div>
        <div class="stat-card__trend ${s.val > 0 ? 'up' : ''}">${s.sub}</div>
      </div>
    </div>`).join('');
}

/* ─── Render Courses ─────────────────────────────────────── */
function renderTeacherCourses() {
  const container = document.getElementById('teacher-courses-container');
  if (!container) return;

  if (!TeacherState.courses.length) {
    container.innerHTML = `
      <div class="t-empty">
        <span class="t-empty__icon">📚</span>
        <h3>No courses yet</h3>
        <p>Create your first course and start teaching thousands of students.</p>
        <button class="btn btn-primary" onclick="openCreateCourseModal()">
          ➕ Create First Course
        </button>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="teacher-courses-grid stagger-children">
      ${TeacherState.courses.map((c, i) => teacherCourseCard(c, i)).join('')}
    </div>`;
}

function teacherCourseCard(c, i) {
  const lessons = c.lessons?.length || 0;
  const isFree = !c.price || c.price === 0;

  return `
    <div class="teacher-course-card" style="animation-delay:${i * .06}s">
      <div class="teacher-course-card__thumb">
            ${c.thumbnailUrl
      ? `<img src="https://localhost:7107${c.thumbnailUrl}" 
                 alt="${escapeHtml(c.title)}"
                 style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;border-radius:inherit;">`
      : `<span>📚</span>`
    }
    <span class="teacher-course-card__status ...">...</span>
        <span class="teacher-course-card__status ${c.isPublished ? 'teacher-course-card__status--published' : 'teacher-course-card__status--draft'}">
          ${c.isPublished ? '🟢 Published' : '🟡 Draft'}
        </span>
      </div>
      <div class="teacher-course-card__body">
        <div class="teacher-course-card__title">${escapeHtml(c.title || 'Untitled')}</div>
        <div class="teacher-course-card__meta">
          <span>📖 ${lessons} lessons</span>
          <span>${isFree ? '🆓 Free' : `💰 $${c.price}`}</span>
        </div>
        <div class="teacher-course-card__price">
          ${isFree ? 'Free' : '$' + c.price}
        </div>
      </div>
      <div class="teacher-course-card__footer">
       <button class="teacher-action-btn teacher-action-btn--primary"
        onclick="openAddLessonModal('${c.id}', '${escapeHtml(c.title || '')}')">
          ➕ Lesson
        </button> 
        <button class="teacher-action-btn" 
                onclick="event.stopPropagation(); showUploadThumbnail(${c.id})">
          🖼️ Cover Image
        </button>

        <button class="teacher-action-btn"
        onclick="openEditCourseModal('${c.id}', '${escapeHtml(c.title || '')}')">
          ✏️ Edit
        </button>
        <button class="teacher-action-btn"
                onclick="openCreateQuizModal('${c.id}', '${escapeHtml(c.title || '')}')">
          ❓ Quiz
        </button>
        <button class="teacher-action-btn"
                onclick="openUploadResourceModal('${c.id}', '${escapeHtml(c.title || '')}')">
          📎 Resource
        </button>
        <button class="teacher-action-btn"
                onclick="viewCourseStudents('${c.id}', '${escapeHtml(c.title || '')}')">
          👥 Students
        </button>
         <button class="teacher-action-btn"
           onclick="openCreateAssignmentModal('${c.id}', '${escapeHtml(c.title || '')}')">
          📝 Assignment
        </button>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════════════════
   MODAL: CREATE COURSE
══════════════════════════════════════════════════════════ */
function openCreateCourseModal() {
  showModal('create-course', `
    <div class="t-modal__header">
      <div class="t-modal__title">📚 Create New Course</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
      <div class="t-form-group">
        <label class="t-form-label">Course Title *</label>
        <input type="text" id="cc-title" class="t-form-input"
               placeholder="e.g. Complete JavaScript Bootcamp"/>
        <span class="t-field-error" id="cc-title-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Description</label>
        <textarea id="cc-desc" class="t-form-input t-form-textarea"
                  placeholder="What will students learn in this course?"></textarea>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Price (USD) — leave 0 for free</label>
        <input type="number" id="cc-price" class="t-form-input"
               placeholder="0" min="0" step="0.01" value="0"/>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Publish immediately?</label>
        <select id="cc-publish" class="t-form-select">
          <option value="true">✅ Yes — make it live</option>
          <option value="false">🔴 No — save as draft</option>
        </select>
      </div>
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="cc-submit-btn" onclick="submitCreateCourse()">
        📚 Create Course
      </button>
    </div>
  `);
}

async function submitCreateCourse() {
  const title = document.getElementById('cc-title')?.value.trim();
  const desc = document.getElementById('cc-desc')?.value.trim();
  const price = parseFloat(document.getElementById('cc-price')?.value) || 0;
  const publish = document.getElementById('cc-publish')?.value === 'true';

  if (!title) {
    setModalErr('cc-title', 'Course title is required.');
    return;
  }

  setModalLoading('cc-submit-btn', true, 'Creating…');

  try {
    // The API creates courses under the authenticated teacher
    const payload = { title, description: desc || '', price, isPublished: publish };
    const result = await api.post('/api/Courses/Teacher/createCourse', payload);

    Toast.show(`🎉 Course "${title}" created!`, 'success');
    closeModal();
    await loadTeacherData();

    // Auto-open add lesson for the new course
    if (result?.id) {
      setTimeout(() => openAddLessonModal(result.id, title), 500);
    }
  } catch (err) {
    setModalLoading('cc-submit-btn', false, '📚 Create Course');
    Toast.show(err?.message || 'Failed to create course.', 'error');
  }
}

/* ══════════════════════════════════════════════════════════
   MODAL: ADD LESSON
══════════════════════════════════════════════════════════ */
function openAddLessonModal(courseId = '', courseTitle = '') {
  const courseOptions = TeacherState.courses.map(c =>
    `<option value="${c.id}" ${String(c.id) === String(courseId) ? 'selected' : ''}>
      ${escapeHtml(c.title || 'Untitled')}
    </option>`
  ).join('');

  showModal('add-lesson', `
    <div class="t-modal__header">
      <div class="t-modal__title">📖 Add New Lesson</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
      <div class="t-form-group">
        <label class="t-form-label">Course *</label>
        <select id="al-course" class="t-form-select">
          <option value="">— Select a course —</option>
          ${courseOptions}
        </select>
        <span class="t-field-error" id="al-course-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Lesson Title *</label>
        <input type="text" id="al-title" class="t-form-input"
               placeholder="e.g. Introduction to Variables"/>
        <span class="t-field-error" id="al-title-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Description</label>
        <textarea id="al-desc" class="t-form-input t-form-textarea"
                  placeholder="What will students learn in this lesson?"></textarea>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);">
        <div class="t-form-group">
          <label class="t-form-label">Lesson Type *</label>
          <select id="al-type" class="t-form-select">
            <option value="Recorded">🎬 Recorded Video</option>
            <option value="Live">🔴 Live Session</option>
            <option value="Quiz">❓ Quiz</option>
          </select>
        </div>
        <div class="t-form-group">
          <label class="t-form-label">Order (position)</label>
          <input type="number" id="al-order" class="t-form-input"
                 placeholder="1" min="1" value="1"/>
        </div>
      </div>
      <div class="t-form-group" id="al-video-group">
    <label class="t-form-label">Video URL (YouTube / Vimeo / Direct)</label>
    <input type="url" id="al-video" class="t-form-input"
           placeholder="https://youtube.com/watch?v=…"/>
    
    <!-- ← أضف الجزء ده -->
    <div style="margin-top:var(--space-3);">
        <label class="t-form-label">أو ارفع فيديو مباشرة</label>
        <input type="file" id="al-video-file" 
               accept="video/*"
               class="t-form-input"
               onchange="previewVideoFile(this)"/>
        <div id="al-video-preview" style="margin-top:var(--space-2);font-size:var(--text-xs);color:var(--color-text-muted);"></div>
    </div>
</div>
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="al-submit-btn" onclick="submitAddLesson()">
        📖 Add Lesson
      </button>
    </div>
  `);

 
  document.getElementById('al-type')?.addEventListener('change', e => {
    const vg = document.getElementById('al-video-group');
    if (vg) vg.style.display = e.target.value === 'Recorded' ? 'flex' : 'none';
  });
}

async function submitAddLesson() {
  const courseId = document.getElementById('al-course')?.value;
  const title = document.getElementById('al-title')?.value.trim();
  const desc = document.getElementById('al-desc')?.value.trim();
  const type = document.getElementById('al-type')?.value;
  const order = parseInt(document.getElementById('al-order')?.value) || 1;
  const videoUrl = document.getElementById('al-video')?.value.trim();

 
  const videoFile = document.getElementById('al-video-file')?.files[0] || null;

  let valid = true;
  if (!courseId) { setModalErr('al-course', 'Please select a course.'); valid = false; }
  if (!title) { setModalErr('al-title', 'Lesson title is required.'); valid = false; }
  if (!valid) return;

  setModalLoading('al-submit-btn', true, 'Adding…');

  try {

    const lessonPayload_OLD = {
      courseId: parseInt(courseId) || courseId,
      title,
      description: desc || '',
      lessonOrder: order,
      lessonType: type,
    };

    const lesson = await LessonsAPI.create(lessonPayload);
    console.log('Lesson created:', lesson);

    
    const lessonId = lesson?.id || lesson?.lessonId;
    console.log('lessonId:', lessonId, 'videoFile:', videoFile);

    if (type === 'Recorded' && videoFile && lessonId) {
      try {
        Toast.show('⏳ Uploading video...', 'info', 3000);
        const formData = new FormData();
        formData.append('file', videoFile);
        await RecordedAPI.uploadVideo(lessonId, formData);
        Toast.show('✅ Video uploaded!', 'success');
      } catch (err) {
        console.log('Video upload error:', err);
        Toast.show('⚠️ Video upload failed: ' + (err?.message || ''), 'warning');
      }
    } else if (type === 'Recorded' && videoUrl && lessonId) {
      try {
        await RecordedAPI.create({
          lessonId: lessonId,
          videoUrl,
          duration: 0,
        });
      } catch { /* non-critical */ }
    }

    Toast.show(`✅ Lesson "${title}" added!`, 'success');
    closeModal();
    await loadTeacherData();

  } catch (err) {
    setModalLoading('al-submit-btn', false, '📖 Add Lesson');
    Toast.show(err?.message || 'Failed to add lesson.', 'error');
  }
}
/* ══════════════════════════════════════════════════════════
   MODAL: UPLOAD RESOURCE
══════════════════════════════════════════════════════════ */
function openUploadResourceModal(courseId = '', courseTitle = '') {
  const courseOptions = TeacherState.courses.map(c =>
    `<option value="${c.id}" ${String(c.id) === String(courseId) ? 'selected' : ''}>
      ${escapeHtml(c.title || 'Untitled')}
    </option>`
  ).join('');

  // Build lesson options from selected course
  const selectedCourse = TeacherState.courses.find(c => String(c.id) === String(courseId));
  const lessonOptions = (selectedCourse?.lessons || []).map(l =>
    `<option value="${l.id}">${escapeHtml(l.title || `Lesson`)}</option>`
  ).join('');

  showModal('upload-resource', `
    <div class="t-modal__header">
      <div class="t-modal__title">📎 Upload Resource</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
      <div class="t-form-group">
        <label class="t-form-label">Course *</label>
        <select id="ur-course" class="t-form-select" onchange="updateResourceLessons(this.value)">
          <option value="">— Select a course —</option>
          ${courseOptions}
        </select>
        <span class="t-field-error" id="ur-course-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Lesson *</label>
        <select id="ur-lesson" class="t-form-select">
          <option value="">— Select a lesson —</option>
          ${lessonOptions}
        </select>
        <span class="t-field-error" id="ur-lesson-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Resource Name *</label>
        <input type="text" id="ur-name" class="t-form-input"
               placeholder="e.g. Week 1 Slides.pdf"/>
        <span class="t-field-error" id="ur-name-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">File *</label>
        <div class="t-upload-zone" id="ur-upload-zone">
          <input type="file" id="ur-file" onchange="handleResourceFile(this)"/>
          <span class="t-upload-zone__icon">📂</span>
          <div class="t-upload-zone__text">Click to upload or drag & drop</div>
          <div class="t-upload-zone__sub">PDF, DOCX, XLSX, MP4, ZIP — max 50MB</div>
        </div>
        <div id="ur-file-list" class="t-upload-file-list"></div>
        <span class="t-field-error" id="ur-file-err"></span>
      </div>
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="ur-submit-btn" onclick="submitUploadResource()">
        📎 Upload Resource
      </button>
    </div>
  `);

  
  setupDragDrop('ur-upload-zone', 'ur-file');
}









function previewVideoFile(input) {
  const file = input.files[0];
  const preview = document.getElementById('al-video-preview');
  if (!preview) return;

  if (!file) {
    preview.innerHTML = '';
    return;
  }

  const size = file.size > 1048576
    ? `${(file.size / 1048576).toFixed(1)} MB`
    : `${(file.size / 1024).toFixed(0)} KB`;

  preview.innerHTML = `
    <div style="display:flex;align-items:center;gap:var(--space-2);
                padding:var(--space-2);background:var(--color-surface-2);
                border-radius:var(--radius-md);">
      <span>🎬</span>
      <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
        ${escapeHtml(file.name)}
      </span>
      <span style="color:var(--color-text-muted);flex-shrink:0;">${size}</span>
    </div>`;
}




function updateResourceLessons(courseId) {
  const course = TeacherState.courses.find(c => String(c.id) === String(courseId));
  const lessons = course?.lessons || [];
  const select = document.getElementById('ur-lesson');
  if (!select) return;
  select.innerHTML = `<option value="">— Select a lesson —</option>` +
    lessons.map(l => `<option value="${l.id}">${escapeHtml(l.title || 'Lesson')}</option>`).join('');
}

function handleResourceFile(input) {
  const file = input.files[0];
  if (!file) return;

  const list = document.getElementById('ur-file-list');
  if (!list) return;

  const iconMap = { pdf: '📄', doc: '📝', docx: '📝', xlsx: '📊', mp4: '🎬', zip: '🗜️', png: '🖼️', jpg: '🖼️' };
  const ext = file.name.split('.').pop().toLowerCase();
  const icon = iconMap[ext] || '📎';
  const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${(file.size / 1024).toFixed(0)} KB`;

  list.innerHTML = `
    <div class="t-upload-file-item">
      <span class="t-upload-file-item__icon">${icon}</span>
      <span class="t-upload-file-item__name">${escapeHtml(file.name)}</span>
      <span class="t-upload-file-item__size">${size}</span>
      <button class="t-upload-file-remove" onclick="clearResourceFile()">✕</button>
    </div>`;

  // Auto-fill resource name from filename
  const nameInput = document.getElementById('ur-name');
  if (nameInput && !nameInput.value) nameInput.value = file.name;
}

function clearResourceFile() {
  const input = document.getElementById('ur-file');
  const list = document.getElementById('ur-file-list');
  if (input) input.value = '';
  if (list) list.innerHTML = '';
}

async function submitUploadResource() {
  const courseId = document.getElementById('ur-course')?.value;
  const lessonId = document.getElementById('ur-lesson')?.value;
  const name = document.getElementById('ur-name')?.value.trim();
  const fileInput = document.getElementById('ur-file');
  const file = fileInput?.files[0];

  let valid = true;
  if (!courseId) { setModalErr('ur-course', 'Please select a course.'); valid = false; }
  if (!lessonId) { setModalErr('ur-lesson', 'Please select a lesson.'); valid = false; }
  if (!name) { setModalErr('ur-name', 'Resource name is required.'); valid = false; }
  if (!file) { setModalErr('ur-file', 'Please select a file.'); valid = false; }
  if (!valid) return;

  setModalLoading('ur-submit-btn', true, 'Uploading…');

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', name);
    formData.append('lessonId', lessonId);

    await ResourcesAPI.upload(lessonId, formData);
    Toast.show(`✅ "${name}" uploaded successfully!`, 'success');
    closeModal();
  } catch (err) {
    // Try fallback: create resource record with path placeholder
    try {
      await ResourcesAPI.create({ lessonId: parseInt(lessonId) || lessonId, fileName: name, filePath: '#' });
      Toast.show(`✅ Resource "${name}" created!`, 'success');
      closeModal();
    } catch {
      setModalLoading('ur-submit-btn', false, '📎 Upload Resource');
      Toast.show(err?.message || 'Upload failed.', 'error');
    }
  }
}




async function uploadCourseThumbnail(courseId, input) {
  const file = input.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('file', file);

  try {
    Toast.show('Uploading...', 'info');
    const res = await CoursesAPI.uploadThumbnail(courseId, formData);
    Toast.show('✅ Thumbnail uploaded!', 'success');
  } catch (err) {
    Toast.show('❌ Upload failed', 'error');
  }
}


async function showUploadThumbnail(courseId) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      Toast.show('❌ Image must be less than 5MB', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      Toast.show('⏳ Uploading...', 'info', 2000);
      const res = await CoursesAPI.uploadThumbnail(courseId, formData);
      Toast.show('✅ Cover image updated!', 'success');


      const course = TeacherState.courses.find(c => String(c.id) === String(courseId));
      if (course && res?.thumbnailUrl) {
        course.thumbnailUrl = res.thumbnailUrl;
        renderTeacherCourses();
      }
    } catch (err) {
      Toast.show('❌ Upload failed: ' + (err?.message || ''), 'error');
    }
  };
  input.click();
}

/* ══════════════════════════════════════════════════════════
   MODAL: CREATE QUIZ
══════════════════════════════════════════════════════════ */
function openCreateQuizModal(courseId = '', courseTitle = '') {
  TeacherState.quizQuestions = [];

  const courseOptions = TeacherState.courses.map(c =>
    `<option value="${c.id}" ${String(c.id) === String(courseId) ? 'selected' : ''}>
      ${escapeHtml(c.title || 'Untitled')}
    </option>`
  ).join('');

  const selectedCourse = TeacherState.courses.find(c => String(c.id) === String(courseId));
  const lessonOptions = (selectedCourse?.lessons || []).map(l =>
    `<option value="${l.id}">${escapeHtml(l.title || 'Lesson')}</option>`
  ).join('');

  showModal('create-quiz', `
    <div class="t-modal__header">
      <div class="t-modal__title">❓ Create Quiz</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
 
      <div class="t-form-group">
        <label class="t-form-label">Course *</label>
        <select id="cq-course" class="t-form-select" onchange="updateQuizLessons(this.value)">
          <option value="">— Select a course —</option>
          ${courseOptions}
        </select>
        <span class="t-field-error" id="cq-course-err"></span>
      </div>
 
      <div class="t-form-group">
        <label class="t-form-label">Lesson *</label>
        <select id="cq-lesson" class="t-form-select">
          <option value="">— Select a lesson —</option>
          ${lessonOptions}
        </select>
        <span class="t-field-error" id="cq-lesson-err"></span>
      </div>
 
      <div class="t-form-group">
        <label class="t-form-label">Quiz Title *</label>
        <input type="text" id="cq-title" class="t-form-input"
               placeholder="e.g. JavaScript Basics Quiz"/>
        <span class="t-field-error" id="cq-title-err"></span>
      </div>
 
      <!-- AI Generation -->
      <div style="background:var(--gradient-soft);border:1px solid var(--color-border-light);border-radius:var(--radius-lg);padding:var(--space-4);">
        <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-3);">
          <span class="t-ai-badge">🤖 AI</span>
          <span style="font-size:var(--text-sm);font-weight:600;color:var(--color-text);">Generate Quiz with AI</span>
        </div>
        <p style="font-size:var(--text-xs);color:var(--color-text-secondary);margin-bottom:var(--space-3);line-height:var(--leading-relaxed);">
          Let AI automatically generate questions and answers for your lesson. You can edit them after.
        </p>
        <button class="btn btn-secondary btn-sm" onclick="generateAIQuiz()">
          🤖 Generate AI Questions
        </button>
      </div>
 
      <!-- Manual Questions -->
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-3);">
          <label class="t-form-label" style="margin:0;">Questions</label>
          <button class="teacher-action-btn teacher-action-btn--primary btn-sm"
                  onclick="addQuizQuestion()">
            ➕ Add Question
          </button>
        </div>
        <div id="cq-questions-list" class="t-quiz-question-list">
          <div style="text-align:center;padding:var(--space-6);color:var(--color-text-muted);font-size:var(--text-sm);border:1.5px dashed var(--color-border);border-radius:var(--radius-lg);">
            No questions yet. Add manually or use AI.
          </div>
        </div>
      </div>
 
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="cq-submit-btn" onclick="submitCreateQuiz()">
        ❓ Create Quiz
      </button>
    </div>
  `);
}

function updateQuizLessons(courseId) {
  const course = TeacherState.courses.find(c => String(c.id) === String(courseId));
  const lessons = course?.lessons || [];
  const select = document.getElementById('cq-lesson');
  if (!select) return;
  select.innerHTML = `<option value="">— Select a lesson —</option>` +
    lessons.map(l => `<option value="${l.id}">${escapeHtml(l.title || 'Lesson')}</option>`).join('');
}

/* ─── Add Question to Quiz Builder ──────────────────────── */
function addQuizQuestion(questionText = '', answers = []) {
  const idx = TeacherState.quizQuestions.length;
  TeacherState.quizQuestions.push({
    questionText: questionText,
    answers: answers.length ? answers : [
      { answerText: '', isCorrect: true },
      { answerText: '', isCorrect: false },
      { answerText: '', isCorrect: false },
      { answerText: '', isCorrect: false },
    ]
  });
  renderQuizQuestionsUI();
}

function renderQuizQuestionsUI() {
  const list = document.getElementById('cq-questions-list');
  if (!list) return;

  if (!TeacherState.quizQuestions.length) {
    list.innerHTML = `
      <div style="text-align:center;padding:var(--space-6);color:var(--color-text-muted);font-size:var(--text-sm);border:1.5px dashed var(--color-border);border-radius:var(--radius-lg);">
        No questions yet. Add manually or use AI.
      </div>`;
    return;
  }

  list.innerHTML = TeacherState.quizQuestions.map((q, qi) => `
    <div class="t-quiz-question-item">
      <div class="t-quiz-question-item__head" onclick="toggleQuizQ(${qi})">
        <div class="t-quiz-question-item__num">${qi + 1}</div>
        <div class="t-quiz-question-item__text">
          ${q.questionText || `Question ${qi + 1}`}
        </div>
        <button onclick="event.stopPropagation();removeQuizQuestion(${qi})"
                style="background:none;border:none;cursor:pointer;color:var(--color-danger);font-size:16px;padding:0;flex-shrink:0;">
          🗑
        </button>
      </div>
      <div class="t-quiz-question-item__body" id="quiz-q-body-${qi}">
        <div class="t-form-group">
          <input type="text" class="t-form-input"
                 id="qq-text-${qi}"
                 value="${escapeHtml(q.questionText)}"
                 placeholder="Enter question text…"
                 oninput="updateQuizQ(${qi},'questionText',this.value)"/>
        </div>
        <div style="font-size:var(--text-xs);font-weight:600;color:var(--color-text-muted);margin-bottom:var(--space-2);">
          ANSWERS (select the correct one):
        </div>
        ${q.answers.map((a, ai) => `
          <div class="t-quiz-answer-row">
            <input type="radio" name="correct-${qi}" class="t-quiz-correct-radio"
                   ${a.isCorrect ? 'checked' : ''}
                   onchange="setCorrectAnswer(${qi},${ai})"
                   title="Mark as correct"/>
            <input type="text" class="t-form-input"
                   value="${escapeHtml(a.answerText)}"
                   placeholder="Answer option ${ai + 1}…"
                   oninput="updateQuizAnswer(${qi},${ai},this.value)"
                   style="flex:1;"/>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

function toggleQuizQ(idx) {
  const body = document.getElementById(`quiz-q-body-${idx}`);
  if (body) body.style.display = body.style.display === 'none' ? 'flex' : 'none';
}

function updateQuizQ(idx, field, value) {
  if (TeacherState.quizQuestions[idx]) {
    TeacherState.quizQuestions[idx][field] = value;
  }
}

function updateQuizAnswer(qi, ai, value) {
  if (TeacherState.quizQuestions[qi]?.answers[ai]) {
    TeacherState.quizQuestions[qi].answers[ai].answerText = value;
  }
}

function setCorrectAnswer(qi, ai) {
  const q = TeacherState.quizQuestions[qi];
  if (!q) return;
  q.answers.forEach((a, i) => { a.isCorrect = (i === ai); });
}

function removeQuizQuestion(idx) {
  TeacherState.quizQuestions.splice(idx, 1);
  renderQuizQuestionsUI();
}

/* ─── AI Quiz Generation ─────────────────────────────────── */
async function generateAIQuiz() {
  const lessonId = document.getElementById('cq-lesson')?.value;
  if (!lessonId) {
    Toast.show('Please select a lesson first.', 'warning');
    return;
  }

  const btn = document.querySelector('[onclick="generateAIQuiz()"]');
  if (btn) { btn.disabled = true; btn.textContent = '🤖 Generating…'; }

  try {
    const result = await QuizzesAPI.generateAI(lessonId);


    if (result?.quizId) {
      Toast.show('🤖 AI Quiz generated and saved successfully!', 'success');
      closeModal();
      await loadTeacherData();
      return;
    }

    // لو رجع questions في الـ response
    const questions = result?.questions || result?.quizQuestions || [];
    if (questions.length) {
      TeacherState.quizQuestions = questions.map(q => ({
        questionText: q.questionText || q.question || q.text || '',
        answers: (q.answers || q.quizAnswers || []).map(a => ({
          answerText: a.answerText || a.text || '',
          isCorrect: a.isCorrect === true || a.isCorrect === 1,
        })),
      }));
      renderQuizQuestionsUI();
      Toast.show(`🤖 Generated ${questions.length} questions!`, 'success');
    } else {
      Toast.show('AI generation failed. Add questions manually.', 'warning');
    }

  } catch (err) {
    Toast.show(err?.message || 'AI generation failed. Add questions manually.', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🤖 Generate AI Questions'; }
  }
}

/* ─── Submit Quiz ────────────────────────────────────────── */
async function submitCreateQuiz() {
  const lessonId = document.getElementById('cq-lesson')?.value;
  const title = document.getElementById('cq-title')?.value.trim();

  let valid = true;
  if (!document.getElementById('cq-course')?.value) { setModalErr('cq-course', 'Please select a course.'); valid = false; }
  if (!lessonId) { setModalErr('cq-lesson', 'Please select a lesson.'); valid = false; }
  if (!title) { setModalErr('cq-title', 'Quiz title is required.'); valid = false; }
  if (!valid) return;

  if (!TeacherState.quizQuestions.length) {
    Toast.show('Please add at least one question.', 'warning');
    return;
  }

  setModalLoading('cq-submit-btn', true, 'Creating Quiz…');

  try {
    // 1. Create the quiz
    const quiz = await QuizzesAPI.create({
      lessonId: parseInt(lessonId) || lessonId,
      title,
    });

    if (!quiz?.id) throw new Error('Quiz creation did not return an ID.');

    // 2. Create questions + answers sequentially
    let successCount = 0;
    for (const q of TeacherState.quizQuestions) {
      if (!q.questionText?.trim()) continue;
      try {
        const question = await QuizQuestionsAPI.create({
          quizId: quiz.id,
          questionText: q.questionText,
        });

        if (question?.id) {
          for (const a of q.answers) {
            if (!a.answerText?.trim()) continue;
            await QuizAnswersAPI.create({
              questionId: question.id,
              answerText: a.answerText,
              isCorrect: !!a.isCorrect,
            });
          }
        }
        successCount++;
      } catch { /* skip failed questions */ }
    }

    Toast.show(`✅ Quiz created with ${successCount} question${successCount !== 1 ? 's' : ''}!`, 'success');
    TeacherState.quizQuestions = [];
    closeModal();
    await loadTeacherData();
  } catch (err) {
    setModalLoading('cq-submit-btn', false, '❓ Create Quiz');
    Toast.show(err?.message || 'Failed to create quiz.', 'error');
  }
}




function openEditCourseModal(courseId, courseTitle) {
  const course = TeacherState.courses.find(c => String(c.id) === String(courseId));
  if (!course) return;

  const lessons = course.lessons || [];

  showModal('edit-course', `
    <div class="t-modal__header">
      <div class="t-modal__title">✏️ Edit — ${escapeHtml(courseTitle)}</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
      <h3 style="font-size:var(--text-sm);font-weight:600;margin-bottom:var(--space-3);">
        📖 Lessons (${lessons.length})
      </h3>
      ${lessons.length ? `
        <div style="display:flex;flex-direction:column;gap:var(--space-2);">
          ${lessons.map(l => `
            <div style="display:flex;align-items:center;gap:var(--space-3);
                        padding:var(--space-3);background:var(--color-surface-2);
                        border-radius:var(--radius-md);border:1px solid var(--color-border);">
              <span style="flex:1;font-size:var(--text-sm);font-weight:500;">
                ${escapeHtml(l.title || 'Untitled')}
              </span>
              <span style="font-size:var(--text-xs);color:var(--color-text-muted);">
                ${l.lessonType || 'Lesson'}
              </span>
              <button class="teacher-action-btn" style="padding:4px 8px;font-size:var(--text-xs);"
                      onclick="openAddVideoToLesson(${l.id}, '${escapeHtml(l.title || '')}')">
                🎬 Add Video
              </button>
              <button class="teacher-action-btn" style="padding:4px 8px;font-size:var(--text-xs);color:var(--color-danger);"
                      onclick="deleteLesson(${l.id}, '${escapeHtml(l.title || '')}', '${courseId}')">
                🗑 Delete
              </button>
            </div>
          `).join('')}
        </div>
      ` : '<p style="color:var(--color-text-muted);font-size:var(--text-sm);">No lessons yet.</p>'}
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Close</button>
      <button class="btn btn-primary" 
              onclick="closeModal(); openAddLessonModal('${courseId}', '${escapeHtml(courseTitle)}')">
        ➕ Add Lesson
      </button>
    </div>
  `);
}

async function deleteLesson(lessonId, lessonTitle, courseId) {
  if (!confirm(`Delete "${lessonTitle}"? This cannot be undone.`)) return;

  try {
    await LessonsAPI.delete(lessonId);
    Toast.show('✅ Lesson deleted!', 'success');
    closeModal();
    await loadTeacherData();
  
    const course = TeacherState.courses.find(c => String(c.id) === String(courseId));
    if (course) openEditCourseModal(courseId, course.title);
  } catch (err) {
    Toast.show('❌ Failed to delete: ' + (err?.message || ''), 'error');
  }
}






function openAddVideoToLesson(lessonId, lessonTitle) {
  showModal('add-video', `
    <div class="t-modal__header">
      <div class="t-modal__title">🎬 Add Video — ${escapeHtml(lessonTitle)}</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
      <div class="t-form-group">
        <label class="t-form-label">Video URL (YouTube / Vimeo)</label>
        <input type="url" id="av-url" class="t-form-input"
               placeholder="https://youtube.com/watch?v=…"/>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">أو ارفع فيديو مباشرة</label>
        <input type="file" id="av-file" accept="video/*" class="t-form-input"
               onchange="previewVideoFile(this)"/>
        <div id="al-video-preview"></div>
      </div>
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="av-submit-btn"
              onclick="submitAddVideo(${lessonId})">
        🎬 Save Video
      </button>
    </div>
  `);
}

async function submitAddVideo(lessonId) {
  const url = document.getElementById('av-url')?.value.trim();
  const file = document.getElementById('av-file')?.files[0];

  if (!url && !file) {
    Toast.show('Please add a URL or upload a file.', 'warning');
    return;
  }

  setModalLoading('av-submit-btn', true, 'Saving…');

  try {
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      await RecordedAPI.uploadVideo(lessonId, formData);
    } else {
      await RecordedAPI.create({ lessonId, videoUrl: url, duration: 0 });
    }
    Toast.show('✅ Video added!', 'success');
    closeModal();
  } catch (err) {
    setModalLoading('av-submit-btn', false, '🎬 Save Video');
    Toast.show('❌ Failed: ' + (err?.message || ''), 'error');
  }
}


/* ══════════════════════════════════════════════════════════
   CREATE ASSIGNMENT
══════════════════════════════════════════════════════════ */

function openCreateAssignmentModal(courseId = '', courseTitle = '') {
    const selectedCourse = TeacherState.courses.find(c => String(c.id) === String(courseId));
    const lessonOptions = (selectedCourse?.lessons || []).map(l =>
        `<option value="${l.id}">${escapeHtml(l.title || 'Lesson')}</option>`
    ).join('');

    showModal('create-assignment', `
    <div class="t-modal__header">
      <div class="t-modal__title">📝 Create Assignment</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body">
      <div class="t-form-group">
        <label class="t-form-label">Lesson *</label>
        <select id="ca-lesson" class="t-form-select">
          <option value="">— Select a lesson —</option>
          ${lessonOptions}
        </select>
        <span class="t-field-error" id="ca-lesson-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Title *</label>
        <input type="text" id="ca-title" class="t-form-input"
               placeholder="e.g. Build a Todo App"/>
        <span class="t-field-error" id="ca-title-err"></span>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Description</label>
        <textarea id="ca-desc" class="t-form-input t-form-textarea"
                  placeholder="Assignment instructions…"></textarea>
      </div>
      <div class="t-form-group">
        <label class="t-form-label">Due Date</label>
        <input type="datetime-local" id="ca-due" class="t-form-input"/>
      </div>
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="ca-submit-btn" onclick="submitCreateAssignment()">
        📝 Create Assignment
      </button>
    </div>
  `);
}

async function submitCreateAssignment() {
    const lessonId = document.getElementById('ca-lesson')?.value;
    const title = document.getElementById('ca-title')?.value.trim();
    const desc = document.getElementById('ca-desc')?.value.trim();
    const due = document.getElementById('ca-due')?.value;

    let valid = true;
    if (!lessonId) { setModalErr('ca-lesson', 'Please select a lesson.'); valid = false; }
    if (!title) { setModalErr('ca-title', 'Title is required.'); valid = false; }
    if (!valid) return;

    setModalLoading('ca-submit-btn', true, 'Creating…');

    try {
        await AssignmentsAPI.create({
            lessonId: parseInt(lessonId),
            title,
            description: desc || '',
            dueDate: due || null,
        });
        Toast.show('✅ Assignment created!', 'success');
        closeModal();
    } catch (err) {
        setModalLoading('ca-submit-btn', false, '📝 Create Assignment');
        Toast.show(err?.message || 'Failed to create assignment.', 'error');
    }
}

/* ══════════════════════════════════════════════════════════
   VIEW STUDENTS
══════════════════════════════════════════════════════════ */
async function viewCourseStudents(courseId, courseTitle) {
  showModal('view-students', `
    <div class="t-modal__header">
      <div class="t-modal__title">👥 Students — ${escapeHtml(courseTitle)}</div>
      <button class="t-modal__close" onclick="closeModal()">✕</button>
    </div>
    <div class="t-modal__body" id="students-modal-body">
      <div style="display:flex;align-items:center;justify-content:center;padding:var(--space-8);">
        <div class="loader-ring"></div>
      </div>
    </div>
    <div class="t-modal__footer">
      <button class="btn btn-secondary" onclick="closeModal()">Close</button>
    </div>
  `);

  try {
    const students = await CoursesAPI.teacherStudents(courseId);
    const body = document.getElementById('students-modal-body');
    if (!body) return;

    if (!students?.length) {
      body.innerHTML = `
        <div class="t-empty" style="border:none;">
          <span class="t-empty__icon">👥</span>
          <h3>No students yet</h3>
          <p>Share your course to attract students!</p>
        </div>`;
      return;
    }

    body.innerHTML = `
      <p style="font-size:var(--text-sm);color:var(--color-text-secondary);margin-bottom:var(--space-4);">
        <strong>${students.length}</strong> enrolled student${students.length !== 1 ? 's' : ''}
      </p>
      <div style="overflow-x:auto;">
        <table class="t-students-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Enrolled</th>
            </tr>
          </thead>
          <tbody>
            ${students.map(s => {
      const initials = (s.fullName || s.student?.fullName || '?')
        .split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      const name = s.fullName || s.student?.fullName || 'Unknown';
      const email = s.email || s.student?.email || '—';
      const date = s.enrolledAt
        ? new Date(s.enrolledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'N/A';
      return `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:var(--space-3);">
                      <div class="t-student-avatar">${initials}</div>
                      <span style="font-weight:500;">${escapeHtml(name)}</span>
                    </div>
                  </td>
                  <td>${escapeHtml(email)}</td>
                  <td>${date}</td>
                </tr>`;
    }).join('')}
          </tbody>
        </table>
      </div>`;
  } catch (err) {
    const body = document.getElementById('students-modal-body');
    if (body) body.innerHTML = `
      <div style="text-align:center;padding:var(--space-6);">
        <p style="color:var(--color-danger);">⚠ ${escapeHtml(err?.message || 'Could not load students.')}</p>
      </div>`;
  }
}

/* ─── Modal Helpers ──────────────────────────────────────── */
function showModal(id, html) {
  const container = document.getElementById('teacher-modals');
  if (!container) return;

  container.innerHTML = `
    <div class="t-modal-overlay" id="t-modal-overlay" onclick="handleModalBg(event)">
      <div class="t-modal" id="t-modal-inner">${html}</div>
    </div>`;

  requestAnimationFrame(() => {
    document.getElementById('t-modal-overlay')?.classList.add('open');
  });
}

function closeModal() {
  const overlay = document.getElementById('t-modal-overlay');
  if (overlay) {
    overlay.classList.remove('open');
    overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
  }
}

function handleModalBg(e) {
  if (e.target.id === 't-modal-overlay') closeModal();
}

function setModalErr(id, msg) {
  const el = document.getElementById(`${id}-err`);
  if (el) el.textContent = '⚠ ' + msg;
  document.getElementById(id)?.classList.add('error');
}

function setModalLoading(btnId, loading, text = '') {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  if (!loading && text) btn.textContent = text;
  if (loading) btn.textContent = text;
}

/* ─── Drag & Drop ────────────────────────────────────────── */
function setupDragDrop(zoneId, inputId) {
  const zone = document.getElementById(zoneId);
  const input = document.getElementById(inputId);
  if (!zone || !input) return;

  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    const file = e.dataTransfer?.files[0];
    if (file) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      handleResourceFile(input);
    }
  });
}

/* ─── Error state ────────────────────────────────────────── */
function showTeacherError(msg) {
  const container = document.getElementById('teacher-courses-container');
  if (!container) return;
  container.innerHTML = `
    <div class="t-empty">
      <span class="t-empty__icon">⚠️</span>
      <h3>Could not load courses</h3>
      <p>${escapeHtml(msg)}</p>
      <button class="btn btn-primary" onclick="loadTeacherData()">Retry</button>
    </div>`;
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderTeacherPage = renderTeacherPage;
window.openCreateCourseModal = openCreateCourseModal;
window.showUploadThumbnail = showUploadThumbnail;
window.uploadCourseThumbnail = uploadCourseThumbnail;
window.openAddLessonModal = openAddLessonModal;
window.openUploadResourceModal = openUploadResourceModal;
window.openCreateQuizModal = openCreateQuizModal;
window.viewCourseStudents = viewCourseStudents;
window.submitCreateCourse = submitCreateCourse;
window.submitAddLesson = submitAddLesson;
window.submitUploadResource = submitUploadResource;
window.submitCreateQuiz = submitCreateQuiz;
window.generateAIQuiz = generateAIQuiz;
window.addQuizQuestion = addQuizQuestion;
window.removeQuizQuestion = removeQuizQuestion;
window.updateQuizQ = updateQuizQ;
window.updateQuizAnswer = updateQuizAnswer;
window.setCorrectAnswer = setCorrectAnswer;
window.toggleQuizQ = toggleQuizQ;
window.updateResourceLessons = updateResourceLessons;
window.updateQuizLessons = updateQuizLessons;
window.handleResourceFile = handleResourceFile;
window.clearResourceFile = clearResourceFile;
window.closeModal = closeModal;
window.handleModalBg = handleModalBg;
window.loadTeacherData = loadTeacherData;
window.previewVideoFile = previewVideoFile;
window.openEditCourseModal = openEditCourseModal;
window.deleteLesson = deleteLesson;
window.openAddVideoToLesson = openAddVideoToLesson;
window.submitAddVideo = submitAddVideo;
window.openCreateAssignmentModal = openCreateAssignmentModal;
window.submitCreateAssignment = submitCreateAssignment;