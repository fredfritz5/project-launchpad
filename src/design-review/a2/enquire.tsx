import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { acknowledgement, demoNotice } from '../../content';
import { emailIsFictional, programmeName, recordId, type RequestInput } from '../../demo';
import { libraryRule } from '../shared';
import { BASE, learners, programmeBySlug, recommend, type LearnerId } from './data';

const steps = ['Learner', 'Learning', 'Lessons', 'Contact', 'Check'];
const headings = ['Who are the lessons for?', 'What would you like to work on?', 'How and when?', 'How can we reach you?', 'Check your request'];
const days = ['Weekdays after school', 'Weekday daytime', 'Weekday evenings', 'Weekends'];
const choices = learners.filter(item => item.id !== 'tutor');
const learnerForProgramme: Partial<Record<string, LearnerId>> = { 'vce-maths': 'vce', 'university-maths': 'uni', 'lantite-numeracy': 'teacher', 'homeschooling-maths': 'home', 'selective-entry': 'secondary' };

/** The same year rules as the homepage finder, without programmes still under review. */
function programmeOptions(learner: LearnerId | '', year: string) {
  const open = ['homeschooling-maths', 'early-intervention', 'naplan-numeracy', 'vce-maths', 'university-maths', 'lantite-numeracy'];
  const matched = learner && learner !== 'unsure' ? recommend(learner, Number(year) || undefined).slugs.filter(slug => open.includes(slug)) : open;
  // A home-education year equivalent does not change which programmes apply.
  return [...matched, 'general', 'unsure'];
}

type Errors = Partial<Record<keyof RequestInput | 'learner', string>>;
type ControlProps = { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string };

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: (props: ControlProps) => ReactNode }) {
  const describedBy = [error && id + '-error', hint && id + '-hint'].filter(Boolean).join(' ') || undefined;
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
    {hint && <p className="field-hint" id={id + '-hint'}>{hint}</p>}
    {error && <p className="field-error" id={id + '-error'}>{error}</p>}
  </div>;
}

export function Enquiry({ params, allowed, onComplete }: {
  params: URLSearchParams;
  allowed?: ReadonlySet<string>;
  onComplete?: (request: RequestInput) => void;
}) {
  const options = (learner: LearnerId | '', year: string) => {
    const available = allowed && allowed.has('selective-entry') && learner === 'secondary' && Number(year) === 8
      ? [...programmeOptions(learner, year), 'selective-entry'] : programmeOptions(learner, year);
    return available.filter(slug => !allowed || allowed.has(slug) || slug === 'general' || slug === 'unsure');
  };
  const wanted = params.get('programme') ?? '';
  const initialYear = params.get('year') ?? (wanted === 'selective-entry' && allowed?.has(wanted) ? '8' : '');
  const guessed: LearnerId | '' = choices.find(item => item.id === params.get('learner'))?.id ?? learnerForProgramme[wanted] ?? '';
  const [learner, setLearner] = useState<LearnerId | ''>(guessed);
  const [data, setData] = useState<RequestInput>(() => ({
    name: '', email: '', phone: '', category: learners.find(item => item.id === guessed)?.category ?? '',
    year: initialYear, subject: params.get('subject') ?? '', unit: params.get('unit') ?? '',
    programme: options(guessed, initialYear).includes(wanted) ? wanted : '', format: 'Either', suburb: '', timing: '', goals: '',
  }));
  const [step, setStep] = useState(guessed ? 1 : 0);
  const [reached, setReached] = useState(guessed ? 1 : 0);
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const chosen = learners.find(item => item.id === learner);
  useEffect(() => { if (!onComplete) document.title = 'Trigon preview A2: enquire about classes'; }, [onComplete]);
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [step, reference]);
  const set = <K extends keyof RequestInput>(key: K, value: RequestInput[K]) => {
    setData(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  function check(at: number): Errors {
    const found: Errors = {};
    if (at === 0 && !learner) found.learner = 'Choose who the lessons are for.';
    if (at === 1) {
      if (chosen?.years && !chosen.years.includes(Number(data.year))) found.year = 'Choose the school year.';
      if (!options(learner, data.year).includes(data.programme)) found.programme = 'Choose a programme, or “Unsure”.';
    }
    if (at === 3) {
      if (!data.name.trim()) found.name = 'Enter a name so we know who to reply to.';
      if (!emailIsFictional(data.email.trim())) found.email = 'Use a fictional example address such as learner@example.test.';
    }
    return found;
  }
  function go(to: number) { moved.current = true; setErrors({}); setStep(to); setReached(current => Math.max(current, to)); }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = check(step);
    if (Object.keys(found).length) {
      setErrors(found);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], .choice-grid[data-error="true"] input')?.focus());
      return;
    }
    if (step < 4) { go(step + 1); return; }
    // An earlier step may have changed what a later one needs, so check them all again before sending.
    const bad = [0, 1, 3].find(at => Object.keys(check(at)).length);
    if (bad !== undefined) { go(bad); setErrors(check(bad)); return; }
    if (onComplete) {
      onComplete({ ...data, name: data.name.trim(), email: data.email.trim(),
        category: data.category || 'Unsure', year: chosen?.years || learner === 'home' ? data.year : '',
        subject: learner === 'vce' ? data.subject : '', unit: learner === 'vce' || learner === 'uni' ? data.unit : '',
        suburb: data.format === 'Online' ? '' : data.suburb });
      return;
    }
    moved.current = true;
    setReference(recordId('R'));
  }
  function pickLearner(next: LearnerId) {
    const item = learners.find(l => l.id === next)!;
    setLearner(next);
    setErrors({});
    setData(current => {
      const year = item.years?.includes(Number(current.year)) ? current.year : '';
      return { ...current, category: item.category, year, programme: options(next, year).includes(current.programme) ? current.programme : '' };
    });
  }
  function pickYear(year: string) {
    set('year', year);
    setData(current => options(learner, year).includes(current.programme) ? current : { ...current, programme: '' });
  }
  const toggleDay = (day: string) => {
    const picked = data.timing ? data.timing.split(', ') : [];
    set('timing', (picked.includes(day) ? picked.filter(d => d !== day) : [...picked, day]).join(', '));
  };
  const summary: [string, string, number][] = [
    ['Lessons for', chosen ? chosen.label : '', 0],
    ['School year', (chosen?.years || learner === 'home') && data.year ? 'Year ' + data.year : '', 1],
    ['Programme', data.programme ? programmeName(data.programme) : '', 1],
    ['Subject or unit', [learner === 'vce' ? data.subject : '', learner === 'vce' || learner === 'uni' ? data.unit : ''].filter(Boolean).join(', '), 1],
    ['Goals', data.goals, 1],
    ['Format', reached >= 2 ? data.format === 'Library' ? 'At a public library' : data.format === 'Either' ? 'Online or library' : 'Online' : '', 2],
    ['Suburb', data.format === 'Online' ? '' : data.suburb, 2],
    ['Days and times', data.timing, 2],
    ['Name', data.name, 3], ['Email', data.email, 3], ['Phone', data.phone, 3],
  ];
  const filled = summary.filter(([, value]) => value);

  if (reference) return <section className="section wrap done">
    <div className="done-mark" aria-hidden="true"><svg viewBox="0 0 80 72"><path pathLength="1" d="M40 4 L76 66 H4 Z" /><path pathLength="1" d="M26 46 L37 56 L56 34" /></svg></div>
    <h1 ref={heading} tabIndex={-1}>Request preview complete</h1>
    <figure className="ack"><figcaption>Message the customer will see</figcaption><p className="lead">{acknowledgement}</p></figure>
    <p>Simulated reference <strong>{reference}</strong>. Nothing was sent or stored, and no lesson is booked.</p>
    <ol className="process"><li>Trigon reviews the request and contacts you.</li><li>If it fits, you receive a proposal with tutor, time, fee and terms.</li><li>The lesson is booked only after you accept and Trigon confirms.</li></ol>
    <p className="actions"><a className="btn btn-primary" href={BASE + '/booking'}>See a sample proposal</a><a className="btn btn-outline" href={BASE}>Back to the preview home</a></p>
  </section>;

  return <section className="consult"><div className="wrap consult-grid">
    <div>
      <h1>{onComplete ? 'Request tutoring' : 'Let’s work out what you need'}</h1>
      <p className="consult-intro">Five short steps. This asks for a conversation; it doesn’t book a lesson. {demoNotice}</p>
      <ol className="progress" aria-label="Progress">{steps.map((label, index) => <li key={label} data-state={index === step ? 'current' : index < step ? 'done' : 'todo'}>
        <button type="button" disabled={index > reached} aria-current={index === step ? 'step' : undefined} onClick={() => go(index)}><span>{index + 1}</span>{label}</button>
      </li>)}</ol>
      <form onSubmit={submit} noValidate>
        <div className="step" key={step}>
          <h2 ref={heading} tabIndex={-1}>{headings[step]}</h2>
          {Object.values(errors).some(Boolean) && <p className="error-summary" role="alert">{Object.values(errors).filter(Boolean).join(' ')}</p>}
          {step === 0 && <fieldset className="choice-grid" data-error={!!errors.learner}><legend className="sr-only">Learner</legend>
            {choices.filter(item => onComplete || item.id !== 'adult').map(item => <label key={item.id} data-on={learner === item.id}><input type="radio" name="learner" checked={learner === item.id} onChange={() => pickLearner(item.id)} /><span><strong>{item.label}</strong><small>{item.hint}</small></span></label>)}
          </fieldset>}
          {step === 1 && <>
            {chosen?.years && <Field id="year" label="School year" error={errors.year}>{props => <select {...props} value={data.year} onChange={e => pickYear(e.target.value)}><option value="">Choose a year</option>{chosen.years!.map(y => <option key={y} value={y}>Year {y}</option>)}</select>}</Field>}
            {learner === 'home' && <Field id="year" label="School year equivalent (optional)">{props => <select {...props} value={data.year} onChange={e => set('year', e.target.value)}><option value="">Not sure or not applicable</option>{[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(y => <option key={y} value={y}>Year {y}</option>)}</select>}</Field>}
            <Field id="programme" label="Programme" error={errors.programme}>{props => <select {...props} value={data.programme} onChange={e => set('programme', e.target.value)}><option value="">Choose a programme</option>{options(learner, data.year).map(slug => <option key={slug} value={slug}>{programmeBySlug(slug)?.title ?? programmeName(slug)}</option>)}</select>}</Field>
            {learner === 'vce' && <div className="two"><Field id="subject" label="VCE subject (optional)">{props => <select {...props} value={data.subject} onChange={e => set('subject', e.target.value)}><option value="">Not sure</option><option>General Mathematics</option><option>Mathematical Methods</option><option>Specialist Mathematics</option></select>}</Field>
              <Field id="unit" label="VCE unit (optional)">{props => <input {...props} value={data.unit} onChange={e => set('unit', e.target.value)} />}</Field></div>}
            {learner === 'uni' && <Field id="unit" label="University unit or topic (optional)">{props => <input {...props} value={data.unit} onChange={e => set('unit', e.target.value)} />}</Field>}
            {learner === 'teacher' && <p className="aside-note">Preparation covers the numeracy component of LANTITE.</p>}
            <Field id="goals" label="What would help most? (optional)" hint="A sentence is plenty. Please leave out school reports, medical details and other sensitive records.">{props => <textarea {...props} maxLength={1000} value={data.goals} onChange={e => set('goals', e.target.value)} />}</Field>
          </>}
          {step === 2 && <>
            <fieldset className="choice-grid three"><legend>Lesson format</legend>{(['Online', 'Library', 'Either'] as const).map(f => <label key={f} data-on={data.format === f}><input type="radio" name="format" checked={data.format === f} onChange={() => set('format', f)} /><span><strong>{f === 'Library' ? 'At a public library' : f === 'Either' ? 'Either is fine' : 'Online'}</strong><small>{f === 'Online' ? 'Zoom' : f === 'Library' ? 'Face to face' : 'Tell us what’s possible'}</small></span></label>)}</fieldset>
            <div className="reveal" data-open={data.format !== 'Online'}><div>
              {data.format !== 'Online' && <><Field id="suburb" label="Preferred Victorian suburb (optional)">{props => <input {...props} value={data.suburb} onChange={e => set('suburb', e.target.value)} />}</Field>
                <p className="aside-note"><strong>Library lessons for children.</strong> {libraryRule}</p></>}
            </div></div>
            <fieldset className="chips"><legend>Preferred days or times (optional)</legend>{days.map(day => <button key={day} type="button" aria-pressed={data.timing.split(', ').includes(day)} onClick={() => toggleDay(day)}>{day}</button>)}</fieldset>
          </>}
          {step === 3 && <>
            <Field id="name" label="Parent, carer or adult learner name" error={errors.name}>{props => <input {...props} autoComplete="off" value={data.name} onChange={e => set('name', e.target.value)} />}</Field>
            <Field id="email" label="Email address" error={errors.email} hint="Use an example address in this preview.">{props => <input {...props} type="email" autoComplete="off" value={data.email} onChange={e => set('email', e.target.value)} />}</Field>
            <Field id="phone" label="Telephone (optional)">{props => <input {...props} type="tel" autoComplete="off" value={data.phone} onChange={e => set('phone', e.target.value)} />}</Field>
          </>}
          {step === 4 && <>
            <dl className="review-list">{filled.map(([label, value, at]) => <div key={label}><dt>{label}</dt><dd>{value}</dd><dd><button type="button" className="more" onClick={() => go(at)}>Change<span className="sr-only"> {label.toLowerCase()}</span></button></dd></div>)}</dl>
            <p>Trigon uses these details to respond to your enquiry. Read the <a href="/policies/privacy">Privacy Policy</a>.</p>
          </>}
        </div>
        <div className="step-actions">
          {step > 0 && <button type="button" className="btn btn-outline" onClick={() => go(step - 1)}>Back</button>}
          <button type="submit" className="btn btn-primary">{step === 4 ? 'Send enquiry (simulation)' : 'Continue'}</button>
        </div>
      </form>
    </div>
    <aside className="sofar" aria-label="Your request so far">
      <details open>
        <summary><h2>Your request so far</h2></summary>
        {filled.length ? <dl>{filled.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p>Your choices appear here as you go.</p>}
      </details>
    </aside>
  </div></section>;
}
