import { useEffect, useRef, useState } from 'react';
import { arrangementSteps, faqs, libraryRule, safetyListening, safetyStatement } from '../shared';
import { BASE, enquireLink, learners, programmeBySlug, programmeLink, recommend, summaries, type LearnerId } from './data';
import { PlayFigure, figureForLearner } from './figures';
import { TeachingDemo } from './demo';
import { Faq } from './ui';

type FinderProps = { initial?: LearnerId; choices?: readonly LearnerId[]; main?: boolean; programmeOpen?: (slug: string) => boolean };

export function Finder({ initial = 'secondary', choices, main = false, programmeOpen }: FinderProps = {}) {
  const [choice, setChoice] = useState<LearnerId>(initial);
  const enquire = (context: Parameters<typeof enquireLink>[0]) => enquireLink(context, main ? '' : BASE);
  const programme = (slug: string, context: Parameters<typeof programmeLink>[1]) => programmeLink(slug, context, main ? '' : BASE);
  const [year, setYear] = useState<number>();
  const learner = learners.find(item => item.id === choice)!;
  const { slugs, note } = recommend(choice, year);
  const visibleSlugs = programmeOpen ? slugs.filter(programmeOpen) : slugs;
  const context = { learner: choice === 'unsure' || choice === 'tutor' ? undefined : choice, year };
  const result = useRef<HTMLDivElement>(null);
  // On a phone the answer sits below the choices, so bring it into view after a tap.
  const reveal = () => { if (window.matchMedia('(max-width: 620px)').matches) requestAnimationFrame(() => result.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); };
  return <div className="finder" id={main ? undefined : "finder"}>
    <fieldset className="finder-who">
      <legend>Who is this for?</legend>
      {learners.filter(item => choices ? choices.includes(item.id) : item.id !== 'adult').map(item => <label key={item.id} data-on={item.id === choice}>
        <input type="radio" name="learner" value={item.id} checked={item.id === choice} onChange={() => { setChoice(item.id); setYear(undefined); reveal(); }} />
        <span><strong>{item.label}</strong><small>{item.hint}</small></span>
      </label>)}
    </fieldset>
    <div className="finder-result" ref={result}>
      <p className="sr-only" role="status">{choice === 'tutor' ? 'Tutoring work information shown.' : visibleSlugs.length + ' programme' + (visibleSlugs.length === 1 ? '' : 's') + ' shown.'}</p>
      {learner.years && <div className="years" role="group" aria-label="School year">
        <span aria-hidden="true">Year</span>
        {learner.years.map(y => <button key={y} type="button" aria-pressed={year === y} aria-label={'Year ' + y} onClick={() => setYear(year === y ? undefined : y)}>{y}</button>)}
      </div>}
      <div className="finder-content" key={choice + '-' + (year ?? '')}>
        <div className="finder-list">
          {choice === 'tutor' ? <>
            <h2>Teach maths with Trigon</h2>
            <p>We advertise tutoring and educator roles for online and library lessons in Victoria. Screening applies before anyone works with students.</p>
            <p className="actions"><a className="btn btn-primary" href="/careers">See vacancies</a><a className="btn btn-outline" href="/careers/expression-of-interest">Express interest</a></p>
          </> : (choice === 'unsure' || choice === 'adult') ? <>
            <h2>{choice === 'adult' ? 'General maths tutoring' : 'Describe it in your own words'}</h2>
            <p>Tell us the year level or course and what is proving difficult. We’ll talk through which programme fits, or whether general maths tutoring is better.</p>
            <p className="actions"><a className="btn btn-primary" href={enquire(choice === 'adult' ? { programme: 'general', learner: 'adult' } : { programme: 'unsure' })}>Start a request</a></p>
          </> : <>
            {note && (!main || year !== 8) && <p className="finder-note">{note}</p>}
            {!visibleSlugs.length && <p>No listed programme matches these details. <a href={enquire({ ...context, programme: 'general' })}>Ask about general maths tutoring</a>.</p>}
            <ul>{visibleSlugs.map(slug => {
              const item = programmeBySlug(slug)!;
              return <li key={slug}>
                <h2><a href={programme(slug, context)}>{item.title}</a></h2>
                <p>{summaries[slug]}. {item.review && !main ? 'Availability is being confirmed.' : ''}</p>
                <a className="more" href={item.review && !main ? enquire({ ...context, programme: 'unsure' }) : enquire({ ...context, programme: slug })}>{item.review && !main ? 'Ask about availability' : 'Enquire'}<span className="sr-only"> about {item.title}</span></a>
              </li>;
            })}</ul>
            {(choice === 'primary' || choice === 'secondary') && <p className="finder-general">Or <a href={enquire({ ...context, programme: 'general' })}>ask about general maths tutoring</a>.</p>}
          </>}
        </div>
        <div className="finder-figure"><PlayFigure kind={figureForLearner[choice] ?? 'question'} /></div>
      </div>
    </div>
  </div>;
}

export function Formats({ className = '' }: { className?: string }) {
  const [format, setFormat] = useState<'online' | 'library'>('library');
  return <section className={'section formats ' + className} id="formats" aria-labelledby="formats-title"><div className="wrap formats-grid">
    <div>
      <h2 id="formats-title">Where the lesson happens</h2>
      <div className="segmented" role="group" aria-label="Lesson format">
        <span className="segmented-thumb" data-second={format === 'library'} aria-hidden="true" />
        <button type="button" aria-pressed={format === 'online'} onClick={() => setFormat('online')}>Online</button>
        <button type="button" aria-pressed={format === 'library'} onClick={() => setFormat('library')}>At a library</button>
      </div>
      <div className="format-copy" key={format} aria-live="polite">
        {format === 'online' ? <ul>
          <li>Meet your tutor on Zoom.</li>
          <li>Google Classroom can support learning resources and practice activities.</li>
          <li>Time and arrangements are agreed before anything is booked.</li>
        </ul> : <ul>
          <li>Face to face at a Victorian public library, subject to availability.</li>
          <li><strong>{libraryRule}</strong></li>
          <li>Venue and time are agreed before anything is booked.</li>
        </ul>}
      </div>
      <a className="more" href="/policies/child-safety">Read about child safety</a>
    </div>
    <figure className="plan" key={format}>
      {format === 'library' ? <svg viewBox="0 0 520 360" role="img" aria-label="A library public area seen from above: tutor and learner share a table, and the parent or carer sits nearby with a clear view of them">
        <rect className="p-room" x="12" y="12" width="496" height="336" rx="10" />
        {[0, 1].map(bay => <g key={bay} transform={'translate(36 ' + (44 + bay * 118) + ')'}>
          <rect className="p-shelf" width="150" height="54" rx="4" />
          {Array.from({ length: 17 }, (_, i) => <rect key={i} className={i % 3 ? 'p-book' : 'p-book p-book-dark'} x={7 + i * 8} y={8 + (i * 7) % 11} width="6" height={46 - 8 - (i * 7) % 11} />)}
        </g>)}
        <path className="p-sight" pathLength="1" d="M420 262 L312 156" />
        <rect className="p-chair" x="228" y="72" width="44" height="22" rx="8" /><rect className="p-chair" x="306" y="128" width="22" height="44" rx="8" />
        <rect className="p-table" x="212" y="100" width="88" height="100" rx="10" />
        <rect className="p-paper" x="232" y="128" width="46" height="34" transform="rotate(-6 255 145)" />
        <circle className="p-person" cx="250" cy="72" r="18" /><circle className="p-person p-child" cx="326" cy="150" r="16" />
        <rect className="p-chair" x="442" y="262" width="22" height="48" rx="8" /><circle className="p-person" cx="430" cy="286" r="18" />
        <text x="250" y="42">Tutor</text><text x="388" y="142">Learner</text><text x="405" y="330">Parent or carer</text><text x="111" y="290">Bookshelves</text>
      </svg> : <svg viewBox="0 0 520 360" role="img" aria-label="A video lesson: a shared worked problem on screen with the tutor and learner">
        <rect className="p-room" x="12" y="12" width="496" height="336" /><rect className="p-table" x="34" y="34" width="340" height="260" />
        <text className="p-math" x="204" y="112">3(x − 4) = 2x + 5</text><text className="p-math" x="204" y="164">3x − 12 = 2x + 5</text><text className="p-math p-em" x="204" y="216">x = 17</text>
        <rect className="p-shelf" x="394" y="34" width="92" height="124" /><circle className="p-person" cx="440" cy="84" r="24" /><text x="440" y="142">Tutor</text>
        <rect className="p-shelf" x="394" y="170" width="92" height="124" /><circle className="p-person p-child" cx="440" cy="220" r="22" /><text x="440" y="278">Learner</text>
        <text x="204" y="326">Shared screen on Zoom</text>
      </svg>}
      <figcaption>Illustration, not a real venue or lesson.</figcaption>
    </figure>
  </div></section>;
}

const record: { title: string; rows: [string, string][] }[] = [
  { title: 'Your request', rows: [['Learner', 'Year 7'], ['Help with', 'Adding and comparing fractions'], ['Format', 'At a library']] },
  { title: 'Our conversation', rows: [['Programme', 'Early Intervention'], ['Availability', 'Tutor, location and fee discussed']] },
  { title: 'Proposal', rows: [['When', 'A weekday, 4:00 pm'], ['Tutor', 'Sample Tutor A'], ['Fee and terms', 'Stated in writing']] },
  { title: 'Confirmed', rows: [['Booked', 'After you accept'], ['Changes', 'How to ask is included']] },
];

function Journey() {
  const [step, setStep] = useState(0);
  return <section className="section journey" id="arranging" aria-labelledby="arranging-title"><div className="wrap">
    <h2 id="arranging-title">A request first. A booking only when you agree.</h2>
    <ol className="track" style={{ '--progress': step / 3 } as React.CSSProperties}>
      {arrangementSteps.map((item, index) => <li key={item.title} data-done={index <= step}>
        <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}><span>{index + 1}</span>{item.title}</button>
      </li>)}
    </ol>
    <div className="track-detail">
      <div key={step} aria-live="polite"><h3>{arrangementSteps[step].title}</h3><p>{arrangementSteps[step].text}</p>
        {step === 0 ? <a className="more" href={enquireLink()}>Try the request form</a> : step > 1 ? <a className="more" href={BASE + '/booking'}>See a sample proposal</a> : null}</div>
      <div className="sheet-record" data-confirmed={step === 3}>
        {record.slice(0, step + 1).map(part => <section key={part.title}><h4>{part.title}</h4><dl>{part.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>)}
        <p>Fictional example.</p>
      </div>
    </div>
  </div></section>;
}

const aims: { title: string; text: string; board: React.ReactNode }[] = [
  { title: 'Understanding before speed', text: 'Gaps in foundations are found and closed so later topics make sense.', board: <>
    <p className="board-q">Which is larger, 0.5 or 0.45?</p>
    <div className="board-compare"><span style={{ '--w': '50%' } as React.CSSProperties}>0.50</span><span style={{ '--w': '45%' } as React.CSSProperties}>0.45</span></div>
    <p>Fifty hundredths is more than forty-five hundredths. More digits doesn’t mean a bigger number.</p>
  </> },
  { title: 'Reasoning out loud', text: 'Learners explain each step, which shows what to teach next.', board: <>
    <p className="board-q">Solve 3x + 4 = 19</p>
    <ol className="board-steps"><li><b>3x = 15</b><span>I took 4 from both sides.</span></li><li><b>x = 5</b><span>I divided both sides by 3.</span></li><li><b>3 × 5 + 4 = 19</b><span>I checked it.</span></li></ol>
  </> },
  { title: 'Independence', text: 'Practice moves from worked examples to problems solved alone.', board: <>
    <p className="board-q">Find 10%, then build from it</p>
    <ol className="board-steps"><li><b>20% of 60 = 12</b><span>Worked together</span></li><li><b>30% of 40 = 3 × <i /></b><span>One step left to you</span></li><li><b>40% of 70 = <i /></b><span>On your own</span></li></ol>
  </> },
  { title: 'Clear next steps', text: 'Progress is shared with families, or directly with adult learners.', board: <>
    <p className="board-q">A sample lesson note</p>
    <dl className="board-note"><div><dt>Secure</dt><dd>Adding fractions with the same denominator</dd></div><div><dt>Practising</dt><dd>Finding a common denominator</dd></div><div><dt>Next</dt><dd>Subtracting mixed numbers</dd></div></dl>
    <p>Fictional example. Not a real learner.</p>
  </> },
];

function Aims() {
  const [aim, setAim] = useState(1);
  return <section className="section approach" aria-labelledby="approach-title"><div className="wrap approach-grid">
    <div>
      <h2 id="approach-title">What a lesson works towards</h2>
      <ul className="aims">{aims.map((item, index) => <li key={item.title} data-on={index === aim}>
        <button type="button" aria-pressed={index === aim} onClick={() => setAim(index)}><strong>{item.title}</strong><span>{item.text}</span></button>
      </li>)}</ul>
      <p className="tagline">Confident problem-solvers.</p>
    </div>
    <div className="board" aria-live="polite"><div key={aim}>{aims[aim].board}</div></div>
  </div></section>;
}

export function Home() {
  useEffect(() => { document.title = 'Trigon preview A2: maths tutoring in Victoria'; }, []);
  return <>
    <section className="hero"><div className="wrap">
      <div className="hero-head">
        <h1>Specialist maths tutoring for Victorian learners</h1>
        <p>From Year 3 to university, plus numeracy preparation for future teachers. Online or at your public library. <a href={BASE + '#teaching'}>See how we teach</a>.</p>
      </div>
      <Finder />
    </div></section>
    <section className="section teaching" id="teaching" aria-labelledby="teaching-title"><div className="wrap">
      <div className="section-head"><h2 id="teaching-title">We find the step that isn’t making sense</h2>
        <p>Then we explain why, practise it together and check you can do it alone. Try it.</p></div>
      <TeachingDemo />
    </div></section>
    <Aims />
    <Formats />
    <Journey />
    <section className="section safety" aria-labelledby="safety-title"><div className="wrap split">
      <h2 id="safety-title">Children are safe and listened to</h2>
      <div><p className="lead">{safetyStatement}</p><p>{safetyListening} If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</p>
        <p className="actions"><a className="more" href="/policies/child-safety">Read the child safety statement</a><a className="more" href="/policies/raise-a-concern">Raise a child safety concern</a></p></div>
    </div></section>
    <section className="section" aria-labelledby="faq-title"><div className="wrap split">
      <h2 id="faq-title">Questions before you ask</h2><Faq items={faqs} />
    </div></section>
    <section className="closing"><div className="wrap closing-grid">
      <div><h2>Tell us what you’re working on</h2><p>A request takes a few minutes. It doesn’t book or charge anything.</p><a className="btn btn-light" href={enquireLink()}>Enquire about classes</a></div>
      <div><h2>Teach with us</h2><p>Recruitment is handled separately from lesson requests.</p><a className="btn btn-outline-light" href="/careers">Explore careers</a></div>
    </div></section>
  </>;
}
