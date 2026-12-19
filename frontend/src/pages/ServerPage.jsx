import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useParams } from 'react-router-dom';
import { api } from '../api.js';

const tabs = [
  ['mods', 'Mods'],
  ['media', 'Media'],
  ['chat', 'Chat'],
  ['misiones', 'Misiones'],
  ['normas', 'Normas'],
];

export default function ServerPage() {
  const { id } = useParams();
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

  const admin = server.role === 'admin';

  return (
    <div className="server">
      <header className="server-head">
        <div>
          <h1>{server.name}</h1>
          <p className="muted">{server.description || 'Sin descripción'}</p>
        </div>
        <div className="invite">
          <span className="muted">Código de invitación</span>
          <code>{server.invite_code}</code>
        </div>
      </header>

      <nav className="tabs">
        {tabs.map(([path, label]) => (
          <NavLink key={path} to={path} className="tab">{label}</NavLink>
        ))}
      </nav>

      <div className="tab-body">
        <Outlet context={{ server, members, admin, reload: load }} />
      </div>
    </div>
  );
}
