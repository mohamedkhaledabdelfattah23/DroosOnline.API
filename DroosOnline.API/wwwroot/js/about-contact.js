/* ============================================================
   DroosOnline – About & Contact Pages (about-contact.js)
   Routes: #about  |  #contact
   ============================================================ */

/* ══════════════════════════════════════════════════════════
   ABOUT PAGE
══════════════════════════════════════════════════════════ */
function renderAboutPage() {

    const team = [
        { initials: 'AK', name: 'Ahmed Kamal', role: 'CEO & Co-Founder', bio: '10+ years in EdTech. Former Google engineer passionate about democratizing education.', socials: ['𝕏', 'in', '🌐'] },
        { initials: 'SM', name: 'Sara Mohamed', role: 'CTO & Co-Founder', bio: 'Full-stack architect with a vision for scalable, accessible learning platforms.', socials: ['𝕏', 'in', '💻'] },
        { initials: 'KH', name: 'Khaled Hassan', role: 'Head of Curriculum', bio: 'PhD in Education Technology. Designed courses taken by over 200,000 learners.', socials: ['𝕏', 'in', '🌐'] },
        { initials: 'NI', name: 'Nour Ibrahim', role: 'Head of Design', bio: 'Award-winning UX designer. Obsessed with creating intuitive learning experiences.', socials: ['𝕏', 'in', '🎨'] },
    ];

    const values = [
        { icon: '🌍', title: 'Accessible to All', desc: 'We believe world-class education should be available to everyone, everywhere, regardless of background or budget.' },
        { icon: '🏆', title: 'Quality First', desc: 'Every course is reviewed by industry experts to ensure you learn skills that are truly relevant and up-to-date.' },
        { icon: '🤝', title: 'Community Driven', desc: 'Learning is better together. Our platform fosters a supportive community where students and teachers thrive.' },
        { icon: '🚀', title: 'Career Focused', desc: 'Everything we do is designed to help you build real skills and land real opportunities in your career.' },
        { icon: '💡', title: 'Always Innovating', desc: 'We continuously improve our platform using student feedback, the latest research, and emerging technologies.' },
        { icon: '❤️', title: 'Learner Obsessed', desc: 'Our students are at the heart of every decision we make. Your success is our success.' },
    ];

    const timeline = [
        { year: '2020', icon: '🌱', title: 'DroosOnline Founded', desc: 'Started with a small team of 4 and 50 courses. Our mission: make quality education accessible to all.' },
        { year: '2021', icon: '📈', title: '10,000 Students Milestone', desc: 'Reached our first 10,000 enrolled students. Launched mobile-responsive platform with live sessions.' },
        { year: '2022', icon: '🌍', title: 'Expanded Globally', desc: 'Launched in 15 new countries. Partnered with 50+ industry-leading instructors worldwide.' },
        { year: '2023', icon: '🤖', title: 'AI Features Launch', desc: 'Introduced AI-powered quiz generation and personalized learning paths for every student.' },
        { year: '2024', icon: '🏆', title: '50,000 Learners Strong', desc: 'Hit 50,000 active students. Awarded Best EdTech Platform of the Year.' },
    ];

    setPage(`
    <!-- ═══ HERO ═══ -->
    <div class="about-hero">
      <div class="container">
        <div class="about-hero__inner">
          <div class="about-hero__tag">ℹ️ Our Story</div>
          <h1>Empowering <span>Learners</span><br>Worldwide</h1>
          <p>
            DroosOnline was built on a simple belief: everyone deserves access to
            world-class education. Since 2020, we've helped over 50,000 learners
            transform their careers and lives.
          </p>
          <div class="about-hero__stats">
            ${[
            ['50K+', 'Students'],
            ['1,200+', 'Courses'],
            ['300+', 'Instructors'],
            ['98%', 'Satisfaction'],
        ].map(([val, lbl]) => `
              <div class="about-hero__stat">
                <span class="about-hero__stat-val">${val}</span>
                <span class="about-hero__stat-label">${lbl}</span>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>
 
    <!-- ═══ MISSION ═══ -->
    <section class="about-mission section">
      <div class="container">
        <div class="about-mission__grid">
          <div>
            <div class="about-mission__badge">🎯 Our Mission</div>
            <h2>Education Without <span class="text-gradient">Barriers</span></h2>
            <p>
              We started DroosOnline because we saw a gap: talented people who wanted
              to grow but couldn't access the right resources. Too expensive. Too rigid.
              Too disconnected from the real world.
            </p>
            <p>
              So we built something different — a platform where expert instructors
              create practical, career-focused content that students can access anytime,
              anywhere, at any budget.
            </p>
            <div class="about-mission__points">
              ${[
            ['🎓', 'Expert-vetted courses that match industry standards'],
            ['⚡', 'Live sessions, recorded videos, quizzes — all in one place'],
            ['📜', 'Certificates recognized by top employers worldwide'],
            ['💬', 'Community support from peers and instructors'],
        ].map(([icon, text]) => `
                <div class="about-mission__point">
                  <div class="about-mission__point-icon">${icon}</div>
                  <span>${text}</span>
                </div>`).join('')}
            </div>
          </div>
          <div class="about-mission__visual">
            <div class="about-mission__float about-mission__float--tl">
              ⭐ 4.9 Average Rating
            </div>
            <div class="about-mission__card-main">
              <span class="about-mission__card-main-icon">🎓</span>
              <h3>DroosOnline</h3>
              <p>Your gateway to world-class education</p>
              <div style="margin-top:var(--space-5);display:flex;justify-content:center;gap:var(--space-4);">
                ${['📚', '🎬', '❓', '🏆'].map(i => `
                  <div style="width:40px;height:40px;border-radius:var(--radius-md);background:var(--gradient-soft);display:flex;align-items:center;justify-content:center;font-size:18px;">${i}</div>`
        ).join('')}
              </div>
            </div>
            <div class="about-mission__float about-mission__float--br">
              🏆 50K+ Graduates
            </div>
          </div>
        </div>
      </div>
    </section>
 
    <!-- ═══ VALUES ═══ -->
    <section class="about-values">
      <div class="container">
        <div class="section-header">
          <div class="section-label">What Drives Us</div>
          <h2>Our Core <span class="text-gradient">Values</span></h2>
          <p>The principles that guide every decision we make at DroosOnline.</p>
        </div>
        <div class="about-values-grid stagger-children">
          ${values.map(v => `
            <div class="about-value-card">
              <div class="about-value-card__icon">${v.icon}</div>
              <h3>${v.title}</h3>
              <p>${v.desc}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>
 
    <!-- ═══ TEAM ═══ -->
    <section class="about-team section">
      <div class="container">
        <div class="section-header">
          <div class="section-label">The People</div>
          <h2>Meet the <span class="text-gradient">Team</span></h2>
          <p>The passionate minds behind DroosOnline, dedicated to your learning success.</p>
        </div>
        <div class="about-team-grid stagger-children">
          ${team.map(m => `
            <div class="about-team-card">
              <div class="about-team-card__avatar">${m.initials}</div>
              <div class="about-team-card__name">${m.name}</div>
              <div class="about-team-card__role">${m.role}</div>
              <p class="about-team-card__bio">${m.bio}</p>
              <div class="about-team-card__socials">
                ${m.socials.map(s => `
                  <a class="about-team-card__social" href="#" onclick="return false;">${s}</a>`).join('')}
              </div>
            </div>`).join('')}
        </div>
      </div>
    </section>
 
    <!-- ═══ TIMELINE ═══ -->
    <section class="about-timeline">
      <div class="container">
        <div class="section-header">
          <div class="section-label">Our Journey</div>
          <h2>From Idea to <span class="text-gradient">Impact</span></h2>
          <p>A look at the milestones that shaped who we are today.</p>
        </div>
        <div class="about-timeline__list">
          ${timeline.map((t, i) => `
            <div class="about-timeline__item">
              ${i % 2 === 0
                ? `<div class="about-timeline__content">
                    <div class="about-timeline__year">${t.year}</div>
                    <div class="about-timeline__title">${t.title}</div>
                    <p class="about-timeline__desc">${t.desc}</p>
                  </div>
                  <div class="about-timeline__dot">${t.icon}</div>
                  <div></div>`
                : `<div></div>
                  <div class="about-timeline__dot">${t.icon}</div>
                  <div class="about-timeline__content">
                    <div class="about-timeline__year">${t.year}</div>
                    <div class="about-timeline__title">${t.title}</div>
                    <p class="about-timeline__desc">${t.desc}</p>
                  </div>`
            }
            </div>`).join('')}
        </div>
      </div>
    </section>
 
    <!-- ═══ CTA ═══ -->
    <div class="container">
      <div class="cta-banner">
        <div class="cta-banner__inner">
          <div class="cta-banner__tag">🚀 Join Us</div>
          <h2>Be Part of Our<br>Growing Community</h2>
          <p>Join 50,000+ learners already transforming their careers on DroosOnline.</p>
          <div class="cta-banner__actions">
            <button class="btn btn-primary btn-xl" onclick="Router.navigate('register')">
              🎓 Start Learning Free
            </button>
            <button class="btn btn-ghost btn-xl" onclick="Router.navigate('contact')">
              📬 Contact Us
            </button>
          </div>
        </div>
      </div>
    </div>
  `);
}

/* ══════════════════════════════════════════════════════════
   CONTACT PAGE
══════════════════════════════════════════════════════════ */
function renderContactPage() {

    const faqs = [
        { q: 'How do I reset my password?', a: 'Go to the Login page and click "Forgot Password". You will receive an email with reset instructions within 2 minutes.' },
        { q: 'Can I get a refund?', a: 'Yes! We offer a 30-day money-back guarantee on all paid courses, no questions asked.' },
        { q: 'How do I become an instructor?', a: 'Register as a Teacher on our signup page. Once approved, you can create and publish courses from your Teacher Panel.' },
        { q: 'Are the certificates recognized?', a: 'Our certificates are recognized by hundreds of companies worldwide and are shareable on LinkedIn.' },
        { q: 'Can I access courses offline?', a: 'Currently courses require an internet connection, but we are working on an offline mode for mobile.' },
    ];

    setPage(`
    <!-- ═══ HERO ═══ -->
    <div class="contact-hero">
      <div class="container">
        <div class="contact-hero__inner">
          <div class="contact-hero__tag">📬 Get in Touch</div>
          <h1>We're Here to <span>Help</span></h1>
          <p>Have a question, suggestion, or just want to say hello?
             Our team typically responds within 24 hours.</p>
        </div>
      </div>
    </div>
 
    <!-- ═══ INFO CARDS ═══ -->
    <div class="container">
      <div class="contact-info-grid">
        ${[
            { icon: '📧', title: 'Email Us', desc: 'Send us an email and we\'ll get back to you within 24 hours.', link: 'support@droosonline.com', href: 'mailto:support@droosonline.com' },
            { icon: '💬', title: 'Live Chat', desc: 'Chat with our support team during business hours (9am – 6pm GMT+3).', link: 'Start Live Chat', href: '#' },
            { icon: '📞', title: 'Call Us', desc: 'Available Monday to Friday, 9am to 6pm (Cairo Time, GMT+3).', link: '+20 100 000 0000', href: 'tel:+201000000000' },
        ].map(c => `
          <div class="contact-info-card">
            <div class="contact-info-card__icon">${c.icon}</div>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
            <a href="${c.href}">${c.link}</a>
          </div>`).join('')}
      </div>
    </div>
 
    <!-- ═══ MAIN GRID ═══ -->
    <div class="contact-main">
      <div class="container">
        <div class="contact-grid">
 
          <!-- Form -->
          <div class="contact-form-card">
            <div class="contact-form-card__head">
              <h2>Send a Message</h2>
              <p>Fill out the form and our team will get back to you shortly.</p>
            </div>
 
            <div id="contact-form-body">
              <form class="contact-form" id="contact-form" novalidate onsubmit="return false;">
 
                <div class="contact-form-row">
                  <div class="form-group">
                    <label class="form-label">First Name</label>
                    <div class="contact-input-wrap">
                      <span class="contact-input-icon">👤</span>
                      <input type="text" id="cf-first" class="contact-input"
                             placeholder="Ahmed" autocomplete="given-name"/>
                    </div>
                    <span class="contact-field-error" id="cf-first-err"></span>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Last Name</label>
                    <div class="contact-input-wrap">
                      <span class="contact-input-icon">👤</span>
                      <input type="text" id="cf-last" class="contact-input"
                             placeholder="Kamal" autocomplete="family-name"/>
                    </div>
                    <span class="contact-field-error" id="cf-last-err"></span>
                  </div>
                </div>
 
                <div class="form-group">
                  <label class="form-label">Email Address</label>
                  <div class="contact-input-wrap">
                    <span class="contact-input-icon">✉️</span>
                    <input type="email" id="cf-email" class="contact-input"
                           placeholder="you@example.com" autocomplete="email"/>
                  </div>
                  <span class="contact-field-error" id="cf-email-err"></span>
                </div>
 
                <div class="form-group">
                  <label class="form-label">Subject</label>
                  <div class="contact-input-wrap">
                    <span class="contact-input-icon">📋</span>
                    <select id="cf-subject" class="contact-select">
                      <option value="">Select a topic…</option>
                      <option value="general">General Inquiry</option>
                      <option value="support">Technical Support</option>
                      <option value="billing">Billing & Payments</option>
                      <option value="instructor">Become an Instructor</option>
                      <option value="partnership">Partnership</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <span class="contact-field-error" id="cf-subject-err"></span>
                </div>
 
                <div class="form-group">
                  <label class="form-label">Message</label>
                  <div class="contact-input-wrap">
                    <span class="contact-input-icon contact-textarea-icon">💬</span>
                    <textarea id="cf-message" class="contact-input contact-textarea"
                              placeholder="Tell us how we can help you…"></textarea>
                  </div>
                  <span class="contact-field-error" id="cf-message-err"></span>
                </div>
 
                <button type="button" class="contact-submit" id="contact-submit-btn"
                        onclick="submitContactForm()">
                  <div class="btn-spinner"></div>
                  <span class="btn-text">📨 Send Message</span>
                </button>
 
              </form>
            </div>
          </div>
 
          <!-- Sidebar -->
          <div class="contact-sidebar">
 
            <!-- Response time -->
            <div class="contact-response-banner">
              <div class="contact-response-banner__icon">⚡</div>
              <div class="contact-response-banner__text">
                <div class="contact-response-banner__title">Average Response Time</div>
                <div class="contact-response-banner__sub">Under 24 hours · Mon–Fri</div>
              </div>
            </div>
 
            <!-- FAQ -->
            <div class="contact-widget">
              <div class="contact-widget__head">❓ Frequently Asked</div>
              <div class="contact-widget__body" style="padding:var(--space-3) var(--space-5);">
                ${faqs.map((f, i) => `
                  <div class="contact-faq-item" id="faq-${i}" onclick="toggleFaq(${i})">
                    <div class="contact-faq-item__q">
                      ${f.q}
                      <span class="contact-faq-item__chevron">▼</span>
                    </div>
                    <div class="contact-faq-item__a">${f.a}</div>
                  </div>`).join('')}
              </div>
            </div>
 
            <!-- Social -->
            <div class="contact-widget">
              <div class="contact-widget__head">🌐 Find Us Online</div>
              <div class="contact-widget__body">
                <div class="contact-socials">
                  ${[
            ['𝕏', 'Twitter / X'],
            ['in', 'LinkedIn'],
            ['📘', 'Facebook'],
            ['📸', 'Instagram'],
            ['▶', 'YouTube'],
            ['💻', 'GitHub'],
        ].map(([icon, label]) => `
                    <a class="contact-social-link" href="#" onclick="return false;">
                      <span>${icon}</span>
                      <span>${label}</span>
                    </a>`).join('')}
                </div>
              </div>
            </div>
 
            <!-- Location -->
            <div class="contact-widget">
              <div class="contact-widget__head">📍 Our Location</div>
              <div class="contact-widget__body">
                <div class="contact-map">
                  <span class="contact-map__icon">🗺️</span>
                  <span style="font-weight:600;color:var(--color-text);">Cairo, Egypt</span>
                  <span style="font-size:var(--text-xs);">Smart Village, 6th of October</span>
                </div>
              </div>
            </div>
 
          </div>
        </div>
      </div>
    </div>
  `);
}

/* ─── Submit Contact Form ────────────────────────────────── */
async function submitContactForm() {
    
    ['first', 'last', 'email', 'subject', 'message'].forEach(f => {
        const el = document.getElementById(`cf-${f}-err`);
        if (el) el.textContent = '';
        document.getElementById(`cf-${f}`)?.classList.remove('input-error');
    });

    const first = document.getElementById('cf-first')?.value.trim();
    const last = document.getElementById('cf-last')?.value.trim();
    const email = document.getElementById('cf-email')?.value.trim();
    const subject = document.getElementById('cf-subject')?.value;
    const message = document.getElementById('cf-message')?.value.trim();
    let valid = true;

    const setErr = (id, msg) => {
        const el = document.getElementById(`cf-${id}-err`);
        if (el) el.textContent = '⚠ ' + msg;
        document.getElementById(`cf-${id}`)?.classList.add('input-error');
        valid = false;
    };

    if (!first) setErr('first', 'First name is required.');
    if (!last) setErr('last', 'Last name is required.');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        setErr('email', 'Enter a valid email address.');
    if (!subject) setErr('subject', 'Please select a topic.');
    if (!message || message.length < 10) setErr('message', 'Message must be at least 10 characters.');
    if (!valid) return;

  
    const btn = document.getElementById('contact-submit-btn');
    if (btn) { btn.disabled = true; btn.classList.add('loading'); }

    
    await new Promise(r => setTimeout(r, 1400));

    
    const formBody = document.getElementById('contact-form-body');
    if (formBody) {
        formBody.innerHTML = `
      <div class="contact-success">
        <span class="contact-success__icon">🎉</span>
        <h3>Message Sent!</h3>
        <p>
          Thanks for reaching out, <strong>${escapeHtml(first)}</strong>!
          We've received your message and will get back to you at
          <strong>${escapeHtml(email)}</strong> within 24 hours.
        </p>
        <button class="btn btn-primary btn-lg" onclick="Router.navigate('home')">
          🏠 Back to Home
        </button>
      </div>`;
    }

    Toast.show('✅ Message sent! We\'ll be in touch soon.', 'success', 5000);
}

/* ─── Toggle FAQ ─────────────────────────────────────────── */
function toggleFaq(index) {
    const item = document.getElementById(`faq-${index}`);
    if (!item) return;
    item.classList.toggle('open');
}

/* ─── Expose ─────────────────────────────────────────────── */
window.renderAboutPage = renderAboutPage;
window.renderContactPage = renderContactPage;
window.submitContactForm = submitContactForm;
window.toggleFaq = toggleFaq;