import { useEffect, useState } from 'react';

const palette = [
  ['ink-950', '#081729', 'Deepest surface'], ['navy-900', '#122b49', 'Brand, headings, footer'], ['navy-800', '#1a3a61', 'Hover on brand'],
  ['blue-700', '#1f4f87', 'Links, pressed'], ['blue-600', '#2a66ab', 'Interactive'], ['blue-400', '#6b9fd6', 'Graphics only'],
  ['blue-200', '#bdd5ef', 'Borders, diagrams'], ['blue-100', '#dfecf9', 'Tinted surface'], ['blue-50', '#f1f7fd', 'Page tint'], ['slate-600', '#46566d', 'Secondary text'],
];
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return ((x + .05) / (y + .05)).toFixed(1); };

const motion = [
  ['Micro', '150ms', '--m-fast', 'Buttons, selection marks'], ['Component', '220ms', '--m-base', 'Menus, segmented control, FAQ'],
  ['Step', '280ms', '--m-step', 'Form steps, filtering'], ['Enter', '420ms', '--m-enter', 'Figures drawing, confirmations'],
];

export function SystemPage() {
  const [play, setPlay] = useState(0);
  const [data, setData] = useState<'loading' | 'error' | 'empty' | 'success'>('loading');
  useEffect(() => { document.title = 'Trigon preview A2: motion and components'; }, []);
  return <section className="section wrap system">
    <h1>Motion and components</h1>
    <p className="lead">The tokens behind this preview. Edit them in <code>a2/tokens.css</code>.</p>
    <h2>One blue family</h2>
    <ul className="swatches">{palette.map(([name, hex, use]) => <li key={name}><span style={{ background: hex }} />
      <strong>{name}</strong>{hex}<br />{use}<br />{ratio(hex, '#ffffff')}:1 on white, {ratio(hex, '#081729')}:1 on ink</li>)}</ul>
    <p>Success (#1c6b45), warning (#8a5a00) and error (#a8261b) appear only to report a state, always with words.</p>
    <h2>Type</h2>
    <p className="type-xl">Bricolage Grotesque for headings</p>
    <p>Atkinson Hyperlegible Next for reading. Its figures stay distinct: 1 l I, 0 O, 6 8 9.</p>
    <h2>Buttons</h2>
    <div className="actions"><button type="button" className="btn btn-primary">Primary</button><button type="button" className="btn btn-outline">Secondary</button>
      <button type="button" className="more">Text action</button><button type="button" className="btn btn-danger">Destructive</button><button type="button" className="btn btn-primary" disabled>Unavailable</button></div>
    <h2>Motion</h2>
    <p>Easing is <code>cubic-bezier(.2,.7,.2,1)</code>. With reduced motion turned on, everything appears in place.</p>
    <button type="button" className="btn btn-outline" onClick={() => setPlay(play + 1)}>Replay</button>
    <ul className="motion-list" key={play}>{motion.map(([name, time, token, use]) => <li key={name}><strong>{name}, {time}</strong><span>{use}</span><i style={{ animationDuration: `var(${token})` }} /></li>)}</ul>
    <h2>Data states</h2>
    <div className="chips" role="group" aria-label="State to show">{(['loading', 'error', 'empty', 'success'] as const).map(s => <button key={s} type="button" aria-pressed={data === s} onClick={() => setData(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
    <div className="state-demo" key={data}>
      {data === 'loading' && <div role="status"><span className="sr-only">Loading records</span><span className="skeleton" /><span className="skeleton" /><span className="skeleton short" /></div>}
      {data === 'error' && <div className="state-error" role="alert"><strong>Records didn’t load.</strong> Check the connection and try again. <button type="button" className="btn btn-outline" onClick={() => setData('loading')}>Try again</button></div>}
      {data === 'empty' && <div><strong>No records yet.</strong> New requests appear here as they arrive.</div>}
      {data === 'success' && <div className="state-ok" role="status"><strong>Saved.</strong> The draft is updated.</div>}
    </div>
  </section>;
}
