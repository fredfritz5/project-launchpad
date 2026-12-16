import { useState } from 'react';
import '@fontsource-variable/lexend';
import '@fontsource-variable/source-sans-3';
import './concept-a.css';
import mark from './assets/client-mark.png';
import hero960 from './assets/hero-960.webp';
import library960 from './assets/library-960.webp';
import library1024 from './assets/library-1024.webp';
import { arrangementSteps, DevBar, enquireHref, faqs, footerLinks, libraryRule, MainNav, programme, safetyListening, safetyStatement } from './shared';

const learners = [
  { id: 'school', label: 'A school student', note: 'From Year 3', programmes: ['early-intervention', 'naplan-numeracy', 'selective-entry'] },
  { id: 'home', label: 'A home-educated child', note: 'Maths as part of your home education', programmes: ['homeschooling-maths', 'early-intervention'] },
  { id: 'vce', label: 'A VCE student', note: 'General, Methods or Specialist', programmes: ['vce-maths'] },
  { id: 'uni', label: 'A university student', note: 'Calculus and linear algebra', programmes: ['university-maths'] },
  { id: 'teach', label: 'A future teacher', note: 'Preparing for LANTITE', programmes: ['lantite-numeracy'] },
];

function Brand() {
  return <a className="a-brand" href="#main">
    <img src={mark} alt="" width="52" height="33" />
    <span><strong>Trigon</strong><small>Maths Education</small></span>
  </a>;
}

function Finder() {
  const [selected, setSelected] = useState(learners[0]);
  return <section className="a-finder a-wrap" id="programmes" aria-labelledby="a-finder-title">
    <h2 id="a-finder-title">Who is learning?</h2>
    <div className="a-choices" role="group" aria-label="Choose the learner">
      {learners.map(item => <button key={item.id} type="button" aria-pressed={item === selected} onClick={() => setSelected(item)}>
        <span>{item.label}</span><small>{item.note}</small>
      </button>)}
    </div>
    <p className="sr-only" role="status">{selected.programmes.length} {selected.programmes.length === 1 ? 'programme' : 'programmes'} shown for {selected.label.toLowerCase()}.</p>
    <ul className="a-results">
      {selected.programmes.map(programme).map(item => <li key={item.slug}>
        <div>
          <h3>{item.review ? item.title : <a href={'/programmes/' + item.slug}>{item.title}</a>}</h3>
          <p className="a-audience">{item.audience}</p>
        </div>
        <p>{item.intro}</p>
        {item.review
          ? <p className="a-pending">Tutor availability is still being confirmed. <a href={enquireHref()}>Ask about availability</a></p>
          : <a className="a-link" href={enquireHref(item.slug)}>{item.cta}</a>}
      </li>)}
    </ul>
    <p className="a-unsure">Not sure which fits? <a href={enquireHref()}>Describe what you need</a> and we will talk it through.</p>
  </section>;
}

export default function ConceptA() {
  return <div className="concept-a">
    <a className="skip" href="#main">Skip to content</a>
    <DevBar current="a" />
    <header className="a-header"><div className="a-wrap a-header-row">
      <Brand />
      <MainNav prefix="a" />
      <a className="a-button a-header-cta" href={enquireHref()}><span>Enquire<span className="long"> about classes</span></span></a>
    </div></header>
    <main id="main">
      <section className="a-hero">
        <div className="a-hero-copy">
          <h1>Maths tutoring in Victoria, from Year 3 to university</h1>
          <p>Online on Zoom, or face to face at a Victorian public library. We find where the learner is stuck, explain it step by step and build towards solving problems on their own.</p>
          <div className="a-actions">
            <a className="a-button" href={enquireHref()}>Enquire about classes</a>
            <a className="a-link" href="#programmes">Find your programme</a>
          </div>
        </div>
        <figure className="a-hero-photo">
          <img src={hero960} width="960" height="640" alt="A hand holding a mechanical pencil over papers on a timber table" fetchPriority="high" />
          <figcaption>Stock photograph</figcaption>
        </figure>
      </section>
      <Finder />
      <section className="a-teaching" id="teaching" aria-labelledby="a-teaching-title">
        <div className="a-wrap a-teaching-grid">
          <div>
            <p className="a-tagline">Confident problem-solvers.</p>
            <h2 id="a-teaching-title">The learner, the family and the educator, working from one plan</h2>
            <dl>
              <div><dt>Understanding before speed</dt><dd>We find the foundational gaps and close them, so later topics make sense.</dd></div>
              <div><dt>Problems broken into steps</dt><dd>Learners practise approaching an unfamiliar question calmly and explaining their reasoning.</dd></div>
              <div><dt>Feedback you can use</dt><dd>We share progress and practical next steps with families, or directly with adult learners.</dd></div>
            </dl>
          </div>
          <svg className="a-triad" viewBox="0 0 420 380" role="img" aria-label="A triangle joining the student, parent or carer, and educator">
            <path d="M210 62 L364 318 L56 318 Z" />
            <path className="a-side-teal" d="M210 62 L364 318" /><path className="a-side-amber" d="M364 318 L56 318" />
            <circle cx="210" cy="62" r="11" /><circle cx="364" cy="318" r="11" /><circle cx="56" cy="318" r="11" />
            <text x="210" y="34">Student</text><text x="364" y="354">Educator</text><text x="56" y="354">Family</text>
          </svg>
        </div>
      </section>
      <section className="a-formats a-wrap" aria-labelledby="a-formats-title">
        <figure>
          <img src={library960} srcSet={library960 + ' 960w, ' + library1024 + ' 1024w'} sizes="(max-width: 860px) 100vw, 50vw" alt="Long reading desks under tiers of bookshelves in a large library reading room" loading="lazy" />
          <figcaption>Stock photograph, State Library Victoria. Not a Trigon venue.</figcaption>
        </figure>
        <div>
          <h2 id="a-formats-title">Learn online or at your library</h2>
          <h3>Online</h3>
          <p>Lessons run on Zoom. Google Classroom can support learning resources and practice activities.</p>
          <h3>Victorian public libraries</h3>
          <p>{libraryRule}</p>
          <p>Availability depends on the programme, tutor and location.</p>
        </div>
      </section>
      <section className="a-arranging" id="arranging" aria-labelledby="a-arranging-title"><div className="a-wrap">
        <h2 id="a-arranging-title">How lessons are arranged</h2>
        <ol>{arrangementSteps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </div></section>
      <section className="a-safety a-wrap" aria-labelledby="a-safety-title">
        <h2 id="a-safety-title">Children’s safety comes first</h2>
        <div>
          <p className="a-lead">{safetyStatement}</p>
          <p>{safetyListening} If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</p>
          <p className="a-links"><a className="a-link" href="/policies/child-safety">Read our child safety statement</a><a className="a-link" href="/policies/raise-a-concern">Raise a child safety concern</a></p>
        </div>
      </section>
      <section className="a-faq a-wrap" aria-labelledby="a-faq-title">
        <h2 id="a-faq-title">Common questions</h2>
        <div>{faqs.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
      </section>
      <section className="a-closing"><div className="a-wrap">
        <h2>Tell us what the learner is working on</h2>
        <a className="a-button a-button-navy" href={enquireHref()}>Enquire about classes</a>
      </div></section>
    </main>
    <footer className="a-footer"><div className="a-wrap">
      <div><Brand /><p>Specialist mathematics tutoring in Victoria, Australia.</p></div>
      <ul>{footerLinks.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
    </div></footer>
  </div>;
}
