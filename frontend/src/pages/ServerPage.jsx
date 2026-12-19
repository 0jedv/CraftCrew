import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useI18n } from '../i18n.jsx';

const tabs = [
  ['mods', 'tab.mods'],
  ['media', 'tab.media'],
  ['chat', 'tab.chat'],
  ['eventos', 'tab.events'],
  ['misiones', 'tab.missions'],
  ['normas', 'tab.rules'],
  ['actividad', 'tab.activity'],
];

export default function ServerPage() {
  const { id } = useParams();
  const { t } = useI18n();
  const [server, setServer] = useState(null);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get(`/servers/${id}`)
      .then((data) => {
        setServer(data.server);
        setMembers(data.members);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <p className="error">{error}</p>;
  if (!server) return null;

  return (
    <div className="server">
      <header className="server-head">
        <div>
          <h1>{server.name}</h1>
          <p className="muted">{server.description || t('common.noDescription')}</p>
        </div>
        <div className="invite">
          <span className="muted">{t('server.inviteCode')}</span>
          <code>{server.invite_code}</code>
        </div>
      </header>

      <nav className="tabs">
        {tabs.map(([path, key]) => (
          <NavLink key={path} to={path} className="tab">{t(key)}</NavLink>
        ))}
      </nav>

      <div className="tab-body">
        <Outlet context={{ server, members, admin: server.role === 'admin', reload: load }} />
      </div>
    </div>
  );
}
