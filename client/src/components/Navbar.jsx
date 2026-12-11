import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Plus,
  LogOut,
  Briefcase,
  Sparkles,
  Bookmark,
  FileText,
  LayoutDashboard,
  Users,
  ShieldCheck,
  BookOpen,
  User as UserIcon,
  Home
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ZoomInLogo from './ZoomInLogo';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/jobs', label: 'Jobs', icon: Briefcase }
  ];

  if (isAuthenticated && user?.role === 'jobSeeker') {
    navItems.push(
      { to: '/jobs/recommended', label: 'AI Matches', icon: Sparkles },
      { to: '/jobs/saved', label: 'Saved', icon: Bookmark },
      { to: '/applications/my', label: 'Applications', icon: FileText }
    );
  }

  if (isAuthenticated && user?.role === 'recruiter') {
    navItems.push(
      { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard }
    );
  }

  if (isAuthenticated && user?.role === 'admin') {
    navItems.push(
      { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/recruiters', label: 'Approvals', icon: ShieldCheck },
      { to: '/admin/jobs', label: 'All Jobs', icon: Briefcase }
    );
  }

  navItems.push({ to: '/project-info', label: 'Docs', icon: BookOpen });

  return (
    <>
      <header className="zi-header">
        <div className="zi-header-inner">
          <Link to="/" className="zi-nav-brand" aria-label="ZoomIn by Ziad Islam, home">
            <ZoomInLogo size="md" />
            <span className="zi-nav-byline">by Ziad Islam</span>
          </Link>

          <nav className="zi-nav-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="zi-nav-link"
                aria-current={isActive(item.to) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="zi-nav-actions">
            {isAuthenticated && user?.role === 'recruiter' && (
              <Link to="/recruiter/jobs/create" className="zi-btn zi-btn-sm zi-btn-primary">
                <Plus size={15} strokeWidth={2} aria-hidden="true" />
                Post role
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link to="/profile" className="zi-nav-user" aria-label="Your profile">
                  <span className="zi-nav-avatar" aria-hidden="true">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </span>
                  <span className="zi-nav-username">{user?.name?.split(' ')[0] || 'Account'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="zi-btn zi-btn-sm zi-btn-ghost"
                  aria-label="Sign out"
                >
                  <LogOut size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="zi-btn zi-btn-sm zi-btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="zi-btn zi-btn-sm zi-btn-primary">
                  Get started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="zi-nav-mobile-btn"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            aria-controls="zi-mobile-drawer"
          >
            {drawerOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-over Drawer */}
      <div
        className="zi-drawer-backdrop"
        data-open={drawerOpen ? 'true' : 'false'}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      />

      <aside
        id="zi-mobile-drawer"
        className="zi-drawer-panel"
        data-open={drawerOpen ? 'true' : 'false'}
        aria-label="Mobile navigation"
        aria-hidden={!drawerOpen}
      >
        <div className="zi-drawer-head">
          <ZoomInLogo size="sm" />
          <button
            type="button"
            className="zi-nav-mobile-btn"
            style={{ display: 'inline-flex' }}
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="zi-drawer-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="zi-drawer-link"
                aria-current={isActive(item.to) ? 'page' : undefined}
                tabIndex={drawerOpen ? 0 : -1}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAuthenticated && user?.role === 'recruiter' && (
            <Link
              to="/recruiter/jobs/create"
              className="zi-drawer-link"
              aria-current={isActive('/recruiter/jobs/create') ? 'page' : undefined}
              tabIndex={drawerOpen ? 0 : -1}
              onClick={() => setDrawerOpen(false)}
            >
              <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>Post role</span>
            </Link>
          )}

          {isAuthenticated && (
            <Link
              to="/profile"
              className="zi-drawer-link"
              aria-current={isActive('/profile') ? 'page' : undefined}
              tabIndex={drawerOpen ? 0 : -1}
              onClick={() => setDrawerOpen(false)}
            >
              <UserIcon size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>Profile</span>
            </Link>
          )}
        </nav>

        <div className="zi-drawer-foot">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="zi-btn zi-btn-secondary zi-btn-full"
              tabIndex={drawerOpen ? 0 : -1}
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
              Sign out
            </button>
          ) : (
            <>
              <Link
                to="/register"
                className="zi-btn zi-btn-primary zi-btn-full"
                tabIndex={drawerOpen ? 0 : -1}
                onClick={() => setDrawerOpen(false)}
              >
                Get started
              </Link>
              <Link
                to="/login"
                className="zi-btn zi-btn-secondary zi-btn-full"
                tabIndex={drawerOpen ? 0 : -1}
                onClick={() => setDrawerOpen(false)}
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

export default Navbar;
