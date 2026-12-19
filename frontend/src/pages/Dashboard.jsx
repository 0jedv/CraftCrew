import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const [servers, setServers] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/servers').then((data) => setServers(data.servers)).catch((err) => setError(err.message));
  }, []);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      const data = await api.post('/servers', Object.fromEntries(new FormData(form)));
      form.reset();
      navigate(`/servers/${data.id}/mods`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function join(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      const data = await api.post('/servers/join', { code: new FormData(form).get('code') });
      form.reset();
      navigate(`/servers/${data.id}/mods`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dashboard">
      <div className="page-head">
        <h1>Servidores</h1>
        <p className="muted">Los servidores de los que formas parte.</p>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="split">
        <section>
          <h2 className="section-title">Tus servidores</h2>
          <ul className="rows">
            {servers.map((s) => (
              <li key={s.id} className="row">
                <div>
                  <Link to={`/servers/${s.id}/mods`} className="row-title">{s.name}</Link>
                  <p className="muted">{s.description || 'Sin descripción'}</p>
                </div>
                <div className="row-side">
                  <span className={s.role === 'admin' ? 'tag tag--accent' : 'tag'}>{s.role === 'admin' ? 'admin' : 'miembro'}</span>
                  <span className="code">{s.invite_code}</span>
                </div>
              </li>
            ))}
            {servers.length === 0 && <li className="muted empty">Aún no hay servidores. Crea uno o únete con un código.</li>}
          </ul>
        </section>

        <aside className="stack">
          <form onSubmit={create} className="panel stack">
            <h2 className="section-title">Crear servidor</h2>
            <label className="field">
              <span>Nombre</span>
              <input name="name" required minLength={3} maxLength={40} />
            </label>
            <label className="field">
              <span>Descripción</span>
              <textarea name="description" rows={3} maxLength={300} />
            </label>
            <button type="submit" className="btn" disabled={busy}>Crear</button>
          </form>

          <form onSubmit={join} className="panel stack">
            <h2 className="section-title">Unirse con código</h2>
            <label className="field">
              <span>Código de invitación</span>
              <input name="code" required maxLength={16} />
            </label>
            <button type="submit" className="btn btn--line" disabled={busy}>Unirme</button>
          </form>
        </aside>
      </div>
    </div>
  );
}
