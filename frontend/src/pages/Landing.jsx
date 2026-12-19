import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import PointCloud, { POINT_COUNT } from '../components/PointCloud.jsx';

const features = [
  ['Mods', 'Un explorador de archivos por servidor. El admin sube los mods y cada miembro los descarga con su nota de instalación.'],
  ['Media', 'Los clips de las mejores partidas, subidos por cualquiera del grupo y vistos dentro de la web.'],
  ['Chat', 'Mensajes del servidor con quién está activo. La conexión con Discord llega en la siguiente fase.'],
  ['Misiones', 'Retos ligados a los logros de Minecraft, con el progreso de cada jugador a la vista.'],
  ['Normas', 'Un texto que todos leen y que solo el creador del servidor puede editar.'],
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="landing">
      <header className="topbar">
        <Link to="/" className="wordmark">CraftCrew</Link>
        <nav className="topbar-nav">
          {user ? (
            <Link to="/servers" className="btn btn--line btn--sm">Tus servidores</Link>
          ) : (
            <>
              <Link to="/login" className="nav-link">Entrar</Link>
              <Link to="/register" className="btn btn--sm">Crear cuenta</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero container">
        <div className="hero-copy">
          <h1>Tu servidor, todo lo que pasa dentro.</h1>
          <p className="lead">
            Mods, clips, chat, misiones y normas de tu grupo, juntos.
          </p>
          <div className="hero-actions">
            <Link to={user ? '/servers' : '/register'} className="btn">Crear servidor</Link>
            <Link to="/login" className="btn btn--line">Ya tengo cuenta</Link>
          </div>
        </div>
        <div className="hero-scene frame ticks">
          <PointCloud />
          <div className="scene-meta">
            <span>Puntos medidos</span>
            <span className="num">{POINT_COUNT.toLocaleString('es-ES')}</span>
          </div>
        </div>
      </section>

      <section className="ledger container">
        <div className="section-head">
          <h2>Lo que hay dentro de cada servidor</h2>
          <p className="muted">Cinco pestañas para organizar el grupo, sin salir de la web.</p>
        </div>
        <ol className="ledger-list">
          {features.map(([title, text], index) => (
            <li key={title} className="ledger-row">
              <span className="num ledger-index">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="close-band container">
        <h2>¿Empezamos?</h2>
        <p className="muted">Crea la cuenta, monta el servidor y comparte el código con tus amigos.</p>
        <Link to={user ? '/servers' : '/register'} className="btn">Crear servidor</Link>
      </section>

      <footer className="container footer">
        <span className="muted">CraftCrew</span>
        <span className="muted">Hecho para jugar con amigos</span>
      </footer>
    </div>
  );
}
