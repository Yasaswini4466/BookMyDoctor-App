import { NavLink, useNavigate } from 'react-router-dom';
import { FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ items, open, onClose }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${open ? 'show' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`dashboard-sidebar ${open ? 'open' : ''}`} role="navigation" aria-label="Dashboard navigation">
        <div className="sidebar-brand">
          <h5>
            🩺 Book<span>My</span>Doctor
          </h5>
          {user && (
            <small style={{ color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize' }}>
              {user.role} Panel
            </small>
          )}
        </div>

        <ul className="sidebar-nav">
          {items.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => isActive ? 'active' : ''}
                onClick={onClose}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
          <li style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.5rem' }}>
            <button onClick={handleLogout}>
              <span className="nav-icon"><FiLogOut /></span>
              Logout
            </button>
          </li>
        </ul>
      </aside>
    </>
  );
}
