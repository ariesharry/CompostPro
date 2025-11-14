class CustomFooter extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        footer {
          background: #1f2937;
          color: white;
          padding: 2rem 1rem;
          text-align: center;
          margin-top: auto;
        }
        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .footer-links {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 1rem;
        }
        .footer-links a {
          color: #9ca3af;
          text-decoration: none;
          transition: color 0.2s;
        }
        .footer-links a:hover {
          color: white;
        }
        .copyright {
          color: #6b7280;
          font-size: 0.875rem;
        }
        .social-icons {
          display: flex;
          gap: 1rem;
          margin: 1rem 0;
        }
        .social-icons a {
          color: #9ca3af;
          transition: color 0.2s;
        }
        .social-icons a:hover {
          color: white;
        }
      </style>
      <footer>
        <div class="footer-content">
          <div class="social-icons">
            <a href="#"><i data-feather="twitter"></i></a>
            <a href="#"><i data-feather="facebook"></i></a>
            <a href="#"><i data-feather="linkedin"></i></a>
            <a href="#"><i data-feather="github"></i></a>
          </div>
          <div class="footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Us</a>
            <a href="#">Documentation</a>
          </div>
          <p class="copyright">&copy; ${new Date().getFullYear()} Sistem Monitoring Dashboard. All rights reserved.</p>
        </div>
      </footer>
    `;
  }
}
customElements.define('custom-footer', CustomFooter);