import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useI18n();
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
        <h1>{t('dash.title')}</h1>
        <p className="muted">{t('dash.subtitle')}</p>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="split">
        <section>
          <h2 className="section-title">{t('dash.myServers')}</h2>
          <ul className="rows">
            {servers.map((s) => (
              <li key={s.id} className="row">
                <div>
                  <Link to={`/servers/${s.id}/mods`} className="row-title">{s.name}</Link>
                  <p className="muted">{s.description || t('common.noDescription')}</p>
                </div>
                <div className="row-side">
                  <span className={s.role === 'admin' ? 'tag tag--accent' : 'tag'}>
                    {s.role === 'admin' ? t('common.admin') : t('common.member')}
                  </span>
                  <span className="code">{s.invite_code}</span>
                </div>
              </li>
            ))}
            {servers.length === 0 && <li className="muted empty">{t('dash.empty')}</li>}
          </ul>
        </section>

        <aside className="stack">
          <form onSubmit={create} className="panel stack">
            <h2 className="section-title">{t('dash.createTitle')}</h2>
            <label className="field">
              <span>{t('dash.name')}</span>
              <input name="name" required minLength={3} maxLength={40} />
            </label>
            <label className="field">
              <span>{t('dash.description')}</span>
              <textarea name="description" rows={3} maxLength={300} />
            </label>
            <button type="submit" className="btn" disabled={busy}>{t('dash.create')}</button>
          </form>

          <form onSubmit={join} className="panel stack">
            <h2 className="section-title">{t('dash.joinTitle')}</h2>
            <label className="field">
              <span>{t('dash.inviteCode')}</span>
              <input name="code" required maxLength={16} />
            </label>
            <button type="submit" className="btn btn--line" disabled={busy}>{t('dash.join')}</button>
          </form>
        </aside>
      </div>
    </div>
  );
}
