/* ============================================================
   DroosOnline – Quiz System (quiz.js)
   Routes: #quiz?quizId=X  →  #quiz-results (rendered inline)
   ============================================================ */

/* ─── State ──────────────────────────────────────────────── */
const QuizState = {
  quizId: null,
  quiz: null,       
  questions: [],         
  answers: {},         
  currentIdx: 0,
  submitted: false,
  result: null,       
  timerSecs: 0,
  timerInterval: null,
  startTime: null,
};

/* ─── Entry Point ────────────────────────────────────────── */
async function renderQuizPage(params = {}) {
  if (!Auth.requireAuth()) return;


  const quizId = params.quizId || params.id;
  if (!quizId) { Router.navigate('dashboard'); return; }

  // Reset state
  QuizState.quizId = quizId;
  QuizState.quiz = null;
  QuizState.questions = [];
  QuizState.answers = {};
  QuizState.currentIdx = 0;
  QuizState.submitted = false;
  QuizState.result = null;
  clearInterval(QuizState.timerInterval);

  // Loading shell
  setPage(`
    <div class="quiz-page">
      <div class="quiz-header">
        <div class="container">
          <div style="display:flex;align-items:center;justify-content:center;min-height:120px;">
            <div class="loader-ring"></div>
          </div>
        </div>
      </div>
    </div>
  `);

  // Fetch full quiz
  try {
    QuizState.quiz = await QuizzesAPI.full(quizId);
  } catch (err) {
    showQuizError(err?.message || 'Failed to load quiz.');
    return;
  }

  const quiz = QuizState.quiz;

  // Normalise questions array (API shape: quiz.questions[])
  QuizState.questions = Array.isArray(quiz.questions)
    ? quiz.questions
    : (Array.isArray(quiz.quizQuestions) ? quiz.quizQuestions : []);

  if (!QuizState.questions.length) {
    showQuizError('This quiz has no questions yet.');
    return;
  }

  // Start 30-min timer
  QuizState.timerSecs = 10 * 60;
  QuizState.startTime = Date.now();
  startTimer();

  renderQuizUI();
}

/* ─── Render Quiz UI ─────────────────────────────────────── */
function renderQuizUI() {
  const quiz = QuizState.quiz;
  const questions = QuizState.questions;
  const total = questions.length;
  const answered = Object.keys(QuizState.answers).length;
  const current = QuizState.currentIdx;
  const q = questions[current];

  
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Answers for this question (API shape: q.answers[] | q.quizAnswers[])
  const options = Array.isArray(q.answers) ? q.answers
    : (Array.isArray(q.quizAnswers) ? q.quizAnswers : []);

  const selectedAnswerId = QuizState.answers[q.id] ?? null;
  const isLast = current === total - 1;
  const pct = Math.round((answered / total) * 100);

  setPage(`
    <div class="quiz-page">
 
      <!-- Header -->
      <div class="quiz-header">
        <div class="container">
          <div class="quiz-header__inner">
            <div class="quiz-header__left">
              <div class="quiz-header__breadcrumb">
                <a onclick="handleQuizExit()">Dashboard</a>
                <span>›</span>
                <span style="color:rgba(255,255,255,0.7);">Quiz</span>
              </div>
              <div class="quiz-header__tag">❓ Quiz</div>
              <h1 class="quiz-header__title">
                ${escapeHtml(quiz.title || 'Quiz')}
              </h1>
              <div class="quiz-header__meta">
                <div class="quiz-header__meta-item">
                  📋 <strong>${total}</strong> questions
                </div>
                <div class="quiz-header__meta-item">
                  ✅ <strong>${answered}</strong> answered
                </div>
              </div>
            </div>
 
            <!-- Timer -->
            <div class="quiz-timer" id="quiz-timer">
              <div class="quiz-timer__value" id="timer-value">30:00</div>
              <div class="quiz-timer__label">Time Left</div>
            </div>
          </div>
        </div>
      </div>
 
      <!-- Progress Bar -->
      <div class="quiz-progress-wrap">
        <div class="container">
          <div class="quiz-progress-inner">
            <div class="quiz-progress-bar">
              <div class="quiz-progress-fill" style="width:${pct}%"></div>
            </div>
            <span class="quiz-progress-label">${answered}/${total} answered</span>
          </div>
          <!-- Question dots -->
          <div class="quiz-dots" style="margin-top:var(--space-3);">
            ${questions.map((qu, i) => {
    const isAnswered = QuizState.answers[qu.id] !== undefined;
    const isCurrent = i === current;
    return `
                <button class="quiz-dot ${isCurrent ? 'current' : ''} ${isAnswered && !isCurrent ? 'answered' : ''}"
                        onclick="jumpToQuestion(${i})"
                        title="Question ${i + 1}">
                  ${i + 1}
                </button>`;
  }).join('')}
          </div>
        </div>
      </div>
 
      <!-- Body -->
      <div class="quiz-body">
        <div class="container">
          <div class="quiz-layout">
 
            <!-- Question Card -->
            <div>
              <div class="quiz-question-card">
 
                <!-- Question Head -->
                <div class="quiz-question-head">
                  <div class="quiz-question-num">
                    Question ${current + 1} of ${total}
                  </div>
                  <div class="quiz-question-text">
                    ${escapeHtml(q.questionText || q.text || `Question ${current + 1}`)}
                  </div>
                </div>
 
                <!-- Answer Options -->
                <div class="quiz-answers" id="quiz-answers">
                  ${options.length
      ? options.map((opt, i) => {
        const optId = opt.id;
        const text = opt.answerText || opt.text || `Option ${i + 1}`;
        const isSel = String(selectedAnswerId) === String(optId);
        return `
                          <div class="quiz-answer ${isSel ? 'selected' : ''}"
                               id="answer-${optId}"
                               onclick="selectAnswer('${q.id}', '${optId}')">
                            <div class="quiz-answer__letter">${letters[i] || i + 1}</div>
                            <div class="quiz-answer__text">${escapeHtml(text)}</div>
                            <span class="quiz-answer__result-icon"></span>
                          </div>`;
      }).join('')
      : `<div style="padding:var(--space-6); color:var(--color-text-muted); text-align:center;">
                         No answer options found for this question.
                       </div>`
    }
                </div>
 
                <!-- Footer -->
                <div class="quiz-question-footer">
                  <div class="quiz-question-footer__left">
                    ${current > 0 ? `
                      <button class="quiz-skip-btn" onclick="jumpToQuestion(${current - 1})">
                        ← Previous
                      </button>` : ''}
                    ${!selectedAnswerId ? `
                      <button class="quiz-skip-btn" onclick="jumpToQuestion(${Math.min(current + 1, total - 1)})">
                        Skip →
                      </button>` : ''}
                  </div>
 
                  ${isLast
      ? `<button class="quiz-next-btn submit-btn"
                               id="submit-btn"
                               onclick="handleSubmitQuiz()"
                               ${answered === 0 ? 'disabled' : ''}>
                         <span class="btn-text">🏁 Submit Quiz</span>
                       </button>`
      : `<button class="quiz-next-btn"
                               onclick="jumpToQuestion(${current + 1})"
                               ${!selectedAnswerId ? '' : ''}>
                         Next Question →
                       </button>`
    }
                </div>
              </div>
            </div>
 
            <!-- Sidebar -->
            <div class="quiz-sidebar">
 
              <!-- Legend -->
              <div class="quiz-sidebar-card">
                <div class="quiz-sidebar-card__head">📊 Status</div>
                <div class="quiz-sidebar-card__body">
                  <div class="quiz-legend">
                    <div class="quiz-legend-item">
                      <div class="quiz-legend-dot quiz-legend-dot--answered"></div>
                      <span>Answered (${answered})</span>
                    </div>
                    <div class="quiz-legend-item">
                      <div class="quiz-legend-dot quiz-legend-dot--current"></div>
                      <span>Current</span>
                    </div>
                    <div class="quiz-legend-item">
                      <div class="quiz-legend-dot quiz-legend-dot--unanswered"></div>
                      <span>Not answered (${total - answered})</span>
                    </div>
                  </div>
                </div>
              </div>
 
              <!-- Submit reminder -->
              ${answered > 0 ? `
              <div class="quiz-sidebar-card">
                <div class="quiz-sidebar-card__body">
                  <div style="text-align:center;">
                    <div style="font-size:2rem; margin-bottom:var(--space-3);">
                      ${answered === total ? '🎉' : '📝'}
                    </div>
                    <div style="font-size:var(--text-sm); font-weight:600; color:var(--color-text); margin-bottom:var(--space-2);">
                      ${answered === total ? 'All answered!' : `${total - answered} remaining`}
                    </div>
                    <div style="font-size:var(--text-xs); color:var(--color-text-muted); margin-bottom:var(--space-4); line-height:var(--leading-relaxed);">
                      ${answered === total
        ? 'Ready to submit? Review your answers or click Submit.'
        : 'You can still go back and answer skipped questions.'}
                    </div>
                    <button class="quiz-next-btn submit-btn" style="width:100%;"
                            onclick="handleSubmitQuiz()">
                      🏁 Submit Now
                    </button>
                  </div>
                </div>
              </div>` : ''}
 
              <!-- Exit link -->
              <button onclick="handleQuizExit()"
                      style="width:100%; padding:var(--space-3); background:none; border:1.5px solid var(--color-border);
                             border-radius:var(--radius-lg); font-family:var(--font-body); font-size:var(--text-sm);
                             color:var(--color-text-muted); cursor:pointer; transition:var(--transition-fast);"
                      onmouseover="this.style.borderColor='var(--color-danger)'; this.style.color='var(--color-danger)';"
                      onmouseout="this.style.borderColor='var(--color-border)'; this.style.color='var(--color-text-muted)';">
                🚪 Exit Quiz
              </button>
            </div>
 
          </div>
        </div>
      </div>
    </div>
  `);

  // Update timer display immediately
  updateTimerDisplay();
}

/* ─── Select an Answer ───────────────────────────────────── */
function selectAnswer(questionId, answerId) {
  if (QuizState.submitted) return;

  QuizState.answers[questionId] = answerId;

  // Update UI — remove selected from all, add to clicked
  document.querySelectorAll('.quiz-answer').forEach(el => {
    el.classList.remove('selected');
    el.querySelector('.quiz-answer__letter')?.classList.remove('selected');
  });

  const chosen = document.getElementById(`answer-${answerId}`);
  chosen?.classList.add('selected');

  // Update dots
  const dots = document.querySelectorAll('.quiz-dot');
  const idx = QuizState.currentIdx;
  if (dots[idx]) {
    dots[idx].classList.add('answered');
    dots[idx].classList.remove('current');
  }

  // Update answered count in header and sidebar
  const answered = Object.keys(QuizState.answers).length;
  const total = QuizState.questions.length;
  const pct = Math.round((answered / total) * 100);
  document.querySelector('.quiz-progress-fill')
    ?.style.setProperty('width', `${pct}%`);
  const label = document.querySelector('.quiz-progress-label');
  if (label) label.textContent = `${answered}/${total} answered`;

  // Auto-advance to next after 400ms if not last question
  if (QuizState.currentIdx < total - 1) {
    setTimeout(() => {
      jumpToQuestion(QuizState.currentIdx + 1);
    }, 400);
  }
}

/* ─── Jump to Question ───────────────────────────────────── */
function jumpToQuestion(index) {
  const total = QuizState.questions.length;
  if (index < 0 || index >= total) return;
  QuizState.currentIdx = index;
  renderQuizUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ─── Submit Quiz ────────────────────────────────────────── */
async function handleSubmitQuiz() {
  const answered = Object.keys(QuizState.answers).length;
  const total = QuizState.questions.length;

  // Warn if unanswered questions remain
  if (answered < total) {
    const unanswered = total - answered;
    const confirm = window.confirm(
      `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Submit anyway?`
    );
    if (!confirm) return;
  }

  // Disable submit btn
  const btn = document.getElementById('submit-btn');
  if (btn) { btn.disabled = true; btn.classList.add('loading'); btn.querySelector('.btn-text').textContent = ''; }

  clearInterval(QuizState.timerInterval);
  QuizState.submitted = true;

  
  const answers = Object.entries(QuizState.answers).map(([questionId, selectedAnswerId]) => ({
    questionId: parseInt(questionId) || questionId,
    selectedAnswerId: parseInt(selectedAnswerId) || selectedAnswerId,
  }));

  const payload = { answers };

  let result = null;
  try {
    result = await QuizzesAPI.submit(QuizState.quizId, payload);
  } catch (err) {
    
    try {
      result = await QuizAttemptsAPI.submit({
        quizId: parseInt(QuizState.quizId),
        selectedAnswerIds: Object.values(QuizState.answers).map(id => parseInt(id) || id),
      });
    } catch (err2) {
      
      result = computeLocalResult();
    }
  }

  QuizState.result = result;
  renderQuizResults();
}

/* ─── Client-side result computation (fallback) ─────────── */
function computeLocalResult() {
  const questions = QuizState.questions;
  let correct = 0;

  questions.forEach(q => {
    const selectedId = QuizState.answers[q.id];
    const options = Array.isArray(q.answers) ? q.answers
      : (Array.isArray(q.quizAnswers) ? q.quizAnswers : []);
    const correctOpt = options.find(o => o.isCorrect === true || o.isCorrect === 1);
    if (correctOpt && String(correctOpt.id) === String(selectedId)) correct++;
  });

  const total = questions.length;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    score,
    correctAnswers: correct,
    totalQuestions: total,
    incorrectAnswers: total - correct - (total - Object.keys(QuizState.answers).length),
    skippedAnswers: total - Object.keys(QuizState.answers).length,
    passed: score >= 60,
  };
}

/* ─── Results Page ───────────────────────────────────────── */
function renderQuizResults() {
  const result = QuizState.result || computeLocalResult();
  const questions = QuizState.questions;
  const total = questions.length;
  const quiz = QuizState.quiz;

  
  const correct = result.correctAnswers ?? result.correct ?? result.score ?? 0;
  const score = result.totalQuestions > 0
    ? Math.round((correct / result.totalQuestions) * 100)
    : (result.score ?? 0);
  const incorrect = result.incorrectAnswers ?? result.incorrect ?? (total - correct);
  const skipped = result.skippedAnswers ?? result.skipped ?? (total - Object.keys(QuizState.answers).length);
  const passed = result.passed ?? (score >= 60);

  // Time taken
  const elapsed = QuizState.startTime ? Math.floor((Date.now() - QuizState.startTime) / 1000) : 0;
  const timeTaken = formatQuizTime(elapsed);

  // Grade letter
  const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B'
    : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F';

  const gradeMsg = passed
    ? (score >= 90 ? '🌟 Outstanding!' : score >= 80 ? '🎉 Excellent!' : '✅ Passed!')
    : '📚 Keep Practicing';

  const gradeColor = passed
    ? (score >= 80 ? '#34d399' : '#a3e635')
    : '#f87171';

  
  const circ = 2 * Math.PI * 60;
  const offset = circ - (score / 100) * circ;

  setPage(`
    <div class="quiz-results">
 
      <!-- Score Hero -->
      <div class="quiz-results__hero">
        <div class="container">
          <div class="quiz-results__hero-inner">
 
            <div class="score-ring-wrap">
              <div class="score-ring">
                <svg width="140" height="140" viewBox="0 0 140 140">
                  <defs>
                    <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="${passed ? '#4f46e5' : '#ef4444'}"/>
                      <stop offset="100%" stop-color="${passed ? '#7c3aed' : '#f97316'}"/>
                    </linearGradient>
                  </defs>
                  <circle class="score-ring__track" cx="70" cy="70" r="60"/>
                  <circle class="score-ring__fill"  cx="70" cy="70" r="60"
                          stroke-dasharray="${circ}"
                          stroke-dashoffset="${circ}"
                          id="score-ring-fill"/>
                </svg>
                <div class="score-ring__center">
                  <span class="score-ring__pct">${correct}/${total}</span>
                  <span class="score-ring__label">${grade}</span>
                </div>
              </div>
            </div>
 
            <h1 class="quiz-results__grade" style="color:${gradeColor};">
              ${gradeMsg}
            </h1>
 
            <p class="quiz-results__sub">
              ${passed
      ? `You passed <strong style="color:white;">${escapeHtml(quiz?.title || 'this quiz')}</strong> with a score of ${score}%`
      : `You scored ${correct} out of ${total} on <strong style="color:white;">${escapeHtml(quiz?.title || 'this quiz')}</strong>. A score of 60% is required to pass.`}
            </p>
 
            <!-- Stats Row -->
            <div class="quiz-results__stats">
              <div class="quiz-results__stat">
                <div class="quiz-results__stat-value" style="color:#34d399;">${correct}</div>
                <div class="quiz-results__stat-label">Correct</div>
              </div>
              <div class="quiz-results__stat-divider"></div>
              <div class="quiz-results__stat">
                <div class="quiz-results__stat-value" style="color:#f87171;">${incorrect}</div>
                <div class="quiz-results__stat-label">Incorrect</div>
              </div>
              <div class="quiz-results__stat-divider"></div>
              <div class="quiz-results__stat">
                <div class="quiz-results__stat-value" style="color:rgba(255,255,255,0.5);">${skipped}</div>
                <div class="quiz-results__stat-label">Skipped</div>
              </div>
              <div class="quiz-results__stat-divider"></div>
              <div class="quiz-results__stat">
                <div class="quiz-results__stat-value">${total}</div>
                <div class="quiz-results__stat-label">Total</div>
              </div>
              <div class="quiz-results__stat-divider"></div>
              <div class="quiz-results__stat">
                <div class="quiz-results__stat-value" style="font-size:var(--text-base);">${timeTaken}</div>
                <div class="quiz-results__stat-label">Time Taken</div>
              </div>
            </div>
 
            <!-- Action Buttons -->
            <div class="quiz-results__actions">
              <button class="btn btn-ghost" onclick="retakeQuiz()">
                🔄 Retake Quiz
              </button>
              <button class="btn btn-primary btn-lg" onclick="Router.navigate('dashboard')">
                📊 Back to Dashboard
              </button>
              <button class="btn btn-ghost" onclick="scrollToReview()">
                📋 Review Answers
              </button>
            </div>
          </div>
        </div>
      </div>
 
      <!-- Review Section -->
      <div class="quiz-review" id="quiz-review-section">
        <div class="container">
          <h2 class="quiz-review__title">
            📋 Answer Review
            <span style="font-size:var(--text-sm); font-weight:normal; color:var(--color-text-muted);">
              — ${correct} correct out of ${total}
            </span>
          </h2>
          <div class="quiz-review__list">
            ${questions.map((q, i) => renderReviewCard(q, i)).join('')}
          </div>
        </div>
      </div>
 
    </div>
  `);

  
  setTimeout(() => {
    const ring = document.getElementById('score-ring-fill');
    if (ring) ring.style.strokeDashoffset = offset;
  }, 200);

  // Confetti for passing
  if (passed) {
    setTimeout(() => launchConfetti(), 400);
  }

  Toast.show(
    passed ? `🎉 You passed with ${score}%!` : `Score: ${score}% — Keep practicing!`,
    passed ? 'success' : 'warning',
    5000
  );
}

/* ─── Review Card ────────────────────────────────────────── */
function renderReviewCard(question, index) {
  const selectedId = QuizState.answers[question.id];
  const options = Array.isArray(question.answers) ? question.answers
    : (Array.isArray(question.quizAnswers) ? question.quizAnswers : []);
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  const correctOpt = options.find(o => o.isCorrect === true || o.isCorrect === 1);
  const selectedOpt = options.find(o => String(o.id) === String(selectedId));
  const wasCorrect = correctOpt && selectedOpt && String(correctOpt.id) === String(selectedOpt.id);
  const wasSkipped = !selectedId;

  let statusLabel, statusCls;
  if (wasSkipped) { statusLabel = '⏭ Skipped'; statusCls = 'skipped'; }
  else if (wasCorrect) { statusLabel = '✅ Correct'; statusCls = 'correct'; }
  else { statusLabel = '❌ Incorrect'; statusCls = 'incorrect'; }

  return `
    <div class="quiz-review-card ${wasCorrect ? 'correct-card' : wasSkipped ? '' : 'incorrect-card'}">
      <div class="quiz-review-card__head">
        <span class="quiz-review-card__num">Question ${index + 1}</span>
        <span class="quiz-review-card__status quiz-review-card__status--${statusCls}">
          ${statusLabel}
        </span>
      </div>
 
      <div class="quiz-review-card__question">
        ${escapeHtml(question.questionText || question.text || `Question ${index + 1}`)}
      </div>
 
      <div class="quiz-review-card__answers">
        ${options.map((opt, i) => {
    const isSelected = String(opt.id) === String(selectedId);
    const isCorrect = opt.isCorrect === true || opt.isCorrect === 1;

    let cls = '';
    let resultIcon = '';
    if (isCorrect && isSelected) { cls = 'correct'; resultIcon = '✅'; }
    else if (!isCorrect && isSelected) { cls = 'incorrect'; resultIcon = '❌'; }
    else if (isCorrect && !isSelected) { cls = 'missed'; resultIcon = '💡'; }

    return `
            <div class="quiz-answer ${cls} disabled">
              <div class="quiz-answer__letter">${letters[i] || i + 1}</div>
              <div class="quiz-answer__text">${escapeHtml(opt.answerText || opt.text || '')}</div>
              <span class="quiz-answer__result-icon">${resultIcon}</span>
            </div>`;
  }).join('')}
      </div>
    </div>
  `;
}

/* ─── Timer ──────────────────────────────────────────────── */
function startTimer() {
  clearInterval(QuizState.timerInterval);
  QuizState.timerInterval = setInterval(() => {
    QuizState.timerSecs--;
    updateTimerDisplay();

    if (QuizState.timerSecs <= 0) {
      clearInterval(QuizState.timerInterval);
      Toast.show('⏰ Time is up! Submitting your quiz…', 'warning', 4000);
      setTimeout(() => handleSubmitQuiz(), 1500);
    }
  }, 1000);
}

function updateTimerDisplay() {
  const el = document.getElementById('timer-value');
  const wrap = document.getElementById('quiz-timer');
  if (!el) return;

  const secs = QuizState.timerSecs;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  // Warning state under 2 minutes
  if (secs <= 120 && wrap) wrap.classList.add('warning');
  else if (wrap) wrap.classList.remove('warning');
}

/* ─── Confetti ───────────────────────────────────────────── */
function launchConfetti() {
  const colors = ['#4f46e5', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899'];
  const wrap = document.createElement('div');
  wrap.className = 'confetti-wrap';
  document.body.appendChild(wrap);

  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${Math.random() * 8 + 6}px;
      height: ${Math.random() * 8 + 6}px;
      animation-duration: ${Math.random() * 2 + 2}s;
      animation-delay: ${Math.random() * 1.5}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    wrap.appendChild(piece);
  }

  setTimeout(() => wrap.remove(), 5000);
}

/* ─── Helpers ────────────────────────────────────────────── */
function scrollToReview() {
  document.getElementById('quiz-review-section')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function retakeQuiz() {
  clearInterval(QuizState.timerInterval);
  renderQuizPage({ id: QuizState.quizId });
}

function handleQuizExit() {
  clearInterval(QuizState.timerInterval);
  if (!QuizState.submitted && Object.keys(QuizState.answers).length > 0) {
    if (!window.confirm('Exit quiz? Your answers will be lost.')) return;
  }
  Router.navigate('dashboard');
}

function formatQuizTime(totalSecs) {
  if (!totalSecs || isNaN(totalSecs)) return 'N/A';
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function showQuizError(message) {
  setPage(`
    <div class="empty-state section">
      <div class="empty-icon">⚠️</div>
      <h3>Could Not Load Quiz</h3>
      <p>${escapeHtml(message)}</p>
      <br>
      <button class="btn btn-primary" onclick="Router.navigate('dashboard')">
        ← Back to Dashboard
      </button>
    </div>
  `);
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderQuizPage = renderQuizPage;
window.selectAnswer = selectAnswer;
window.jumpToQuestion = jumpToQuestion;
window.handleSubmitQuiz = handleSubmitQuiz;
window.retakeQuiz = retakeQuiz;
window.handleQuizExit = handleQuizExit;
window.scrollToReview = scrollToReview;