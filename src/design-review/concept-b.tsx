import { useState } from 'react';
import '@fontsource-variable/schibsted-grotesk';
import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/shantell-sans';
import './concept-b.css';
import { arrangementSteps, DevBar, enquireHref, faqs, footerLinks, libraryRule, MainNav, programme, safetyListening, safetyStatement } from './shared';

// Illustrative problems. Every line has been checked by hand; keep it that way when editing.
const problems = [
  { level: 'Year 3', question: 'What is 47 + 38?', steps: [
    ['40 + 30 = 70', 'Add the tens first.'],
    ['7 + 8 = 15', 'Then the ones. Fifteen is one ten and five ones.'],
    ['70 + 15 = 85', 'Put the two parts together. Check: 85 − 38 = 47.'],
  ] },
  { level: 'Year 9', question: 'Solve 3(x − 4) = 2x + 5', steps: [
    ['3x − 12 = 2x + 5', 'Multiply out the bracket. The 4 gets multiplied too.'],
    ['x = 17', 'Take 2x from both sides, then add 12 to both sides.'],
    ['3 × 13 = 39 and 2 × 17 + 5 = 39', 'Check: both sides agree.'],
  ] },
  { level: 'VCE', question: 'Find the minimum point of y = x² − 6x + 11', steps: [
    ['dy/dx = 2x − 6', 'The gradient at any point on the curve.'],
    ['2x − 6 = 0, so x = 3', 'At the lowest point the curve is flat.'],
    ['y = 9 − 18 + 11 = 2', 'Minimum at (3, 2). It is a minimum because the coefficient of x² is positive.'],
  ] },
  { level: 'University', question: 'Evaluate ∫ 3x² dx from x = 0 to x = 2', steps: [
    ['An antiderivative of 3x² is x³', 'Reverse the power rule.'],
    ['2³ − 0³ = 8', 'Value at the upper limit minus value at the lower limit.'],
    ['d/dx (x³) = 3x²', 'Check: differentiating brings back what we started with.'],
  ] },
  { level: 'LANTITE', question: '42 of 56 students passed. What percentage is that?', steps: [
    ['42/56 = 3/4', 'Both numbers divide by 14.'],
    ['3/4 = 75%', 'A familiar fraction saves the long division.'],
    ['25% of 56 = 14, and 56 − 14 = 42', 'Check by working backwards.'],
  ] },
];

function Worked() {
  const [problem, setProblem] = useState(problems[1]);
  const [shown, setShown] = useState(1);
  const done = shown === problem.steps.length;
  return <div className="b-sheet">
    <h2 className="b-try">Try a worked example</h2>
    <div className="b-levels" role="group" aria-label="Choose an example by level">
      {problems.map(item => <button type="button" key={item.level} aria-pressed={item === problem} onClick={() => { setProblem(item); setShown(1); }}>{item.level}</button>)}
    </div>
    <div className="b-problem" aria-live="polite">
      <p className="b-question">{problem.question}</p>
      <ol>{problem.steps.map(([working, why], index) => index < shown
        ? <li key={working}><span className="b-working">{working}</span><span className="b-why">{why}</span></li>
        : <li key={working} className="b-blank"><span aria-hidden="true">Step {index + 1}</span></li>)}</ol>
    </div>
    <button type="button" className="b-step" onClick={() => setShown(done ? 1 : shown + 1)}>{done ? 'Start again' : 'Show the next step'}</button>
    <p className="b-caption">An illustrative example, not taken from a student’s work.</p>
  </div>;
}

// Columns: Years 3 to 12, university, teacher education.
const axis = ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'Uni', 'ITE'];
const fromYear3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const spans: { slug: string; range: string; cells: number[]; open?: number[] }[] = [
  { slug: 'early-intervention', range: 'From Year 3', cells: [0], open: fromYear3 },
  { slug: 'homeschooling-maths', range: 'From Year 3', cells: [0], open: fromYear3 },
  { slug: 'naplan-numeracy', range: 'Years 3, 5, 7 and 9', cells: [0, 2, 4, 6] },
  { slug: 'selective-entry', range: 'Year 8', cells: [5] },
  { slug: 'vce-maths', range: 'Years 11 and 12', cells: [8, 9] },
  { slug: 'university-maths', range: 'University', cells: [10] },
  { slug: 'lantite-numeracy', range: 'Teacher education (ITE)', cells: [11] },
];

function Axis() {
  return <section className="b-axis b-wrap" id="programmes" aria-labelledby="b-axis-title">
    <div className="b-intro">
      <h2 id="b-axis-title">Where each programme sits</h2>
      <p>Read across to find the learner’s year. Striped squares mean the programme begins at Year 3 and has no set finishing year.</p>
    </div>
    <div className="b-chart">
      <div className="b-row b-scale" aria-hidden="true"><span>Year</span><div>{axis.map(label => <span key={label}>{label}</span>)}</div></div>
      <ul>{spans.map(({ slug, range, cells, open = [] }) => {
        const item = programme(slug);
        return <li key={slug} className="b-row">
          <div>
            <h3>{item.review ? item.title : <a href={'/programmes/' + slug}>{item.title}</a>}</h3>
            <p>{range}{item.review && <>. Availability being confirmed. <a href={enquireHref()}>Ask about it</a></>}</p>
          </div>
          <div aria-hidden="true">{axis.map((label, index) => <span key={label} data-fill={cells.includes(index) ? 'solid' : open.includes(index) ? 'open' : undefined} />)}</div>
        </li>;
      })}</ul>
    </div>
    <p>Unsure which programme fits? <a href={enquireHref()}>Tell us what the learner is working on</a>.</p>
  </section>;
}

function Brand() {
  return <a className="b-brand" href="#main">
    <svg viewBox="0 0 34 30" width="34" height="30" aria-hidden="true"><path d="M3 27 L31 27 L31 4 Z" /><path d="M25 27 V21 H31" /></svg>
    Trigon
  </a>;
}

export default function ConceptB() {
  return <div className="concept-b">
    <a className="skip" href="#main">Skip to content</a>
    <DevBar current="b" />
    <header className="b-header"><div className="b-wrap b-header-row">
      <Brand />
      <MainNav prefix="b" />
      <a className="b-button b-header-cta" href={enquireHref()}><span>Enquire<span className="long"> about classes</span></span></a>
    </div></header>
    <main id="main">
      <section className="b-hero"><div className="b-wrap b-hero-grid">
        <div>
          <h1>See how the answer is reached</h1>
          <p>Maths tutoring in Victoria from Year 3 to university, including home education, selective entry and LANTITE numeracy. Online on Zoom or at a public library.</p>
          <p className="b-actions"><a className="b-button" href={enquireHref()}>Enquire about classes</a><a className="b-link" href="#programmes">See the programmes</a></p>
        </div>
        <Worked />
      </div></section>
      <Axis />
      <section className="b-teaching" id="teaching" aria-labelledby="b-teaching-title"><div className="b-wrap b-teaching-grid">
        <h2 id="b-teaching-title">A wrong answer tells us what to teach next</h2>
        <dl>
          <div><dt>Find the sticking point</dt><dd>Short tasks and a conversation show what the learner already understands.</dd></div>
          <div><dt>Explain the step</dt><dd>The tutor shows why the method works, not only what to write.</dd></div>
          <div><dt>Practise together</dt><dd>Guided practice, with the pace and challenge adjusted as you go.</dd></div>
          <div><dt>Try it alone</dt><dd>The learner solves and explains a problem independently, then we agree on what comes next.</dd></div>
        </dl>
      </div></section>
      <section className="b-formats b-wrap" aria-labelledby="b-formats-title">
        <h2 id="b-formats-title">Online or at a library</h2>
        <div className="b-compare">
          <div><h3>Online</h3><dl>
            <dt>Where</dt><dd>Zoom, from home</dd>
            <dt>Also</dt><dd>Google Classroom can support learning resources and practice activities</dd>
            <dt>For children</dt><dd>See our <a href="/policies/child-safety">child safety statement</a></dd>
          </dl></div>
          <div><h3>Public library</h3><dl>
            <dt>Where</dt><dd>A Victorian public library, subject to availability</dd>
            <dt>Also</dt><dd>Location agreed with you before any booking</dd>
            <dt>For children</dt><dd>{libraryRule}</dd>
          </dl></div>
        </div>
      </section>
      <section className="b-arranging b-wrap" id="arranging" aria-labelledby="b-arranging-title">
        <h2 id="b-arranging-title">From enquiry to first lesson</h2>
        <ol>{arrangementSteps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>
      <section className="b-safety b-wrap" aria-labelledby="b-safety-title">
        <h2 id="b-safety-title">Child safety</h2>
        <p className="b-rule">{safetyStatement}</p>
        <p>{safetyListening} If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</p>
        <p className="b-actions"><a className="b-link" href="/policies/child-safety">Read our child safety statement</a><a className="b-link" href="/policies/raise-a-concern">Raise a child safety concern</a></p>
      </section>
      <section className="b-faq b-wrap" aria-labelledby="b-faq-title">
        <h2 id="b-faq-title">Questions people ask first</h2>
        <div>{faqs.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
        <p className="b-actions"><a className="b-button" href={enquireHref()}>Enquire about classes</a></p>
      </section>
    </main>
    <footer className="b-footer"><div className="b-wrap">
      <Brand /><p>Specialist mathematics tutoring in Victoria, Australia.</p>
      <ul>{footerLinks.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
    </div></footer>
  </div>;
}
