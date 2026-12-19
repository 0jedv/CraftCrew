import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Shell from './components/Shell.jsx';
import Landing from './pages/Landing.jsx';
import HowItWorks from './pages/HowItWorks.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import ServerPage from './pages/ServerPage.jsx';
import ModsTab from './pages/tabs/ModsTab.jsx';
import MediaTab from './pages/tabs/MediaTab.jsx';
import ChatTab from './pages/tabs/ChatTab.jsx';
import EventsTab from './pages/tabs/EventsTab.jsx';
import MissionsTab from './pages/tabs/MissionsTab.jsx';
import RulesTab from './pages/tabs/RulesTab.jsx';
import ActivityTab from './pages/tabs/ActivityTab.jsx';

function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/como-funciona" element={<HowItWorks />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<RequireAuth><Shell /></RequireAuth>}>
        <Route path="/servers" element={<Dashboard />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="/servers/:id" element={<ServerPage />}>
          <Route index element={<Navigate to="mods" replace />} />
          <Route path="mods" element={<ModsTab />} />
          <Route path="media" element={<MediaTab />} />
          <Route path="chat" element={<ChatTab />} />
          <Route path="eventos" element={<EventsTab />} />
          <Route path="misiones" element={<MissionsTab />} />
          <Route path="normas" element={<RulesTab />} />
          <Route path="actividad" element={<ActivityTab />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
