/* ============================================================
   DroosOnline – Auth Pages (Login + Register)
   auth-pages.js
   ============================================================ */

/* ─────────────────────────────────────────────────────────────
   LOGIN PAGE
───────────────────────────────────────────────────────────── */
console.log('auth-pages.js loaded!');
function renderLoginPage() {
  setPage(`
    <div class="auth-page">
 
      <!-- Left decorative panel -->
      <div class="auth-panel">
        <div class="auth-panel__logo" onclick="Router.navigate('home')">
          <div class="auth-panel__logo-icon">🎓</div>
          <span class="auth-panel__logo-text">DroosOnline</span>
        </div>
 
        <div class="auth-panel__content">
          <h2 class="auth-panel__heading">
            Welcome<br>back to your<br><span>learning journey</span>
          </h2>
          <p class="auth-panel__sub">
            Pick up right where you left off. Your courses, progress, and
            certificates are all waiting for you.
          </p>
 
          <div class="auth-panel__features">
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">🚀</div>
              Continue from where you stopped
            </div>
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">📜</div>
              Track certificates and progress
            </div>
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">🌍</div>
              Access from any device, anytime
            </div>
          </div>
        </div>
 
        <div class="auth-panel__testimonial">
          <p class="auth-panel__testimonial-text">
            "DroosOnline completely changed how I approach learning.
            The courses are practical and the instructors are world-class."
          </p>
          <div class="auth-panel__testimonial-author">
            <div class="auth-panel__testimonial-avatar">SM</div>
            <div>
              <div class="auth-panel__testimonial-name">Sara Mohamed</div>
              <div class="auth-panel__testimonial-role">Full-Stack Developer</div>
            </div>
          </div>
        </div>
      </div>
 
      <!-- Right form panel -->
      <div class="auth-form-panel">
        <div class="auth-form-wrap">
          <h1>Sign in</h1>
          <p class="auth-subtitle">
            Don't have an account?
            <a onclick="Router.navigate('register')">Create one free →</a>
          </p>
 
          <!-- Error / success banners -->
          <div id="login-banner" style="display:none; margin-bottom:var(--space-4);"></div>
 
          <form class="auth-form" id="login-form" novalidate onsubmit="return false;">
 
            <!-- Email -->
            <div class="form-group">
              <label class="form-label" for="login-email">Email address</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">✉️</span>
                <input
                  type="email"
                  id="login-email"
                  class="auth-input"
                  placeholder="you@example.com"
                  autocomplete="email"
                  required
                />
              </div>
              <span class="field-error" id="login-email-err"></span>
            </div>
 
            <!-- Password -->
            <div class="form-group">
              <label class="form-label" for="login-password">Password</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">🔒</span>
                <input
                  type="password"
                  id="login-password"
                  class="auth-input has-toggle"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  required
                />
                <button type="button" class="pw-toggle" onclick="togglePassword('login-password', this)"
                        aria-label="Show password">👁️</button>
              </div>
              <span class="field-error" id="login-password-err"></span>
            </div>
 
            <!-- Forgot password -->
            <div class="auth-forgot">
                <a onclick="Router.navigate('forgot-password')">
                  Forgot password?
                </a>
            </div>
 
            <!-- Submit -->
            <button type="button" class="auth-submit" id="login-btn" onclick="handleLogin()">
              <div class="btn-spinner"></div>
              <span class="btn-text">Sign In →</span>
            </button>
 
          </form>
 
          <div class="auth-switch">
            New to DroosOnline?
            <a onclick="Router.navigate('register')">Create a free account</a>
          </div>
        </div>
      </div>
 
    </div>
  `);

  
  setTimeout(() => document.getElementById('login-email')?.focus(), 100);

 
  document.getElementById('login-form')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleLogin();
  });
}











function renderForgotPasswordPage() {
    setPage(`
    <div class="auth-page">

      <div class="auth-panel">
        <div class="auth-panel__logo" onclick="Router.navigate('home')">
          <div class="auth-panel__logo-icon">🎓</div>
          <span class="auth-panel__logo-text">DroosOnline</span>
        </div>

        <div class="auth-panel__content">
          <h2 class="auth-panel__heading">
            Reset your<br><span>password</span>
          </h2>

          <p class="auth-panel__sub">
            Enter your email and the OTP code to create a new password.
          </p>
        </div>
      </div>

      <div class="auth-form-panel">
        <div class="auth-form-wrap">

          <h1>Forgot Password</h1>

          <div id="forgot-banner"
               style="display:none; margin-bottom:var(--space-4);"></div>

          <form class="auth-form" onsubmit="return false;">

            <div class="form-group">
              <label class="form-label">Email</label>

              <div class="auth-input-wrap">
                <span class="auth-input-icon">✉️</span>

                <input
                  type="email"
                  id="forgot-email"
                  class="auth-input"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <button
              type="button"
              class="auth-submit"
              onclick="handleForgotPassword()"
            >
              Send OTP
            </button>

            <div id="reset-section" style="display:none;">

              <div class="form-group" style="margin-top:20px;">
                <label class="form-label">OTP Code</label>

                <div class="auth-input-wrap">
                  <span class="auth-input-icon">🔢</span>

                  <input
                    type="text"
                    id="forgot-otp"
                    class="auth-input"
                    placeholder="Enter OTP"
                  />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">New Password</label>

                <div class="auth-input-wrap">
                  <span class="auth-input-icon">🔒</span>

                  <input
                    type="password"
                    id="forgot-password"
                    class="auth-input"
                    placeholder="New password"
                  />
                </div>
              </div>

              <button
                type="button"
                class="auth-submit"
                onclick="handleResetPassword()"
              >
                Reset Password
              </button>

            </div>

            <div class="auth-switch">
              Back to login?
              <a onclick="Router.navigate('login')">Sign in</a>
            </div>

          </form>
        </div>
      </div>
    </div>
  `);
}








/* ─────────────────────────────────────────────────────────────
   REGISTER PAGE
───────────────────────────────────────────────────────────── */
function renderRegisterPage() {
  setPage(`
    <div class="auth-page">
 
      <!-- Left decorative panel -->
      <div class="auth-panel">
        <div class="auth-panel__logo" onclick="Router.navigate('home')">
          <div class="auth-panel__logo-icon">🎓</div>
          <span class="auth-panel__logo-text">DroosOnline</span>
        </div>
 
        <div class="auth-panel__content">
          <h2 class="auth-panel__heading">
            Start learning<br><span>for free</span><br>today
          </h2>
          <p class="auth-panel__sub">
            Join 50,000+ learners who are building real skills and
            advancing their careers on DroosOnline.
          </p>
 
          <div class="auth-panel__features">
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">🎓</div>
              1,200+ expert-led courses
            </div>
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">📱</div>
              Learn on any device
            </div>
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">🏆</div>
              Earn recognized certificates
            </div>
            <div class="auth-panel__feature">
              <div class="auth-panel__feature-icon">♾️</div>
              Lifetime course access
            </div>
          </div>
        </div>
 
        <div class="auth-panel__testimonial">
          <p class="auth-panel__testimonial-text">
            "I went from zero to landing a developer job in 8 months.
            The structured paths and mentorship made all the difference."
          </p>
          <div class="auth-panel__testimonial-author">
            <div class="auth-panel__testimonial-avatar">AK</div>
            <div>
              <div class="auth-panel__testimonial-name">Ahmed Kamal</div>
              <div class="auth-panel__testimonial-role">Junior Frontend Dev</div>
            </div>
          </div>
        </div>
      </div>
 
      <!-- Right form panel -->
      <div class="auth-form-panel">
        <div class="auth-form-wrap">
          <h1>Create account</h1>
          <p class="auth-subtitle">
            Already have an account?
            <a onclick="Router.navigate('login')">Sign in →</a>
          </p>
 
          <!-- Error / success banner -->
          <div id="register-banner" style="display:none; margin-bottom:var(--space-4);"></div>
 
          <form class="auth-form" id="register-form" novalidate onsubmit="return false;">
 
            <!-- Full Name -->
            <div class="form-group">
              <label class="form-label" for="reg-name">Full name</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">👤</span>
                <input
                  type="text"
                  id="reg-name"
                  class="auth-input"
                  placeholder="Your full name"
                  autocomplete="name"
                  required
                />
              </div>
              <span class="field-error" id="reg-name-err"></span>
            </div>
 
            <!-- Email -->
            <div class="form-group">
              <label class="form-label" for="reg-email">Email address</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">✉️</span>
                <input
                  type="email"
                  id="reg-email"
                  class="auth-input"
                  placeholder="you@example.com"
                  autocomplete="email"
                  required
                />
              </div>
              <span class="field-error" id="reg-email-err"></span>
            </div>
 
            <!-- Phone -->
            <div class="form-group">
              <label class="form-label" for="reg-phone">Phone number</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">📱</span>
                <input
                  type="tel"
                  id="reg-phone"
                  class="auth-input"
                  placeholder="+20 100 000 0000"
                  autocomplete="tel"
                />
              </div>
              <span class="field-error" id="reg-phone-err"></span>
            </div>
 
            <!-- Password -->
            <div class="form-group">
              <label class="form-label" for="reg-password">Password</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">🔒</span>
                <input
                  type="password"
                  id="reg-password"
                  class="auth-input has-toggle"
                  placeholder="Min. 8 characters"
                  autocomplete="new-password"
                  required
                  oninput="checkPasswordStrength(this.value)"
                />
                <button type="button" class="pw-toggle"
                        onclick="togglePassword('reg-password', this)"
                        aria-label="Show password">👁️</button>
              </div>
              <span class="field-error" id="reg-password-err"></span>
              <!-- Password strength meter -->
              <div id="pw-strength-wrap" style="display:none; margin-top:var(--space-2);">
                <div class="progress-bar">
                  <div class="progress-fill" id="pw-strength-bar" style="width:0%; transition:width 0.3s ease, background 0.3s ease;"></div>
                </div>
                <span id="pw-strength-label" style="font-size:var(--text-xs); margin-top:4px; display:block;"></span>
              </div>
            </div>
 
            <!-- Confirm Password -->
            <div class="form-group">
              <label class="form-label" for="reg-confirm">Confirm password</label>
              <div class="auth-input-wrap">
                <span class="auth-input-icon">🔒</span>
                <input
                  type="password"
                  id="reg-confirm"
                  class="auth-input has-toggle"
                  placeholder="Re-enter password"
                  autocomplete="new-password"
                  required
                />
                <button type="button" class="pw-toggle"
                        onclick="togglePassword('reg-confirm', this)"
                        aria-label="Show password">👁️</button>
              </div>
              <span class="field-error" id="reg-confirm-err"></span>
            </div>
 
            <!-- Role selector -->
            <div class="form-group">
              <label class="form-label">I want to join as</label>
              <div class="role-selector">
                <label class="role-option">
                  <input type="radio" name="reg-role" value="Student" checked />
                  <div class="role-card">
                    <span class="role-card-icon">🎓</span>
                    <span class="role-card-label">Student</span>
                    <span class="role-card-desc">Learn new skills</span>
                  </div>
                </label>
                <label class="role-option">
                  <input type="radio" name="reg-role" value="Teacher" />
                  <div class="role-card">
                    <span class="role-card-icon">👩‍🏫</span>
                    <span class="role-card-label">Teacher</span>
                    <span class="role-card-desc">Share your expertise</span>
                  </div>
                </label>
              </div>
              <span class="field-error" id="reg-role-err"></span>
            </div>
 
            <!-- Submit -->
            <button type="button" class="auth-submit" id="register-btn" onclick="handleRegister()">
              <div class="btn-spinner"></div>
              <span class="btn-text">Create Free Account →</span>
            </button>
 
          </form>
 
          <p style="text-align:center; font-size:var(--text-xs); color:var(--color-text-muted); margin-top:var(--space-4); line-height:var(--leading-relaxed);">
            By creating an account you agree to our
            <a href="#" style="color:var(--color-primary);">Terms of Service</a>
            and
            <a href="#" style="color:var(--color-primary);">Privacy Policy</a>.
          </p>
 
          <div class="auth-switch">
            Already have an account?
            <a onclick="Router.navigate('login')">Sign in here</a>
          </div>
        </div>
      </div>
 
    </div>
  `);

  // Focus name field
  setTimeout(() => document.getElementById('reg-name')?.focus(), 100);

  // Enter key submit
  document.getElementById('register-form')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleRegister();
  });
}

/* ─────────────────────────────────────────────────────────────
   HANDLERS
───────────────────────────────────────────────────────────── */

/** Login handler */
async function handleLogin() {
  
  clearAuthErrors('login');

  const email = document.getElementById('login-email')?.value?.trim();
  const password = document.getElementById('login-password')?.value;

  
  let valid = true;

  if (!email) {
    setFieldError('login-email', 'Email is required.');
    valid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('login-email', 'Please enter a valid email address.');
    valid = false;
  }

  if (!password) {
    setFieldError('login-password', 'Password is required.');
    valid = false;
  }

  if (!valid) return;

  // Loading state
  setAuthLoading('login-btn', true);

  try {
    const user = await Auth.login(email, password);

    Toast.show(`Welcome back, ${user?.fullName?.split(' ')[0] || 'there'}! 👋`, 'success');

    
    const role = Auth.getUserRole();
    if (role === 'teacher') {
      Router.navigate('teacher');
    } else if (role === 'admin') {
        Router.navigate('dashboard');
    } else {
      Router.navigate('dashboard');
    }

  } catch (err) {
    setAuthLoading('login-btn', false);
    const msg = err?.message || 'Login failed. Please check your credentials.';
    showAuthBanner('login-banner', msg, 'error');
    Toast.show(msg, 'error');
  }
}

/** Register handler */
async function handleRegister() {
  clearAuthErrors('register');

  const fullName = document.getElementById('reg-name')?.value?.trim();
  const email = document.getElementById('reg-email')?.value?.trim();
  const phone = document.getElementById('reg-phone')?.value?.trim();
  const password = document.getElementById('reg-password')?.value;
  const confirm = document.getElementById('reg-confirm')?.value;
  const role = document.querySelector('input[name="reg-role"]:checked')?.value || 'Student';

  let valid = true;

  if (!fullName || fullName.length < 2) {
    setFieldError('reg-name', 'Please enter your full name (min 2 characters).');
    valid = false;
  }

  if (!email) {
    setFieldError('reg-email', 'Email is required.');
    valid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('reg-email', 'Please enter a valid email address.');
    valid = false;
  }

  if (phone && !isValidPhone(phone)) {
    setFieldError('reg-phone', 'Please enter a valid phone number.');
    valid = false;
  }

  if (!password) {
    setFieldError('reg-password', 'Password is required.');
    valid = false;
  } else if (password.length < 8) {
    setFieldError('reg-password', 'Password must be at least 8 characters.');
    valid = false;
  }

  if (!confirm) {
    setFieldError('reg-confirm', 'Please confirm your password.');
    valid = false;
  } else if (password !== confirm) {
    setFieldError('reg-confirm', 'Passwords do not match.');
    valid = false;
  }

  if (!valid) return;

  setAuthLoading('register-btn', true);

  try {
    await Auth.register({
      fullName,
      email,
      password,
      phoneNumber: phone || '',
      role,
    });

    // Auto-login after successful registration
    showAuthBanner('register-banner',
      'Account created! Signing you in…', 'success');

    await Auth.login(email, password);

    Toast.show(`Welcome to DroosOnline, ${fullName.split(' ')[0]}! 🎉`, 'success');

    const userRole = Auth.getUserRole();
    if (userRole === 'teacher') {
      Router.navigate('teacher');
    } else {
      Router.navigate('dashboard');
    }

  } catch (err) {
    setAuthLoading('register-btn', false);
    const msg = err?.message || 'Registration failed. Please try again.';
    showAuthBanner('register-banner', msg, 'error');
    Toast.show(msg, 'error');
  }
}











async function handleForgotPassword() {

    const email =
        document.getElementById('forgot-email')?.value?.trim();

    if (!email) {
        Toast.show('Please enter your email.', 'error');
        return;
    }

    try {

        const result =
            await AuthAPI.forgotPassword({ email });

        Toast.show(
            `OTP: ${result.otp}`,
            'success'
        );

        document
            .getElementById('reset-section')
            .style.display = 'block';

    } catch (err) {

        Toast.show(
            err?.message || 'Failed to send OTP',
            'error'
        );
    }
}

async function handleResetPassword() {

    const email =
        document.getElementById('forgot-email')?.value?.trim();

    const otp =
        document.getElementById('forgot-otp')?.value?.trim();

    const newPassword =
        document.getElementById('forgot-password')?.value;

    if (!otp || !newPassword) {

        Toast.show(
            'Please fill all fields.',
            'error'
        );

        return;
    }

    try {

        await AuthAPI.resetPassword({
            email,
            otp,
            newPassword
        });

        Toast.show(
            'Password reset successful 🎉',
            'success'
        );

        Router.navigate('login');

    } catch (err) {

        Toast.show(
            err?.message || 'Reset failed',
            'error'
        );
    }
}












/* ─────────────────────────────────────────────────────────────
   UI HELPERS
───────────────────────────────────────────────────────────── */

/** Show/hide password */
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.textContent = isHidden ? '🙈' : '👁️';
  btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
}

/** Password strength meter */
function checkPasswordStrength(value) {
  const wrap = document.getElementById('pw-strength-wrap');
  const bar = document.getElementById('pw-strength-bar');
  const label = document.getElementById('pw-strength-label');
  if (!wrap || !bar || !label) return;

  if (!value) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';

  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const levels = [
    { pct: '20%', color: '#ef4444', text: '🔴 Very weak' },
    { pct: '40%', color: '#f59e0b', text: '🟠 Weak' },
    { pct: '60%', color: '#eab308', text: '🟡 Fair' },
    { pct: '80%', color: '#22c55e', text: '🟢 Strong' },
    { pct: '100%', color: '#10b981', text: '✅ Very strong' },
  ];

  const lvl = levels[Math.min(score - 1, 4)] || levels[0];
  bar.style.width = lvl.pct;
  bar.style.background = lvl.color;
  label.textContent = lvl.text;
  label.style.color = lvl.color;
}

/** Set field-level error */
function setFieldError(errId, message) {
  const el = document.getElementById(errId);
  if (!el) return;
  el.textContent = `⚠ ${message}`;

  // Highlight the input
  const inputId = errId.replace('-err', '');
  const input = document.getElementById(inputId);
  input?.classList.add('input-error');
}

/** Clear all errors for a form prefix */
function clearAuthErrors(prefix) {
  // Clear field errors
  document.querySelectorAll(`[id^="${prefix}-"][id$="-err"]`).forEach(el => {
    el.textContent = '';
  });
  // Remove error class from inputs
  document.querySelectorAll('.auth-input.input-error').forEach(el => {
    el.classList.remove('input-error');
  });
  // Hide banner
  const banner = document.getElementById(`${prefix}-banner`);
  if (banner) banner.style.display = 'none';
}

/** Show banner below heading */
function showAuthBanner(bannerId, message, type = 'error') {
  const banner = document.getElementById(bannerId);
  if (!banner) return;

  const icons = { error: '❌', success: '✅', info: 'ℹ️' };
  banner.className = type === 'error' ? 'auth-error-banner' : 'auth-success-banner';
  banner.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  banner.style.display = 'flex';
}

/** Toggle loading state on submit button */
function setAuthLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.classList.toggle('loading', loading);
}

/* ─────────────────────────────────────────────────────────────
   VALIDATORS
───────────────────────────────────────────────────────────── */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[\+]?[\d\s\-\(\)]{7,15}$/.test(phone);
}

/* ─────────────────────────────────────────────────────────────
   EXPOSE
───────────────────────────────────────────────────────────── */
window.renderLoginPage = renderLoginPage;
window.renderRegisterPage = renderRegisterPage;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.togglePassword = togglePassword;
window.checkPasswordStrength = checkPasswordStrength;
window.renderForgotPasswordPage = renderForgotPasswordPage;
window.handleForgotPassword = handleForgotPassword;
window.handleResetPassword = handleResetPassword;