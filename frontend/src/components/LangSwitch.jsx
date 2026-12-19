import { useI18n } from '../i18n.jsx';

function FlagES() {
  return (
    <svg className="lang-flag" viewBox="0 0 18 12" aria-hidden="true">
      <rect width="18" height="12" fill="var(--flag-es-red)" />
      <rect y="3" width="18" height="6" fill="var(--flag-es-yellow)" />
    </svg>
  );
}

function FlagEN() {
  return (
    <svg className="lang-flag" viewBox="0 0 18 12" aria-hidden="true">
      <rect width="18" height="12" fill="var(--flag-en-blue)" />
      <path d="M0 0L18 12M18 0L0 12" stroke="var(--flag-en-white)" strokeWidth="2.4" />
      <path d="M0 0L18 12M18 0L0 12" stroke="var(--flag-en-red)" strokeWidth="1" />
      <path d="M9 0V12M0 6H18" stroke="var(--flag-en-white)" strokeWidth="3.2" />
      <path d="M9 0V12M0 6H18" stroke="var(--flag-en-red)" strokeWidth="1.8" />
    </svg>
  );
}

export default function LangSwitch() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="lang-switch" role="group" aria-label={t('common.language')}>
      <button
        type="button"
        className={lang === 'es' ? 'lang-btn lang-btn--on' : 'lang-btn'}
        onClick={() => setLang('es')}
        aria-pressed={lang === 'es'}
      >
        <FlagES />
        <span>ESP</span>
      </button>
      <button
        type="button"
        className={lang === 'en' ? 'lang-btn lang-btn--on' : 'lang-btn'}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        <FlagEN />
        <span>EN</span>
      </button>
    </div>
  );
}
