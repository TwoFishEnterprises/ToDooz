import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db, newId } from '../lib/db';
import type { Project } from '../lib/types';
import { Header } from '../ui';

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const nav = useNavigate();
  useEffect(() => { db.projects().then(setProjects); }, []);

  async function create() {
    const now = Date.now();
    const p: Project = { id: newId(), name: '', client: '', address: '', createdAt: now, updatedAt: now };
    await db.saveProject(p);
    nav(`/project/${p.id}?new=1`);
  }

  return (
    <>
      <Header eyebrow="ToDooz" title="Projects" />
      <main className="wrap">
        {projects.length === 0 && <p className="empty">No projects yet. Start one to begin a survey.</p>}
        <ul className="list">
          {projects.map((p) => (
            <li key={p.id}>
              <Link className="row" to={`/project/${p.id}`}>
                <strong>{p.name || 'Untitled project'}</strong>
                <span className="muted">{[p.client, p.address].filter(Boolean).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <footer className="dock"><button className="primary" onClick={create}>New project</button></footer>
    </>
  );
}
