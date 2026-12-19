import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n.jsx';
import LangSwitch from '../components/LangSwitch.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { setUser } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form);
    try {
      const data = await api.post(isRegister ? '/auth/register' : '/auth/login', payload);
      setUser(data.user);
      navigate('/servers');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth container">
      <div className="auth-top">
        <Link to="/" className="wordmark">CraftCrew</Link>
        <LangSwitch />
      </div>
      <div className="panel auth-panel">
        <h1>{isRegister ? t('auth.registerTitle') : t('auth.loginTitle')}</h1>
        <form onSubmit={submit} className="stack">
          {isRegister && (
            <label className="field">
              <span>{t('auth.username')}</span>
              <input name="username" autoComplete="username" required minLength={3} maxLength={24} />
            </label>
          )}
          <label className="field">
            <span>{t('auth.email')}</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className="field">
            <span>{t('auth.password')}</span>
            <input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={8} />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn" disabled={busy}>
            {busy ? t('auth.busy') : isRegister ? t('auth.submitRegister') : t('auth.submitLogin')}
          </button>
        </form>
        <p className="muted switch">
          {isRegister ? t('auth.haveAccount') : t('auth.noAccount')}{' '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? t('auth.goLogin') : t('auth.goRegister')}</Link>
        </p>
      </div>
      <footer className="auth-foot">
        <span className="muted">CraftCrew</span>
        <Link to="/como-funciona" className="nav-link">{t('nav.howItWorks')}</Link>
      </footer>
    </div>
  );
}
