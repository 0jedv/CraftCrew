import { useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api } from '../../api.js';
import { useI18n } from '../../i18n.jsx';

export default function RulesTab() {
  const { id } = useParams();
  const { admin } = useOutletContext();
  const { t } = useI18n();
  const [body, setBody] = useState('');
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/servers/${id}/rules`)
      .then((data) => {
        setBody(data.body);
        setDraft(data.body);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function save(event) {
    event.preventDefault();
    setStatus('');
    setError('');
    try {
      await api.put(`/servers/${id}/rules`, { body: draft });
      setBody(draft);
      setStatus(t('rules.saved'));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="stack">
      {error && <p className="error">{error}</p>}

      {admin ? (
        <form onSubmit={save} className="stack">
          <label className="field">
            <span>{t('rules.label')}</span>
            <textarea rows={16} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={10000} />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn">{t('rules.save')}</button>
            {status && <span className="muted">{status}</span>}
          </div>
        </form>
      ) : (
        <article className="rules">
          {body ? body.split('\n').map((line, index) => (line ? <p key={index}>{line}</p> : null)) : <p className="muted">{t('rules.empty')}</p>}
        </article>
      )}
    </div>
  );
}
