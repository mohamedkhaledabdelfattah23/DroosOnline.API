/* ============================================================
   DroosOnline – Footer Component (footer.js)
   ============================================================ */

function renderFooter() {
    const root = document.getElementById('footer-root');
    if (!root) return;

    root.innerHTML = `
    <footer class="footer" role="contentinfo">
      <div class="container">
 
        <!-- Stats Row -->
        <div class="footer__stats">
          <div class="footer__stat">
            <span class="footer__stat-value">50K+</span>
            <span class="footer__stat-label">Students</span>
          </div>
          <div class="footer__stat">
            <span class="footer__stat-value">1,200+</span>
            <span class="footer__stat-label">Courses</span>
          </div>
          <div class="footer__stat">
            <span class="footer__stat-value">300+</span>
            <span class="footer__stat-label">Instructors</span>
          </div>
          <div class="footer__stat">
            <span class="footer__stat-value">98%</span>
            <span class="footer__stat-label">Satisfaction</span>
          </div>
        </div>
 
        <!-- Main Grid -->
        <div class="footer__grid">
 
          <!-- Brand -->
          <div class="footer__brand">
            <div class="footer__logo" onclick="Router.navigate('home')">
              <div class="footer__logo-icon">🎓</div>
              <span class="footer__logo-text">DroosOnline</span>
            </div>
            <p class="footer__tagline">
              Learn from world-class instructors. Build real skills. 
              Advance your career at your own pace, from anywhere.
            </p>
            <div class="footer__social">
              <a class="footer__social-link" href="#" aria-label="Twitter">𝕏</a>
              <a class="footer__social-link" href="#" aria-label="LinkedIn">in</a>
              <a class="footer__social-link" href="#" aria-label="YouTube">▶</a>
              <a class="footer__social-link" href="#" aria-label="Instagram">📷</a>
            </div>
          </div>
 
          <!-- Company -->
          <div class="footer__col">
            <h4 class="footer__col-title">Company</h4>
            <div class="footer__links">
              <a class="footer__link" onclick="Router.navigate('about')">About Us</a>
              <a class="footer__link" href="#">Careers</a>
              <a class="footer__link" href="#">Press</a>
              <a class="footer__link" onclick="Router.navigate('contact')">Contact</a>
              <a class="footer__link" href="#">Blog</a>
            </div>
          </div>
 
          <!-- Courses -->
          <div class="footer__col">
            <h4 class="footer__col-title">Explore</h4>
            <div class="footer__links">
              <a class="footer__link" onclick="Router.navigate('courses')">All Courses</a>
              <a class="footer__link" onclick="Router.navigate('courses', {cat:'web'})">Web Development</a>
              <a class="footer__link" onclick="Router.navigate('courses', {cat:'design'})">UI / UX Design</a>
              <a class="footer__link" onclick="Router.navigate('courses', {cat:'data'})">Data Science</a>
              <a class="footer__link" onclick="Router.navigate('courses', {cat:'business'})">Business</a>
            </div>
          </div>
 
          <!-- Newsletter -->
          <div class="footer__col">
            <h4 class="footer__col-title">Stay Updated</h4>
            <div class="footer__newsletter">
              <p>Get the latest courses and learning tips delivered to your inbox.</p>
              <div class="footer__newsletter-form">
                <input
                  type="email"
                  class="footer__newsletter-input"
                  placeholder="your@email.com"
                  id="footer-newsletter-email"
                  aria-label="Email for newsletter"
                />
                <button class="btn btn-primary btn-sm" onclick="handleNewsletterSubmit()">→</button>
              </div>
            </div>
          </div>
        </div>
 
        <!-- Bottom Bar -->
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} DroosOnline. All rights reserved.</span>
          <div class="footer__bottom-links">
            <a class="footer__bottom-link" href="#">Privacy Policy</a>
            <a class="footer__bottom-link" href="#">Terms of Service</a>
            <a class="footer__bottom-link" href="#">Cookie Policy</a>
          </div>
        </div>
 
      </div>
    </footer>
  `;
}

function handleNewsletterSubmit() {
    const input = document.getElementById('footer-newsletter-email');
    const email = input?.value?.trim();
    if (!email || !email.includes('@')) {
        Toast.show('Please enter a valid email address.', 'error');
        return;
    }
    input.value = '';
    Toast.show('Thanks for subscribing! 🎉', 'success');
}

window.renderFooter = renderFooter;
window.handleNewsletterSubmit = handleNewsletterSubmit;