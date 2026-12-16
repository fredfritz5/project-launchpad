import type { ReactNode } from 'react';
import '@fontsource-variable/archivo/wdth.css';
import './concept-c.css';
import { arrangementSteps, DevBar, enquireHref, faqs, footerLinks, libraryRule, MainNav, programme, safetyListening, safetyStatement } from './shared';

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Squares on the sides of a 3-4-5 triangle, divided into unit tiles: 9 + 16 = 25. */
function Squares() {
  // Right angle at (0,0), legs along x (4 units) and up (3 units). SVG y points down.
  const tiles = (size: number, transform: string, className: string) => <g className={className} transform={transform}>
    {range(size * size).map(i => <rect key={i} x={(i % size) + .04} y={Math.floor(i / size) + .04} width=".92" height=".92" />)}
  </g>;
  return <svg className="c-proof" viewBox="-3.2 -7.2 10.4 11.4" role="img" aria-label="Squares drawn on the sides of a right triangle with sides 3, 4 and 5. They contain 9, 16 and 25 unit tiles.">
    {tiles(4, 'translate(0 0)', 'c-t16')}
    {tiles(3, 'translate(-3 -3)', 'c-t9')}
    {/* (0,-3) is the top of the short leg; rotate the 5x5 square onto the hypotenuse. */}
    {tiles(5, 'translate(3 -7) rotate(36.8699)', 'c-t25')}
    <path d="M0 0 H4 L0 -3 Z" />
    {[[-1.5, -1.5, '9'], [2, 2, '16'], [3.5, -3.5, '25']].map(([x, y, n]) => <g key={n} className="c-label">
      <rect x={Number(x) - .85} y={Number(y) - .62} width="1.7" height="1.24" /><text x={x} y={y}>{n}</text></g>)}
  </svg>;
}

// One original figure per programme, each drawn from the mathematics it covers.
const figures: Record<string, ReactNode> = {
  'early-intervention': <svg viewBox="0 0 300 150" role="img" aria-label="Place value columns showing 3.47 as 3 ones, 4 tenths and 7 hundredths">
    {[['3', 'ones', 10], ['4', 'tenths', 110], ['7', 'hundredths', 210]].map(([digit, name, x]) => <g key={name} transform={'translate(' + x + ' 0)'}>
      <rect className="line" x="0" y="8" width="80" height="100" /><text className="big" x="40" y="82">{digit}</text><text x="40" y="136">{name}</text></g>)}
    <circle cx="100" cy="76" r="7" />
  </svg>,
  'naplan-numeracy': <svg viewBox="0 0 300 120" role="img" aria-label="A number line from 0 to 1 marked in quarters, with three quarters shaded">
    <rect x="10" y="48" width="210" height="18" opacity=".45" />
    <path className="line" d="M10 57 H290" />
    {['0', '¼', '½', '¾', '1'].map((label, i) => <g key={label}><path className="line" d={'M' + (10 + i * 70) + ' 36 V78'} /><text x={10 + i * 70} y="108">{label}</text></g>)}
  </svg>,
  'selective-entry': <svg viewBox="0 0 300 120" role="img" aria-label="Triangular number pattern: 1, 3, 6 and 10 dots">
    {[1, 2, 3, 4].map((rows, group) => <g key={rows} transform={'translate(' + [20, 71, 140, 227][group] + ' 0)'}>
      {range(rows).flatMap(row => range(row + 1).map(col => <circle key={row + '-' + col} cx={col * 18 - row * 9 + (rows - 1) * 9} cy={100 - (rows - 1 - row) * 17} r="6.5" />))}
    </g>)}
  </svg>,
  'vce-maths': <svg viewBox="0 0 300 150" role="img" aria-label="A sine curve with a horizontal tangent at its highest point">
    <path className="thin" d="M8 80 H292 M20 12 V148" />
    <path className="line" d={'M' + range(137).map(i => { const x = i * 2; return (20 + x) + ' ' + (80 - 52 * Math.sin((x / 272) * 2 * Math.PI)).toFixed(1); }).join(' L')} />
    <path className="line dash" d="M38 28 H138" /><circle cx="88" cy="28" r="7" />
  </svg>,
  'university-maths': <svg viewBox="0 0 300 150" role="img" aria-label="The matrix with rows 2, 1 and 0, 1 turning the unit square into a parallelogram of area 2">
    <path className="thin" d="M20 120 H190 M40 140 V15" />
    <path className="line dash" d="M40 120 H90 V70 H40 Z" />
    <path opacity=".45" d="M40 120 H140 L190 70 H90 Z" /><path className="line" d="M40 120 H140 L190 70 H90 Z" />
    <path className="line" d="M224 40 h-10 v70 h10 M278 40 h10 v70 h-10" />
    <text x="236" y="68">2</text><text x="266" y="68">1</text><text x="236" y="100">0</text><text x="266" y="100">1</text>
  </svg>,
  'lantite-numeracy': <svg viewBox="0 0 150 150" role="img" aria-label="A hundred square with 35 squares shaded, showing 35 per cent">
    {range(100).map(i => <rect key={i} x={(i % 10) * 15 + 1} y={Math.floor(i / 10) * 15 + 1} width="13" height="13" opacity={i < 35 ? 1 : .22} />)}
  </svg>,
  'homeschooling-maths': <svg viewBox="0 0 300 150" role="img" aria-label="A triangle with angles of 90, 60 and 30 degrees, which add to 180 degrees">
    {/* Legs 119 and 206: ratio 1 to the square root of 3. */}
    <path className="line" d="M40 134 H246 L40 15 Z" /><path className="thin" d="M40 116 H58 V134" />
    <path className="thin" d="M212 134 a34 34 0 0 1 4.6 -17 M40 41 a26 26 0 0 0 22.5 -13" />
    <text x="72" y="110">90°</text><text x="186" y="126">30°</text><text x="62" y="60">60°</text>
  </svg>,
};

// Ordered by level. Descriptions follow the programme card copy in the client brief.
const posters = [
  ['early-intervention', 'Gaps in foundational skills, from Year 3'],
  ['naplan-numeracy', 'Numeracy for Years 3, 5, 7 and 9'],
  ['selective-entry', 'Mathematics and quantitative reasoning, Year 8'],
  ['homeschooling-maths', 'Structured subject support for home education'],
  ['vce-maths', 'Coursework and assessment preparation'],
  ['university-maths', 'Calculus and linear algebra'],
  ['lantite-numeracy', 'Numeracy for teacher education students'],
];

function Brand() {
  return <a className="c-brand" href="#main">
    <svg viewBox="0 0 40 36" width="34" height="31" aria-hidden="true"><path d="M20 0 L40 36 H0 Z" /><path d="M20 13 L30 31 H10 Z" /></svg>
    TRIGON
  </a>;
}

export default function ConceptC() {
  return <div className="concept-c">
    <a className="skip" href="#main">Skip to content</a>
    <DevBar current="c" />
    <header className="c-header"><div className="c-wrap c-header-row">
      <Brand />
      <MainNav prefix="c" />
      <a className="c-button c-header-cta" href={enquireHref()}><span>Enquire<span className="long"> about classes</span></span></a>
    </div></header>
    <main id="main">
      <section className="c-hero"><div className="c-wrap c-hero-grid">
        <div>
          <h1>Maths tutoring from Year 3 to university</h1>
          <p>In Victoria, online or at your public library. School support, home education, selective entry and LANTITE numeracy.</p>
          <p className="c-actions"><a className="c-button c-button-yellow" href={enquireHref()}>Enquire about classes</a><a className="c-link" href="#programmes">Choose a programme</a></p>
        </div>
        <figure><Squares /><figcaption>9 + 16 = 25. Count the tiles.</figcaption></figure>
      </div></section>
      <section className="c-programmes c-wrap" id="programmes" aria-labelledby="c-programmes-title">
        <h2 id="c-programmes-title">Choose a programme</h2>
        <ul>{posters.map(([slug, summary]) => {
          const item = programme(slug);
          return <li key={slug} data-slug={slug}>
            <div className="c-figure">{figures[slug]}</div>
            <h3>{item.review ? item.title : <a href={'/programmes/' + slug}>{item.title}</a>}</h3>
            <p>{summary}{item.review && '. Availability being confirmed.'}</p>
            {item.review
              ? <p className="c-go"><a href={enquireHref()}>Ask about availability</a></p>
              : <p className="c-go" aria-hidden="true">View programme</p>}
          </li>;
        })}</ul>
        <p className="c-unsure">Unsure which programme fits? <a href={enquireHref()}>Tell us what you need</a>.</p>
      </section>
      <section className="c-teaching" id="teaching" aria-labelledby="c-teaching-title"><div className="c-wrap">
        <h2 id="c-teaching-title">We start where you get stuck.</h2>
        <div className="c-columns">
          <p>A tutor first finds out what the learner already understands. A gap in place value can turn up years later as trouble with decimals.</p>
          <p>The tutor explains the maths step by step, practises it together with the learner, and then leaves room to solve problems alone.</p>
          <p>Families, or adult learners themselves, hear how it is going and what to work on next.</p>
        </div>
      </div></section>
      <section className="c-formats" aria-label="Lesson formats">
        <div className="c-online"><h2>Online</h2><p>Meet your tutor on Zoom. Google Classroom can support learning resources and practice activities.</p></div>
        <div className="c-library"><h2>At the library</h2><p>{libraryRule}</p><p>Victorian public libraries, subject to availability.</p></div>
      </section>
      <section className="c-arranging" id="arranging" aria-labelledby="c-arranging-title"><div className="c-wrap">
        <h2 id="c-arranging-title">Getting started</h2>
        <ol>{arrangementSteps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <a className="c-button" href={enquireHref()}>Enquire about classes</a>
      </div></section>
      <section className="c-safety c-wrap" aria-labelledby="c-safety-title">
        <h2 id="c-safety-title">Every child safe, every lesson</h2>
        <div>
          <p>{safetyStatement}</p>
          <p>{safetyListening} If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</p>
          <p className="c-actions"><a className="c-link" href="/policies/child-safety">Read our child safety statement</a><a className="c-link" href="/policies/raise-a-concern">Raise a child safety concern</a></p>
        </div>
      </section>
      <section className="c-faq c-wrap" aria-labelledby="c-faq-title">
        <h2 id="c-faq-title">Before you ask</h2>
        <div>{faqs.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
      </section>
    </main>
    <footer className="c-footer"><div className="c-wrap">
      <Brand /><p>Specialist mathematics tutoring in Victoria, Australia.</p>
      <ul>{footerLinks.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
    </div></footer>
  </div>;
}
