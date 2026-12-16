import { useState } from 'react';

const fractionSteps = [
  { title: 'A very common answer', text: 'Add the tops, add the bottoms: one half plus one third gives two fifths. It feels right. Is it?' },
  { title: 'Compare the sizes', text: 'Two fifths is smaller than one half. Adding something to a half cannot leave you with less than a half, so the method has gone wrong.' },
  { title: 'Make the pieces the same size', text: 'Halves and thirds can both be cut into sixths. One half is three sixths. One third is two sixths.' },
  { title: 'Now count the pieces', text: 'Three sixths and two sixths make five sixths. The pieces are equal, so only the number of them is added.' },
];

function Bar({ filled, parts, label, tone = 'solid', offset = 0 }: { filled: number; parts: number; label: string; tone?: string; offset?: number }) {
  return <div className="fbar">
    <span className="fbar-label">{label}</span>
    <div className="fbar-track" aria-hidden="true">
      <span className={'fbar-fill ' + tone} style={{ left: offset * 100 + '%', width: (filled / parts) * 100 + '%' }} />
      {Array.from({ length: parts - 1 }, (_, i) => <span key={parts + '-' + i} className="fbar-cut" style={{ left: ((i + 1) / parts) * 100 + '%' }} />)}
    </div>
  </div>;
}

function Fractions() {
  const [step, setStep] = useState(0);
  const sixths = step >= 2;
  return <div className="demo-body">
    <div className="demo-visual">
      <Bar label={sixths ? '3/6' : '1/2'} filled={sixths ? 3 : 1} parts={sixths ? 6 : 2} />
      <Bar label={sixths ? '2/6' : '1/3'} filled={sixths ? 2 : 1} parts={sixths ? 6 : 3} tone="mid" />
      {step < 3
        ? <Bar label="2/5 ?" filled={2} parts={5} tone="guess" />
        : <div className="fbar"><span className="fbar-label">5/6</span><div className="fbar-track" aria-hidden="true">
          <span className="fbar-fill solid" style={{ left: 0, width: '50%' }} /><span className="fbar-fill mid" style={{ left: '50%', width: '33.333%' }} />
          {[1, 2, 3, 4, 5].map(i => <span key={i} className="fbar-cut" style={{ left: (i / 6) * 100 + '%' }} />)}
        </div></div>}
      {step === 1 && <div className="demo-half" aria-hidden="true"><span>one half</span></div>}
    </div>
    <div className="demo-talk">
      <div aria-live="polite" key={step} className="demo-step">
        <h3>{fractionSteps[step].title}</h3><p>{fractionSteps[step].text}</p>
      </div>
      <div className="demo-controls">
        <button type="button" className="btn btn-light" onClick={() => setStep(step === 3 ? 0 : step + 1)}>{step === 3 ? 'Start again' : 'Show what happens next'}</button>
        <button type="button" className="btn btn-outline-light" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span className="demo-count">{step + 1} of 4</span>
      </div>
    </div>
  </div>;
}

// y = x^2 - 4x + 5 on 0..4. x unit 90px from 40; y unit 44px from 260.
const px = (x: number) => 40 + x * 90;
const py = (y: number) => 260 - y * 44;
const curve = 'M' + Array.from({ length: 81 }, (_, i) => { const x = i / 20; return px(x) + ' ' + py(x * x - 4 * x + 5); }).join(' L');

function Tangent() {
  const [x, setX] = useState(3);
  const y = x * x - 4 * x + 5;
  const m = 2 * x - 4;
  const meaning = m === 0 ? 'The tangent is flat. This is the lowest point on the curve.'
    : m > 0 ? 'The tangent rises to the right, so the function is increasing here.' : 'The tangent falls to the right, so the function is decreasing here.';
  const fmt = (n: number) => String(Number(n.toFixed(2))).replace('-', '−');
  return <div className="demo-body">
    <div className="demo-visual">
      <svg className="tangent" viewBox="0 0 440 290" role="img" aria-label={'The curve y = x² − 4x + 5 with its tangent at x = ' + fmt(x)}>
        <path className="t-axis" d="M20 260 H420 M40 15 V275" />
        {[1, 2, 3, 4].map(i => <g key={i}><path className="t-axis" d={'M' + px(i) + ' 260 v6'} /><text x={px(i)} y="282">{i}</text></g>)}
        <clipPath id="plot"><rect x="20" y="0" width="420" height="260" /></clipPath>
        <path className="t-curve" d={curve} />
        <path className="t-line" clipPath="url(#plot)" d={'M' + px(x - 1) + ' ' + py(y - m) + ' L' + px(x + 1) + ' ' + py(y + m)} />
        <circle className="t-dot" cx={px(x)} cy={py(y)} r="8" />
      </svg>
      <label className="demo-slider">Move the point along the curve
        <input type="range" min="0" max="4" step="0.25" value={x} onChange={event => setX(Number(event.target.value))} aria-valuetext={'x = ' + fmt(x) + ', gradient ' + fmt(m)} />
      </label>
    </div>
    <div className="demo-talk">
      <div className="demo-step">
        <h3>The derivative is the steepness at one point</h3>
        <p>For y = x² − 4x + 5, the derivative is 2x − 4.</p>
        <p className="demo-readout">At x = {fmt(x)}, the gradient is {fmt(m)}</p>
        <p aria-live="polite">{meaning}</p>
      </div>
    </div>
  </div>;
}

export function TeachingDemo() {
  const [tab, setTab] = useState<'fractions' | 'tangent'>('fractions');
  return <div className="demo">
    <div className="demo-tabs" role="group" aria-label="Choose an example">
      <button type="button" aria-pressed={tab === 'fractions'} onClick={() => setTab('fractions')}>A common fraction mistake<span>Upper primary and up</span></button>
      <button type="button" aria-pressed={tab === 'tangent'} onClick={() => setTab('tangent')}>What a derivative measures<span>VCE and university</span></button>
    </div>
    {tab === 'fractions' ? <Fractions /> : <Tangent />}
    <p className="demo-note">Illustrative examples of how an idea can be explained. They are not an assessment, and lessons are planned around each learner.</p>
  </div>;
}
