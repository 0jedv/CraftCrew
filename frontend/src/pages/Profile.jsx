import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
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
      setProfileStatus('Datos guardados.');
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
      setError('Las contraseñas nuevas no coinciden');
      setBusy(false);
      return;
    }
    try {
      await api.put('/auth/password', {
        current_password: values.current_password,
        new_password: values.new_password,
      });
      form.reset();
      setPasswordStatus('Contraseña actualizada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profile">
      <div className="page-head">
        <h1>Perfil</h1>
        <p className="muted">Tus datos de cuenta y contraseña.</p>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="split">
        <form key={user.username} onSubmit={saveProfile} className="panel stack">
          <h2 className="section-title">Datos de la cuenta</h2>
          <label className="field">
            <span>Usuario</span>
            <input name="username" defaultValue={user.username} required minLength={3} maxLength={24} />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" defaultValue={user.email} required />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn btn--sm" disabled={busy}>Guardar datos</button>
            {profileStatus && <span className="muted">{profileStatus}</span>}
          </div>
        </form>

        <form onSubmit={savePassword} className="panel stack">
          <h2 className="section-title">Cambiar contraseña</h2>
          <label className="field">
            <span>Contraseña actual</span>
            <input name="current_password" type="password" autoComplete="current-password" required />
          </label>
          <label className="field">
            <span>Contraseña nueva</span>
            <input name="new_password" type="password" autoComplete="new-password" required minLength={8} />
          </label>
          <label className="field">
            <span>Repite la contraseña nueva</span>
            <input name="repeat_password" type="password" autoComplete="new-password" required minLength={8} />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn btn--line btn--sm" disabled={busy}>Cambiar contraseña</button>
            {passwordStatus && <span className="muted">{passwordStatus}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}
