import { useState } from 'react';
/**
 * Original figures drawn in code. Each one is mathematically exact; check coordinates before editing.
 * pathLength="1" lets CSS draw any stroke with one rule.
 */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Gridlines and numbers generated from the same origin and unit as the plotted graph. */
function Axes({ ox, oy, ux, uy, xs, ys }: { ox: number; oy: number; ux: number; uy: number; xs: number[]; ys: number[] }) {
  const X = (v: number) => ox + v * ux, Y = (v: number) => oy - v * uy;
  const [left, right, top, bottom] = [X(xs[0]), X(xs[xs.length - 1]), Y(ys[ys.length - 1]), Y(ys[0])];
  return <>
    <path className="f-grid" d={xs.map(v => 'M' + X(v) + ' ' + top + ' V' + bottom).join(' ') + ys.map(v => ' M' + left + ' ' + Y(v) + ' H' + right).join('')} />
    <path className="f-axis" d={'M' + left + ' ' + oy + ' H' + right + ' M' + ox + ' ' + top + ' V' + bottom} />
    {xs.filter(v => v > 0).map(v => <text key={'x' + v} className="f-tick" x={X(v)} y={oy + 16}>{v}</text>)}
    {ys.filter(v => v > 0).map(v => <text key={'y' + v} className="f-tick" x={ox - 11} y={Y(v) + 4}>{v}</text>)}
  </>;
}
const num = (v: number) => String(Number(v.toFixed(2))).replace('-', '−');

// y = mx + 1. Origin (60, 200), x unit 60, y unit 30.
function LineGraph({ m }: { m: number }) {
  return <>
    <Axes ox={60} oy={200} ux={60} uy={30} xs={range(5)} ys={range(7)} />
    <path className="f-draw" pathLength="1" d={'M60 170 L' + (60 + Math.min(4, 5 / m) * 60) + ' ' + (170 - m * Math.min(4, 5 / m) * 30)} />
    {[0, 1, 2].map(x => <circle key={x} className="f-dot" cx={60 + x * 60} cy={170 - m * x * 30} r="6" />)}
    <text className="f-big" x="245" y="185">y = {m === 1 ? '' : num(m)}x + 1</text>
  </>;
}
// y = (x - 2)^2 + 1 with its tangent at x = a. Origin (50, 205), x unit 55, y unit 34.
function Parabola({ a }: { a: number }) {
  const X = (x: number) => 44 + x * 50, Y = (y: number) => 205 - y * 34;
  const y = (a - 2) ** 2 + 1, m = 2 * a - 4;
  return <>
    <Axes ox={44} oy={205} ux={50} uy={34} xs={range(5)} ys={range(6)} />
    <path className="f-draw" pathLength="1" d={'M' + range(41).map(i => { const x = i / 10; return X(x) + ' ' + Y((x - 2) ** 2 + 1); }).join(' L')} />
    <svg x="0" y="0" width="320" height="207" viewBox="0 0 320 207"><path className="f-tangent" d={'M' + X(a - 1) + ' ' + Y(y - m) + ' L' + X(a + 1) + ' ' + Y(y + m)} /></svg>
    <circle className="f-dot" cx={X(a)} cy={Y(y)} r="7" />
    <text x="283" y="80">gradient</text><text className="f-big" x="283" y="106">{num(m)}</text>
  </>;
}
// Right-hand rectangles under y = x^2 / 4 + 1 on 0..4. Origin (40, 200), x unit 60, y unit 30.
function Area({ n }: { n: number }) {
  const h = (x: number) => x * x / 4 + 1, w = 4 / n;
  const total = range(n).reduce((sum, i) => sum + h((i + 1) * w) * w, 0);
  return <>
    <path className="f-axis" d="M20 200 H300 M40 20 V210" />
    {range(n).map(i => <rect key={n + '-' + i} className="f-mid f-rise f-edge" x={40 + i * w * 60} y={200 - h((i + 1) * w) * 30} width={w * 60} height={h((i + 1) * w) * 30} />)}
    <path className="f-draw" pathLength="1" d={'M' + range(41).map(i => (40 + i * 6) + ' ' + (200 - h(i / 10) * 30)).join(' L')} />
    <text x="120" y="40">{n} rectangles</text><text className="f-big" x="120" y="66">{total.toFixed(2)}</text><text x="120" y="88">exact area 9.33</text>
  </>;
}

export type FigureKind = 'fractions' | 'line' | 'net' | 'parabola' | 'area' | 'chart' | 'question' | 'angle' | 'place' | 'numberline' | 'pattern' | 'matrix' | 'hundred';

export const figureForProgramme: Record<string, FigureKind> = {
  'homeschooling-maths': 'net', 'early-intervention': 'place', 'naplan-numeracy': 'numberline', 'selective-entry': 'pattern',
  'vce-maths': 'parabola', 'university-maths': 'matrix', 'lantite-numeracy': 'hundred',
};
export const figureForLearner: Record<string, FigureKind> = {
  primary: 'fractions', secondary: 'line', home: 'net', vce: 'parabola', uni: 'area', teacher: 'chart', unsure: 'question', tutor: 'angle',
};

const figures: Record<FigureKind, { label: string; body: React.ReactNode }> = {
  fractions: { label: 'A fraction wall showing one whole, halves, quarters and eighths', body: <>
    {[1, 2, 4, 8].map((parts, row) => range(parts).map(i => <g key={parts + '-' + i}>
      <rect className={i % 2 ? 'f-mid' : 'f-soft'} x={20 + i * 280 / parts + 1} y={24 + row * 50} width={280 / parts - 2} height="44" />
      <text x={20 + (i + .5) * 280 / parts} y={52 + row * 50}>{parts === 1 ? '1' : '1/' + parts}</text></g>))}
  </> },
  line: { label: 'The line y equals 2x plus 1 through the points (0, 1), (1, 3) and (2, 5)', body: <LineGraph m={2} /> },
  net: { label: 'The net of a cube: six squares that fold into a solid', body: <>
    {[[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map(([c, r], i) => <rect key={i} className={i === 2 ? 'f-mid f-stroke' : 'f-soft f-stroke'} x={40 + c * 60} y={30 + r * 60} width="60" height="60" />)}
  </> },
  parabola: { label: 'A parabola with a tangent line at one point', body: <Parabola a={3} /> },
  area: { label: 'Rectangles approximating the area under a curve', body: <Area n={8} /> },
  chart: { label: 'A bar chart of 20, 35 and 45 per cent, which total 100 per cent', body: <>
    <path className="f-axis" d="M30 200 H300" />
    {[20, 35, 45].map((v, i) => <g key={v}><rect className="f-mid f-rise" style={{ animationDelay: i * 80 + 'ms' }} x={55 + i * 85} y={200 - v * 3.6} width="56" height={v * 3.6} />
      <text x={83 + i * 85} y={190 - v * 3.6}>{v}%</text></g>)}
  </> },
  question: { label: 'A number line with an unknown point to be found', body: <>
    <path className="f-draw" pathLength="1" d="M20 130 H300" />{range(9).map(i => <path key={i} className="f-axis" d={'M' + (30 + i * 32) + ' 118 V142'} />)}
    <circle className="f-dot" cx="190" cy="130" r="11" /><text className="f-big" x="190" y="90">x = ?</text>
  </> },
  // Angles on a straight line: 50 + 60 + 70 = 180. Rays at 50 and 110 degrees.
  angle: { label: 'Three angles on a straight line that add to 180 degrees', body: <>
    <path className="f-draw" pathLength="1" d="M20 180 H300 M160 180 L237 88 M160 180 L119 67" />
    <text x="226" y="160">50°</text><text x="168" y="100">60°</text><text x="94" y="158">70°</text><text className="f-big" x="160" y="222">180°</text>
  </> },
  place: { label: 'Place value columns showing 3.47 as 3 ones, 4 tenths and 7 hundredths', body: <>
    {[['3', 'ones', 20], ['4', 'tenths', 125], ['7', 'hundredths', 230]].map(([d, name, x]) => <g key={name}>
      <rect className="f-soft f-stroke" x={x} y="50" width="70" height="100" /><text className="f-huge" x={Number(x) + 35} y="122">{d}</text><text x={Number(x) + 35} y="180">{name}</text></g>)}
    <circle className="f-dot" cx="107" cy="118" r="7" />
  </> },
  numberline: { label: 'A number line from 0 to 1 in quarters with three quarters shaded', body: <>
    <rect className="f-mid" x="30" y="102" width="195" height="28" /><path className="f-draw" pathLength="1" d="M30 116 H290" />
    {['0', '¼', '½', '¾', '1'].map((t, i) => <g key={t}><path className="f-axis" d={'M' + (30 + i * 65) + ' 90 V142'} /><text className="f-big" x={30 + i * 65} y="176">{t}</text></g>)}
  </> },
  pattern: { label: 'The triangular numbers 1, 3, 6 and 10 shown as dots', body: <>
    {[1, 2, 3, 4].map((rows, g) => <g key={rows} transform={'translate(' + [30, 82, 154, 244][g] + ' 0)'}>
      {range(rows).flatMap(r => range(r + 1).map(c => <circle key={r + '-' + c} className="f-dot" cx={c * 20 - r * 10 + (rows - 1) * 10} cy={150 - (rows - 1 - r) * 19} r="7.5" />))}
      <text x={(rows - 1) * 10} y="188">{[1, 3, 6, 10][g]}</text></g>)}
  </> },
  // Matrix rows (2 1) and (0 1) map the unit square to (0,0) (2,0) (3,1) (1,1). Unit 60px from (30,180).
  matrix: { label: 'The matrix with rows 2, 1 and 0, 1 turning a unit square into a parallelogram', body: <>
    <path className="f-axis" d="M10 180 H220 M30 200 V40" /><path className="f-dash" d="M30 180 H90 V120 H30 Z" />
    <path className="f-mid f-stroke" d="M30 180 H150 L210 120 H90 Z" />
    <path className="f-axis" d="M245 70 h-10 v100 h10 M295 70 h10 v100 h-10" />
    <text className="f-big" x="254" y="108">2</text><text className="f-big" x="288" y="108">1</text><text className="f-big" x="254" y="152">0</text><text className="f-big" x="288" y="152">1</text>
  </> },
  hundred: { label: 'A hundred square with 35 shaded, showing 35 per cent', body: <>
    {range(100).map(i => <rect key={i} className={i < 35 ? 'f-solid' : 'f-soft'} x={60 + (i % 10) * 20} y={20 + Math.floor(i / 10) * 20} width="18" height="18" />)}
  </> },
};

export function Figure({ kind, decorative }: { kind: FigureKind; decorative?: boolean }) {
  const figure = figures[kind];
  return <svg key={kind} className="figure" viewBox="0 0 320 240" role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : figure.label} aria-hidden={decorative}>{figure.body}</svg>;
}

const controls: Partial<Record<FigureKind, { label: string; min: number; max: number; step: number; start: number; describe: (v: number) => string; draw: (v: number) => React.ReactNode }>> = {
  line: { label: 'Change the gradient', min: .5, max: 3, step: .5, start: 2, describe: v => 'y = ' + num(v) + 'x + 1, gradient ' + num(v), draw: v => <LineGraph m={v} /> },
  parabola: { label: 'Slide the point along the curve', min: .5, max: 3.5, step: .25, start: 3, describe: v => 'At x = ' + num(v) + ' the gradient is ' + num(2 * v - 4), draw: v => <Parabola a={v} /> },
  area: { label: 'Use more, thinner rectangles', min: 2, max: 32, step: 2, start: 8, describe: v => v + ' rectangles', draw: v => <Area n={v} /> },
};

/** A figure the visitor can change, where there is something worth changing. */
export function PlayFigure({ kind }: { kind: FigureKind }) {
  const control = controls[kind];
  const [value, setValue] = useState(control?.start ?? 0);
  if (!control) return <Figure kind={kind} />;
  return <div className="play">
    <svg className="figure play-figure" viewBox="0 0 320 240" role="img" aria-label={figures[kind].label + '. ' + control.describe(value)}>{control.draw(value)}</svg>
    <label>{control.label}<input type="range" min={control.min} max={control.max} step={control.step} value={value} aria-valuetext={control.describe(value)} onChange={e => setValue(Number(e.target.value))} /></label>
  </div>;
}
