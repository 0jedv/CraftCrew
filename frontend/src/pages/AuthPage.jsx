import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { setUser } = useAuth();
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
      <Link to="/" className="wordmark">CraftCrew</Link>
      <div className="panel auth-panel">
        <h1>{isRegister ? 'Crea tu cuenta' : 'Entra en tu cuenta'}</h1>
        <form onSubmit={submit} className="stack">
          {isRegister && (
            <label className="field">
              <span>Usuario</span>
              <input name="username" autoComplete="username" required minLength={3} maxLength={24} />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className="field">
            <span>Contraseña</span>
            <input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={8} />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Un momento' : isRegister ? 'Crear cuenta' : 'Entrar'}
          </button>
        </form>
        <p className="muted switch">
          {isRegister ? '¿Ya tienes cuenta?' : '¿Todavía no tienes cuenta?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Entra aquí' : 'Regístrate'}</Link>
        </p>
      </div>
    </div>
  );
}
