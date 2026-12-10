import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { db, newId } from '../lib/db';
import type { Building, Project } from '../lib/types';
import { Field, Header } from '../ui';

export default function ProjectScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState<Project>();
  const [buildings, setBuildings] = useState<Building[]>([]);

  useEffect(() => {
    db.project(id).then(setP);
    db.buildings(id).then(setBuildings);
  }, [id]);

  function update(patch: Partial<Project>) {
    if (!p) return;
    const next = { ...p, ...patch };
    setP(next);
    db.saveProject(next); // autosave every change
  }

  async function addBuilding() {
    const now = Date.now();
    const b: Building = { id: newId(), projectId: id, name: '', type: '', createdAt: now, updatedAt: now };
    await db.saveBuilding(b);
    nav(`/building/${b.id}`);
  }

  if (!p) return null;
  return (
    <>
      <Header eyebrow="Project" title={p.name || 'New project'} back="/" />
      <main className="wrap">
        <section className="step">
          <Field label="Project name"><input value={p.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. MICA" /></Field>
          <Field label="Client"><input value={p.client} onChange={(e) => update({ client: e.target.value })} /></Field>
          <Field label="Address"><input value={p.address} onChange={(e) => update({ address: e.target.value })} /></Field>
        </section>
        <h2>Buildings</h2>
        {buildings.length === 0 && <p className="empty">Add the first building you'll walk.</p>}
        <ul className="list">
          {buildings.map((b) => (
            <li key={b.id}>
              <Link className="row" to={`/building/${b.id}`}><strong>{b.name || 'Untitled building'}</strong></Link>
            </li>
          ))}
        </ul>
      </main>
      <footer className="dock"><button className="primary" onClick={addBuilding}>Add building</button></footer>
    </>
  );
}
