import { HashRouter, Route, Routes } from 'react-router-dom';
import Projects from './screens/Projects';
import ProjectScreen from './screens/ProjectScreen';
import BuildingScreen from './screens/BuildingScreen';
import FindingScreen from './screens/FindingScreen';

// Phase 1 — Field core: Collect + Verify, offline + autosave, in-app photos.
// Logins/roles (Supabase) and sync (R2) are the next Phase 1 tasks.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Projects />} />
        <Route path="/project/:id" element={<ProjectScreen />} />
        <Route path="/building/:id" element={<BuildingScreen />} />
        <Route path="/finding/:id" element={<FindingScreen />} />
      </Routes>
    </HashRouter>
  );
}
