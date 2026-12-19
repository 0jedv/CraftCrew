import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../api.js';
import { formatDate, formatTime } from '../../format.js';
import { useI18n } from '../../i18n.jsx';

export default function ActivityTab() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/servers/${id}/activity`)
      .then((data) => setEntries(data.entries))
      .catch((err) => setError(err.message));
  }, [id]);

  return (
    <div className="stack">
      <p className="muted">{t('activity.subtitle')}</p>
      {error && <p className="error">{error}</p>}
      <ul className="activity-list">
        {entries.map((entry) => (
          <li key={entry.id} className="activity-row">
            <p>
              <span className="file-name">{entry.username}</span>{' '}
              <span className="muted">{t(`activity.${entry.action}`)}</span>
              {entry.detail && <span className="muted"> ({entry.detail})</span>}
            </p>
            <span className="muted num activity-time">{formatDate(entry.created_at, lang)}, {formatTime(entry.created_at, lang)}</span>
          </li>
        ))}
        {entries.length === 0 && <li className="muted empty">{t('activity.empty')}</li>}
      </ul>
    </div>
  );
}
