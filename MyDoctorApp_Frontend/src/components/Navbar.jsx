import { Link, useLocation } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const NAV_LINKS = [
  { label: 'Home',         href: '#home' },
  { label: 'Features',     href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Testimonials', href: '#testimonials' },
];

function scrollTo(id) {
  if (id === '#home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getDashboardPath = () => {
    if (!user) return '/';
    const role = user.role?.toLowerCase();
    if (role === 'doctor') return '/doctor/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/patient/dashboard';
  };

  const isLanding = location.pathname === '/';

  return (
    <nav
      className="navbar navbar-expand-lg"
      style={{
        background: isLanding ? 'transparent' : 'var(--color-bg-white)',
        borderBottom: isLanding ? 'none' : '1px solid var(--color-border)',
        position: isLanding ? 'fixed' : 'sticky',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1030,
        backdropFilter: isLanding ? 'blur(0px)' : 'none',
      }}
    >
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/" style={{ fontWeight: 800 }}>
          <span style={{ color: 'var(--color-primary)', fontSize: '1.5rem' }}>🩺</span>
          <span style={{ color: isLanding ? '#0f172a' : 'var(--color-secondary)' }}>
            Book<span style={{ color: 'var(--color-primary)' }}>My</span>Doctor
          </span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>

        <div className={`collapse navbar-collapse ${mobileOpen ? 'show' : ''}`}>
          <ul className="navbar-nav ms-auto align-items-center" style={{ gap: '0.25rem' }}>
            {!isAuthenticated ? (
              <>
                {isLanding && NAV_LINKS.map(link => (
                  <li className="nav-item" key={link.label}>
                    <button
                      className="nav-link btn btn-link border-0"
                      style={{ fontWeight: 500, color: '#374151', background: 'none', textDecoration: 'none', padding: '0.4rem 0.85rem', whiteSpace: 'nowrap' }}
                      onClick={() => { scrollTo(link.href); setMobileOpen(false); }}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
                <li className="nav-item" style={{ marginLeft: '0.75rem' }}>
                  <Link className="btn btn-outline-bmd btn-sm" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary-bmd btn-sm" to="/register">Register</Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to={getDashboardPath()} style={{ fontWeight: 500 }}>
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-bmd btn-sm" onClick={logout}>
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
