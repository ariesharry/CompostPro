class CustomNavbar extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        nav {
          background: linear-gradient(135deg, #10b981 0%, #047857 100%);
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .logo {
          color: white;
          font-weight: bold;
          font-size: 1.25rem;
          display: flex;
          align-items: center;
        }
        .logo-icon {
          margin-right: 0.5rem;
        }
        ul {
          display: flex;
          gap: 1.5rem;
          list-style: none;
          margin: 0;
          padding: 0;
        }
        a {
          color: white;
          text-decoration: none;
          font-weight: 500;
          transition: opacity 0.2s;
          display: flex;
          align-items: center;
        }
        a:hover {
          opacity: 0.9;
        }
        .nav-icon {
          margin-right: 0.3rem;
          width: 1rem;
          height: 1rem;
        }
        @media (max-width: 768px) {
          nav {
            flex-direction: column;
            padding: 1rem;
          }
          ul {
            margin-top: 1rem;
            flex-wrap: wrap;
            justify-content: center;
          }
        }
      </style>
      <nav>
        <div class="logo">
          <i data-feather="shield" class="logo-icon"></i>
          <span>Sistem Monitoring</span>
        </div>
        <ul>
          <li><a href="/"><i data-feather="home" class="nav-icon"></i> Dashboard</a></li>
          <li><a href="#"><i data-feather="activity" class="nav-icon"></i> Analytics</a></li>
          <li><a href="#"><i data-feather="settings" class="nav-icon"></i> Settings</a></li>
          <li><a href="#"><i data-feather="user" class="nav-icon"></i> Profile</a></li>
        </ul>
      </nav>
    `;
  }
}
customElements.define('custom-navbar', CustomNavbar);