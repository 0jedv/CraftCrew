import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Shell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function signOut() {
    await logout();
    navigate('/');
  }

  return (
    <>
      <header className="bar">
        <div className="container bar-in">
          <Link to="/" className="wordmark">CraftCrew</Link>
          <nav className="bar-nav">
            <NavLink to="/servers" className="nav-link">Servidores</NavLink>
            <NavLink to="/perfil" className="nav-link nav-user">{user.username}</NavLink>
            <button type="button" className="btn btn--line btn--sm" onClick={signOut}>Salir</button>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
