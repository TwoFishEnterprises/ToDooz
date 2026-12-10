import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export function Header({ eyebrow, title, back }: { eyebrow: string; title: string; back?: string }) {
  const nav = useNavigate();
  return (
    <header className="top">
      <div className="top-inner">
        {back && <button className="back" onClick={() => nav(back)} aria-label="Back">‹ Back</button>}
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
    </header>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Counter({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="counter">
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label="Less">−</button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="More">+</button>
    </div>
  );
}
