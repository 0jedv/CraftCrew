import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useI18n } from '../i18n.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { t } = useI18n();
  const [error, setError] = useState('');
  const [profileStatus, setProfileStatus] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function saveProfile(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setProfileStatus('');
    try {
      const data = await api.put('/auth/profile', Object.fromEntries(new FormData(event.currentTarget)));
      setUser(data.user);
      setProfileStatus(t('profile.saved'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setPasswordStatus('');
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (values.new_password !== values.repeat_password) {
      setError(t('profile.mismatch'));
      setBusy(false);
      return;
    }
    try {
      await api.put('/auth/password', {
        current_password: values.current_password,
        new_password: values.new_password,
      });
      form.reset();
      setPasswordStatus(t('profile.passwordSaved'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profile">
      <div className="page-head">
        <h1>{t('profile.title')}</h1>
        <p className="muted">{t('profile.subtitle')}</p>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="split">
        <form key={user.username} onSubmit={saveProfile} className="panel stack">
          <h2 className="section-title">{t('profile.account')}</h2>
          <label className="field">
            <span>{t('auth.username')}</span>
            <input name="username" defaultValue={user.username} required minLength={3} maxLength={24} />
          </label>
          <label className="field">
            <span>{t('auth.email')}</span>
            <input name="email" type="email" defaultValue={user.email} required />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn btn--sm" disabled={busy}>{t('profile.save')}</button>
            {profileStatus && <span className="muted">{profileStatus}</span>}
          </div>
        </form>

        <form onSubmit={savePassword} className="panel stack">
          <h2 className="section-title">{t('profile.passwordTitle')}</h2>
          <label className="field">
            <span>{t('profile.currentPassword')}</span>
            <input name="current_password" type="password" autoComplete="current-password" required />
          </label>
          <label className="field">
            <span>{t('profile.newPassword')}</span>
            <input name="new_password" type="password" autoComplete="new-password" required minLength={8} />
          </label>
          <label className="field">
            <span>{t('profile.repeatPassword')}</span>
            <input name="repeat_password" type="password" autoComplete="new-password" required minLength={8} />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn btn--line btn--sm" disabled={busy}>{t('profile.changePassword')}</button>
            {passwordStatus && <span className="muted">{passwordStatus}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}
