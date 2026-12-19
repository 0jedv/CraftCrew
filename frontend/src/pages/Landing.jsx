import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n.jsx';
import LangSwitch from '../components/LangSwitch.jsx';
import PointCloud, { POINT_COUNT } from '../components/PointCloud.jsx';

export default function Landing() {
  const { user } = useAuth();
  const { t } = useI18n();

  const features = [
    ['Mods', t('landing.featureMods')],
    ['Media', t('landing.featureMedia')],
    ['Chat', t('landing.featureChat')],
    [t('tab.events'), t('landing.featureEvents')],
    [t('tab.missions'), t('landing.featureMissions')],
    [t('tab.rules'), t('landing.featureRules')],
    [t('tab.activity'), t('landing.featureActivity')],
  ];

  return (
    <div className="landing">
      <header className="topbar">
        <Link to="/" className="wordmark">CraftCrew</Link>
        <nav className="topbar-nav">
          <Link to="/como-funciona" className="nav-link">{t('nav.howItWorks')}</Link>
          <LangSwitch />
          {user ? (
            <>
              <Link to="/perfil" className="nav-link">{t('nav.profile')}</Link>
              <Link to="/servers" className="btn btn--line btn--sm">{t('nav.myServers')}</Link>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">{t('nav.login')}</Link>
              <Link to="/register" className="btn btn--sm">{t('nav.register')}</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero container">
        <div className="hero-copy">
          <h1>{t('landing.heroTitle')}</h1>
          <p className="lead">{t('landing.heroLead')}</p>
          <div className="hero-actions">
            <Link to={user ? '/servers' : '/register'} className="btn">{t('landing.createServer')}</Link>
            {user ? (
              <Link to="/perfil" className="btn btn--line">{t('nav.profile')}</Link>
            ) : (
              <Link to="/login" className="btn btn--line">{t('landing.haveAccount')}</Link>
            )}
          </div>
        </div>
        <div className="hero-scene frame ticks">
          <PointCloud />
          <div className="scene-meta">
            <span>{t('landing.pointsLabel')}</span>
            <span className="num">{POINT_COUNT.toLocaleString('es-ES')}</span>
          </div>
        </div>
      </section>

      <section className="ledger container">
        <div className="section-head">
          <h2>{t('landing.featuresHeading')}</h2>
          <p className="muted">{t('landing.featuresSub')}</p>
        </div>
        <ol className="ledger-list">
          {features.map(([title, text], index) => (
            <li key={title} className="ledger-row">
              <span className="num ledger-index">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="close-band container">
        <h2>{t('landing.closeTitle')}</h2>
        <p className="muted">{t('landing.closeText')}</p>
        <Link to={user ? '/servers' : '/register'} className="btn">{t('landing.createServer')}</Link>
      </section>

      <footer className="container footer">
        <span className="muted">CraftCrew</span>
        <Link to="/como-funciona" className="nav-link">{t('nav.howItWorks')}</Link>
        <span className="muted">{t('landing.footerTagline')}</span>
      </footer>
    </div>
  );
}
