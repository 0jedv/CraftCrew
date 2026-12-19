import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n.jsx';
import LangSwitch from '../components/LangSwitch.jsx';

export default function HowItWorks() {
  const { user } = useAuth();
  const { t } = useI18n();

  const steps = [
    ['how.s1Title', 'how.s1Text'],
    ['how.s2Title', 'how.s2Text'],
    ['how.s3Title', 'how.s3Text'],
    ['how.s4Title', 'how.s4Text'],
    ['how.s5Title', 'how.s5Text'],
    ['how.s6Title', 'how.s6Text'],
    ['how.s7Title', 'how.s7Text'],
  ];

  return (
    <div className="landing">
      <header className="topbar">
        <Link to="/" className="wordmark">CraftCrew</Link>
        <nav className="topbar-nav">
          <Link to="/" className="nav-link">{t('how.back')}</Link>
          <LangSwitch />
          {user ? (
            <Link to="/servers" className="btn btn--line btn--sm">{t('nav.myServers')}</Link>
          ) : (
            <Link to="/register" className="btn btn--sm">{t('nav.register')}</Link>
          )}
        </nav>
      </header>

      <section className="how container">
        <div className="page-head">
          <h1>{t('how.title')}</h1>
          <p className="lead">{t('how.lead')}</p>
        </div>
        <ol className="ledger-list">
          {steps.map(([titleKey, textKey], index) => (
            <li key={titleKey} className="ledger-row">
              <span className="num ledger-index">{String(index + 1).padStart(2, '0')}</span>
              <h2 className="how-step-title">{t(titleKey)}</h2>
              <p className="muted">{t(textKey)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="close-band container">
        <h2>{t('landing.closeTitle')}</h2>
        <p className="muted">{t('landing.closeText')}</p>
        <Link to={user ? '/servers' : '/register'} className="btn">{t('how.cta')}</Link>
      </section>

      <footer className="container footer">
        <span className="muted">CraftCrew</span>
        <Link to="/como-funciona" className="nav-link">{t('nav.howItWorks')}</Link>
        <span className="muted">{t('landing.footerTagline')}</span>
      </footer>
    </div>
  );
}
