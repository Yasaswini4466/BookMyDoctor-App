import { FiMenu, FiZap } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function DashboardNavbar({ title, onMenuClick, onAiClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.userName || 'User';
  const profilePath = `/${user?.role || 'patient'}/profile`;

  return (
    <header className="dashboard-navbar">
      <div className="d-flex align-items-center gap-3">
        <button
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle sidebar menu"
        >
          <FiMenu />
        </button>
        <span className="navbar-title">{title}</span>
      </div>

      <div className="d-flex align-items-center gap-3">
        {/* AI assistant button — only shown for patient layout */}
        {onAiClick && (
          <button
            onClick={onAiClick}
            aria-label="Open AI Assistant"
            title="AI Assistant"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              border: 'none',
              borderRadius: 20,
              background: 'linear-gradient(135deg, #0EA5A4, #3b82f6)',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.8rem',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(14,165,164,0.35)',
              transition: 'opacity 0.15s, transform 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'scale(1.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1)'; }}
          >
            <FiZap size={14} />
            AI Assistant
          </button>
        )}

        {/* User profile */}
        <div
          className="navbar-user"
          onClick={() => navigate(profilePath)}
          style={{ cursor: 'pointer' }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate(profilePath); }}
          title="View Profile"
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.2 }}>
              {displayName}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
              {user?.role || 'Guest'}
            </div>
          </div>
          <Avatar
            name={displayName}
            seed={user?.id != null ? String(user.id) : undefined}
            role={user?.role || 'patient'}
            gender={user?.gender}
            size={36}
            style={{ border: '2px solid rgba(14,165,164,0.3)' }}
          />
        </div>
      </div>
    </header>
  );
}
