import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { db, newId } from '../lib/db';
import { isReportReady, type Area, type Building, type Finding, type Media } from '../lib/types';
import { Field, Header } from '../ui';

export default function BuildingScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [b, setB] = useState<Building>();
  const [areas, setAreas] = useState<Area[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [media, setMedia] = useState<Media[]>([]);
  const [newArea, setNewArea] = useState('');

  useEffect(() => {
    db.building(id).then(setB);
    db.areas(id).then(setAreas);
    db.findingsForBuilding(id).then(setFindings);
    db.mediaForBuilding(id).then(setMedia);
  }, [id]);

  function update(patch: Partial<Building>) {
    if (!b) return;
    const next = { ...b, ...patch };
    setB(next);
    db.saveBuilding(next);
  }

  async function addArea() {
    const name = newArea.trim();
    if (!name) return;
    const a: Area = { id: newId(), buildingId: id, name, createdAt: Date.now() };
    await db.saveArea(a);
    setAreas([...areas, a]);
    setNewArea('');
  }

  async function addFinding(areaId: string) {
    const now = Date.now();
    const f: Finding = {
      id: newId(), areaId, buildingId: id, category: 'Windows', issue: '', count: 1,
      description: '', severity: 'Medium', createdAt: now, updatedAt: now,
    };
    await db.saveFinding(f);
    nav(`/finding/${f.id}`);
  }

  if (!b) return null;
  const ready = findings.filter((f) => isReportReady(f, media)).length;

  return (
    <>
      <Header eyebrow="Building" title={b.name || 'New building'} back={`/project/${b.projectId}`} />
      <main className="wrap">
        <section className="step">
          <Field label="Building name"><input value={b.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Gateway" /></Field>
          <Field label="Building type"><input value={b.type} onChange={(e) => update({ type: e.target.value })} placeholder="School, office, residence hall…" /></Field>
        </section>

        {findings.length > 0 && (
          <p className="progress-note"><strong>{ready}</strong> of {findings.length} findings report-ready (description + verified photo)</p>
        )}

        <h2>Areas</h2>
        {areas.map((a) => {
          const list = findings.filter((f) => f.areaId === a.id);
          return (
            <section key={a.id} className="step">
              <div className="area-head"><strong>{a.name}</strong><span className="muted">{list.length} findings</span></div>
              <ul className="list">
                {list.map((f) => (
                  <li key={f.id}>
                    <Link className="row" to={`/finding/${f.id}`}>
                      <strong>{f.issue || f.category}</strong>
                      <span className="muted">{f.category} · {f.count} · {isReportReady(f, media) ? 'Ready' : 'Needs photo or description'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button className="secondary" onClick={() => addFinding(a.id)}>Add finding here</button>
            </section>
          );
        })}

        <section className="step">
          <Field label="New area (floor, elevation or room)">
            <input value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="e.g. North elevation" onKeyDown={(e) => e.key === 'Enter' && addArea()} />
          </Field>
          <button className="secondary" onClick={addArea} disabled={!newArea.trim()}>Add area</button>
        </section>
      </main>
    </>
  );
}
