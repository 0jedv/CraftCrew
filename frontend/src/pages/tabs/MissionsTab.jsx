import { useCallback, useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api } from '../../api.js';
import { useI18n } from '../../i18n.jsx';

export default function MissionsTab() {
  const { id } = useParams();
  const { admin } = useOutletContext();
  const { t } = useI18n();
  const [data, setData] = useState({ missions: [], members: 0 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get(`/servers/${id}/missions`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      await api.post(`/servers/${id}/missions`, Object.fromEntries(new FormData(form)));
      form.reset();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(missionId) {
    setError('');
    try {
      await api.post(`/missions/${missionId}/toggle`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="stack">
      {admin && (
        <form onSubmit={create} className="panel stack">
          <h2 className="section-title">{t('missions.new')}</h2>
          <div className="grid-2">
            <label className="field">
              <span>{t('missions.title')}</span>
              <input name="title" required minLength={3} maxLength={120} />
            </label>
            <label className="field">
              <span>{t('missions.advancement')}</span>
              <input name="advancement" maxLength={190} placeholder="minecraft:story/mine_diamond" />
            </label>
          </div>
          <label className="field">
            <span>{t('missions.description')}</span>
            <input name="description" maxLength={500} />
          </label>
          <button type="submit" className="btn btn--sm" disabled={busy}>{t('missions.create')}</button>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      <ul className="mission-list">
        {data.missions.map((m) => (
          <li key={m.id} className="mission">
            <div>
              <h3>{m.title}</h3>
              {m.description && <p className="muted">{m.description}</p>}
              <p className="muted meta">
                {t('missions.progress', { done: m.done_count, total: data.members })}
                {m.advancement && <span className="code">{m.advancement}</span>}
              </p>
            </div>
            <button
              type="button"
              className={m.mine ? 'btn btn--line btn--sm' : 'btn btn--sm'}
              onClick={() => toggle(m.id)}
            >
              {m.mine ? t('missions.done') : t('missions.mark')}
            </button>
          </li>
        ))}
        {data.missions.length === 0 && <li className="muted empty">{t('missions.empty')}</li>}
      </ul>
    </div>
  );
}
