import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n.jsx';
import LangSwitch from './LangSwitch.jsx';

export default function Shell() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  async function signOut() {
    await logout();
    navigate('/');
  }

  return (
    <div className="shell">
      <header className="bar">
        <div className="container bar-in">
          <Link to="/" className="wordmark">CraftCrew</Link>
          <nav className="bar-nav">
            <NavLink to="/servers" className="nav-link">{t('nav.servers')}</NavLink>
            <NavLink to="/perfil" className="nav-link nav-user">{user.username}</NavLink>
            <LangSwitch />
            <button type="button" className="btn btn--line btn--sm" onClick={signOut}>{t('nav.logout')}</button>
          </nav>
        </div>
      </header>
      <main className="container shell-main">
        <Outlet />
      </main>
      <footer className="container footer">
        <span className="muted">CraftCrew</span>
        <Link to="/como-funciona" className="nav-link">{t('nav.howItWorks')}</Link>
        <span className="muted">{t('landing.footerTagline')}</span>
      </footer>
    </div>
  );
}
