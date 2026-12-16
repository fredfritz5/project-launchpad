import { useEffect, useState } from 'react';
import { Formats } from './home';
import { BASE, enquireLink, programmeBySlug, programmeLink, summaries } from './data';
import { Figure, figureForProgramme } from './figures';
import { Faq } from './ui';

const facts: Record<string, { who: string; lede: string }> = {
  'homeschooling-maths': { who: 'Victorian home-educating families', lede: 'Maths taught as its own subject, around your child’s goals' },
  'early-intervention': { who: 'Students from Year 3', lede: 'Find the gap underneath the topic that’s going wrong' },
  'naplan-numeracy': { who: 'Years 3, 5, 7 and 9', lede: 'Strengthen the maths behind the questions' },
  'selective-entry': { who: 'Year 8, seeking Year 9 entry in Victoria', lede: 'Reasoning with problems you haven’t seen before' },
  'vce-maths': { who: 'VCE students', lede: 'Bring the topic, question or list you’re stuck on' },
  'university-maths': { who: 'University students', lede: 'Understand the methods behind your unit’s problems' },
  'lantite-numeracy': { who: 'Initial teacher education students', lede: 'Prepare for the numeracy component' },
};

const boundaryQuestion: Record<string, string> = {
  'homeschooling-maths': 'Who is responsible for registration and VRQA documents?',
  'early-intervention': 'Is this a diagnosis or therapy?',
  'naplan-numeracy': 'Does it cover the literacy tests?',
  'selective-entry': 'Does preparation affect admission?',
  'vce-maths': 'Which VCE subjects can I ask about?',
  'university-maths': 'What if my topic isn’t listed?',
  'lantite-numeracy': 'Does it cover LANTITE literacy?',
};

const related: Record<string, string[]> = {
  'homeschooling-maths': ['early-intervention', 'naplan-numeracy'],
  'early-intervention': ['naplan-numeracy', 'homeschooling-maths'],
  'naplan-numeracy': ['early-intervention', 'selective-entry'],
  'selective-entry': ['early-intervention', 'naplan-numeracy'],
  'vce-maths': ['university-maths', 'early-intervention'],
  'university-maths': ['vce-maths', 'lantite-numeracy'],
  'lantite-numeracy': ['university-maths', 'vce-maths'],
};

interface Example { question: string; steps: string[] }
const options: Record<string, { label: string; values: string[] }> = {
  'vce-maths': { label: 'VCE subject', values: ['General Mathematics', 'Mathematical Methods', 'Specialist Mathematics'] },
  'university-maths': { label: 'University maths area', values: ['Calculus', 'Linear algebra'] },
  'naplan-numeracy': { label: 'NAPLAN year', values: ['Year 3', 'Year 5', 'Year 7', 'Year 9'] },
};
/** Keyed by the chosen option, or by programme where there is no choice to make. Check the arithmetic before editing. */
const examples: Record<string, Example> = {
  'General Mathematics': { question: '$1000 earns 5% a year, compounding. What is it worth after 2 years?', steps: ['Each year multiplies the value by 1.05.', 'After 1 year: 1000 × 1.05 = $1050', 'After 2 years: 1050 × 1.05 = $1102.50'] },
  'Mathematical Methods': { question: 'Where is f(x) = x² − 4x at its minimum?', steps: ['Differentiate: f′(x) = 2x − 4', 'Set the gradient to zero: 2x − 4 = 0, so x = 2', 'f(2) = −4, so the minimum is at (2, −4)'] },
  'Specialist Mathematics': { question: 'Simplify (2 + i)(2 − i)', steps: ['Expand: 4 − 2i + 2i − i²', 'The middle terms cancel, and i² = −1', 'So the product is 4 + 1 = 5'] },
  'Calculus': { question: 'Find the area under y = 2x from 0 to 3', steps: ['An antiderivative of 2x is x²', 'Evaluate at the ends: 3² − 0²', 'The area is 9, matching the triangle ½ × 3 × 6'] },
  'Linear algebra': { question: 'Solve x + y = 5 and x − y = 1', steps: ['Add the equations: 2x = 6', 'So x = 3', 'Substitute back: y = 2. Check: 3 − 2 = 1'] },
  'Year 3': { question: '47 + 38', steps: ['Add 30 to 47: 77', 'Add the remaining 8', '77 + 8 = 85'] },
  'Year 5': { question: 'What is three quarters of 24?', steps: ['One quarter of 24 is 6', 'Three quarters is three lots of 6', 'So the answer is 18'] },
  'Year 7': { question: 'What is 25% of 80?', steps: ['25% is one quarter', 'Halve 80, then halve again', '80, 40, 20. The answer is 20'] },
  'Year 9': { question: 'Solve 2(x + 3) = 14', steps: ['Divide both sides by 2: x + 3 = 7', 'Subtract 3: x = 4', 'Check: 2 × (4 + 3) = 14'] },
  'homeschooling-maths': { question: 'How many square metres is a room 6 m by 4 m?', steps: ['Picture 4 rows of 1 m squares', 'Each row holds 6 squares', '4 × 6 = 24 square metres'] },
  'early-intervention': { question: '52 − 27', steps: ['There are not enough ones: 2 is less than 7', 'Rename 52 as 4 tens and 12 ones', '4 tens − 2 tens and 12 − 7 gives 25'] },
  'selective-entry': { question: 'What comes next: 1, 3, 6, 10, …?', steps: ['Look at the gaps: 2, 3, 4', 'The next gap should be 5', '10 + 5 = 15'] },
  'lantite-numeracy': { question: 'An $80 item has 15% off. What do you pay?', steps: ['10% of $80 is $8, and 5% is $4', 'The discount is $12', 'You pay $80 − $12 = $68'] },
};

function Worked({ example }: { example: Example }) {
  const [shown, setShown] = useState(0);
  const done = shown === example.steps.length;
  return <div className="worked">
    <p className="worked-q">{example.question}</p>
    <ol aria-live="polite">{example.steps.slice(0, shown).map(step => <li key={step}>{step}</li>)}</ol>
    <button type="button" className="btn btn-outline" onClick={() => setShown(done ? 0 : shown + 1)}>{done ? 'Hide the working' : shown ? 'Next step' : 'Show the first step'}</button>
    <p className="worked-note">Illustrative example, not an assessment.</p>
  </div>;
}

const initialChoice = (slug: string, year: string) => {
  if (slug === 'naplan-numeracy') return ['3', '5', '7', '9'].includes(year) ? 'Year ' + year : 'Year 5';
  return { 'vce-maths': 'Mathematical Methods', 'university-maths': 'Calculus' }[slug] ?? '';
};

function Explorer({ slug, year, enquire, support }: { slug: string; year: string; enquire: (choice: string) => string; support: string[] }) {
  const [value, setValue] = useState(initialChoice(slug, year));
  const choice = options[slug];
  return <section className="section programme-section" id="work"><div className="wrap explorer">
    <div>
      <h2>What we work on</h2>
      {choice && <div className="chips" role="group" aria-label={choice.label}>{choice.values.map(option => <button key={option} type="button" aria-pressed={value === option} onClick={() => setValue(option)}>{option}</button>)}</div>}
      <ul className="support">{support.map(text => <li key={text}>{text}</li>)}</ul>
      <a className="btn btn-primary" href={enquire(value)}>{value ? 'Enquire about ' + value : slug === 'selective-entry' ? 'Ask about availability' : 'Ask about lessons'}</a>
    </div>
    <Worked key={value || slug} example={examples[value || slug]} />
  </div></section>;
}

export function ProgrammeDetail({ slug, params, main, image }: {
  slug: string; params: URLSearchParams; main?: { intro: string; cta: string; listings: ReadonlySet<string> }; image?: React.ReactNode;
}) {
  const item = programmeBySlug(slug)!;
  const base = main ? '' : BASE;
  const unavailable = item.review && !main;
  const toEnquiry = (context: Parameters<typeof enquireLink>[0]) => enquireLink(context, base);
  const [section, setSection] = useState('work');
  const context = { learner: params.get('learner') ?? undefined, year: params.get('year') ?? undefined };
  const enquire = toEnquiry({ ...context, programme: unavailable ? 'unsure' : slug });
  const sections = [['work', 'What we work on'], ['formats', 'Lesson formats'], ['questions', 'Questions']];
  useEffect(() => {
    if (!main) document.title = 'Trigon preview A2: ' + item.title;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setSection(entry.target.id); }), { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.programme-section').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [item.title, main]);
  return <>
    <section className="p-hero"><div className="wrap">
      <nav aria-label="Breadcrumb"><ol className="crumbs"><li><a href={base || "/"}>Home</a></li><li><a href={main ? '/programmes' : BASE + '#finder'}>Programmes</a></li><li aria-current="page">{item.title}</li></ol></nav>
      <div className="p-hero-grid">
        <div>
          <h1>{item.title}</h1>
          <p className="p-lede">{facts[slug].lede}</p>
          <p>{main?.intro ?? item.intro}</p>
          <dl className="p-facts">
            <div><dt>For</dt><dd>{facts[slug].who}</dd></div>
            <div><dt>Format</dt><dd>Online or at a public library</dd></div>
            <div><dt>Availability</dt><dd>{unavailable ? 'Being confirmed. Not yet open for enrolment.' : 'Ask about tutor, level and location'}</dd></div>
          </dl>
          <a className="btn btn-primary" href={enquire}>{unavailable ? 'Ask about availability' : main?.cta ?? item.cta}</a>
        </div>
        <div className={image ? "p-photo" : "p-figure"}>{image ?? <Figure kind={figureForProgramme[slug]} />}</div>
      </div>
    </div></section>
    <nav className="subnav" aria-label="On this page"><div className="wrap">{sections.map(([id, label]) => <a key={id} href={'#' + id} aria-current={section === id ? 'true' : undefined}>{label}</a>)}</div></nav>
    <Explorer slug={slug} year={context.year ?? ''} support={item.support} enquire={choice => {
      if (slug === 'vce-maths') return toEnquiry({ learner: 'vce', programme: slug, subject: choice });
      if (slug === 'university-maths') return toEnquiry({ learner: 'uni', programme: slug, unit: choice });
      if (slug === 'naplan-numeracy') return toEnquiry({ learner: Number(choice.slice(5)) < 7 ? 'primary' : 'secondary', year: choice.slice(5), programme: slug });
      return enquire;
    }} />
    <Formats className="programme-section" />
    <section className="section programme-section" id="questions"><div className="wrap split">
      <h2>Questions</h2>
      <div><Faq items={[
        { question: boundaryQuestion[slug], answer: item.boundary },
        { question: 'Does sending an enquiry book a lesson?', answer: 'No. We discuss availability, fees and arrangements with you, and a booking is confirmed separately.' },
        ...(slug === 'vce-maths' ? [{ question: 'Is calculator or software use covered?', answer: 'Practice includes using approved technology where it is relevant to your course.' }] : []),
      ]} />
      {item.resource && <p><a className="more" href={item.resource.url}>{item.resource.title} (external site)</a></p>}</div>
    </div></section>
    <section className="section related"><div className="wrap">
      <h2>You might also look at</h2>
      <ul>{related[slug].filter(other => !main || main.listings.has(other)).map(other => <li key={other}><a href={programmeLink(other, {}, base)}><Figure kind={figureForProgramme[other]} decorative />
        <span><strong>{programmeBySlug(other)!.title}</strong>{summaries[other]}</span></a></li>)}</ul>
    </div></section>
  </>;
}
