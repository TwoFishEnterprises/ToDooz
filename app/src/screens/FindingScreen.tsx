import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { compressImage, db, newId } from '../lib/db';
import { CATEGORIES, SEVERITIES, isReportReady, type Category, type Finding, type Media, type Severity } from '../lib/types';
import { Counter, Field, Header } from '../ui';

function Thumb({ m, onToggle, onDelete }: { m: Media; onToggle: () => void; onDelete: () => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const u = URL.createObjectURL(m.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [m.blob]);
  return (
    <figure className={`thumb ${m.verified ? 'verified' : ''}`}>
      <img src={url} alt="" />
      <figcaption>
        <button type="button" onClick={onToggle}>{m.verified ? '✓ Verified' : 'Mark verified'}</button>
        <button type="button" className="link" onClick={onDelete}>Remove</button>
      </figcaption>
    </figure>
  );
}

export default function FindingScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState<Finding>();
  const [media, setMedia] = useState<Media[]>([]);

  useEffect(() => {
    db.finding(id).then(setF);
    db.mediaForFinding(id).then(setMedia);
  }, [id]);

  function update(patch: Partial<Finding>) {
    if (!f) return;
    const next = { ...f, ...patch };
    setF(next);
    db.saveFinding(next);
  }

  async function addPhotos(files: FileList | null) {
    if (!f || !files) return;
    const added: Media[] = [];
    for (const file of Array.from(files)) {
      const m: Media = {
        id: newId(), findingId: f.id, buildingId: f.buildingId, blob: await compressImage(file),
        verified: true, caption: '', source: 'camera', createdAt: Date.now(),
      };
      await db.saveMedia(m);
      added.push(m);
    }
    setMedia((cur) => [...cur, ...added]);
  }

  async function toggle(m: Media) {
    const next = { ...m, verified: !m.verified };
    await db.saveMedia(next);
    setMedia((cur) => cur.map((x) => (x.id === m.id ? next : x)));
  }

  async function remove(m: Media) {
    await db.deleteMedia(m.id);
    setMedia((cur) => cur.filter((x) => x.id !== m.id));
  }

  async function del() {
    if (!f) return;
    await db.deleteFinding(f.id);
    nav(`/building/${f.buildingId}`);
  }

  if (!f) return null;
  const ready = isReportReady(f, media);

  return (
    <>
      <Header eyebrow="Finding" title={f.issue || f.category} back={`/building/${f.buildingId}`} />
      <main className="wrap">
        <section className="step">
          <Field label="Category">
            <div className="chips">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" className={c === f.category ? 'chip on' : 'chip'} onClick={() => update({ category: c as Category })}>{c}</button>
              ))}
            </div>
          </Field>
          <Field label="Issue"><input value={f.issue} onChange={(e) => update({ issue: e.target.value })} placeholder="e.g. Failed sealant at head joint" /></Field>
          <Field label="Count"><Counter value={f.count} onChange={(count) => update({ count })} /></Field>
          <Field label="Severity">
            <div className="chips">
              {SEVERITIES.map((s) => (
                <button key={s} type="button" className={s === f.severity ? 'chip on' : 'chip'} onClick={() => update({ severity: s as Severity })}>{s}</button>
              ))}
            </div>
          </Field>
        </section>

        <section className="step">
          <h2>Photos</h2>
          <div className="thumbs">
            {media.map((m) => <Thumb key={m.id} m={m} onToggle={() => toggle(m)} onDelete={() => remove(m)} />)}
          </div>
          <label className="primary file">
            Take or add photo
            <input type="file" accept="image/*" capture="environment" multiple onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
          </label>
        </section>

        <section className="step">
          <Field label="Description (goes in the report)">
            <textarea rows={4} value={f.description} onChange={(e) => update({ description: e.target.value })} placeholder="What you see, where, and why it matters" />
          </Field>
        </section>

        <p className={ready ? 'status ok' : 'status warn'}>
          {ready ? 'Report-ready' : 'Not report-ready yet: needs a description and at least one verified photo'}
        </p>
        <button className="link danger" onClick={del}>Delete finding</button>
      </main>
      <footer className="dock"><button className="primary" onClick={() => nav(`/building/${f.buildingId}`)}>Done</button></footer>
    </>
  );
}
