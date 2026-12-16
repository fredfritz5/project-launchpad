
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { acknowledgement, demoNotice, programmes } from './content';
import { emailIsFictional, programmeName, recordId, useDemo, type RequestInput } from './demo';
import { ButtonLink, PageHero, SafetyNote } from './public';
import type { Preference } from './workflow';

export const categories = ['School student', 'Home education', 'VCE', 'University', 'LANTITE', 'Adult learner'];
export const formats: Preference[] = ['Online', 'Library', 'Either'];
export const formatName = (format: string) => format === 'Library' ? 'Face to face at a library' : format;
const steps = ['Learning needs', 'Lesson preferences', 'Contact details'];
export const emptyRequest: RequestInput = {
  name: '', email: '', phone: '', category: '', year: '', subject: '', unit: '', programme: '',
  format: 'Either', suburb: '', timing: '', goals: '',
};

export function ProgrammeOptions({ includeAll = false }: { includeAll?: boolean }) {
  const { state } = useDemo();
  return <><option value="">Select a programme</option>{programmes.filter(p => includeAll || (state.programmes[p.slug].status === 'Published' && state.programmes[p.slug].availability !== 'Unavailable')).map(p =>
    <option key={p.slug} value={p.slug}>{p.title}</option>)}<option value="general">General Maths Tutoring</option><option value="unsure">Unsure</option></>;
}

export function Input({ label, name, type = 'text', required, value, hint }: {
  label: string; name: string; type?: string; required?: boolean; value?: string; hint?: string;
}) {
  return <label>{label}<input name={name} type={type} required={required} defaultValue={value} aria-describedby={hint ? name + '-hint' : undefined} />
    {hint && <small id={name + '-hint'}>{hint}</small>}</label>;
}
export function readForm(event: FormEvent<HTMLFormElement>) {
  const form = new FormData(event.currentTarget);
  return (key: string) => String(form.get(key) ?? '').trim();
}
function FormLayout({ title, intro, children, side }: { title: string; intro: string; children: ReactNode; side: ReactNode }) {
  return <><PageHero title={title} intro={intro} /><section className="section wrap page-layout">
    <div><p className="note">{demoNotice} Enter a sample address such as <strong>learner@example.test</strong>.</p><div className="panel">{children}</div></div>
    <aside>{side}</aside>
  </section></>;
}
function Privacy() {
  return <p><small>Trigon uses these details to respond to your enquiry or expression of interest. Read the <a href="/policies/privacy">Privacy Policy</a>.</small></p>;
}
export function RequestForm({ search, go }: { search: string; go: (path: string) => void }) {
  const { state, addRequest } = useDemo();
  const selection = new URLSearchParams(search).get('programme') ?? '';
  const available = state.programmes[selection];
  const [data, setData] = useState({ ...emptyRequest, programme: available?.status === 'Published' && available.availability !== 'Unavailable' ? selection : '' });
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const change = <K extends keyof RequestInput>(key: K, value: RequestInput[K]) => setData(current => ({ ...current, [key]: value }));
  const move = (target: number) => {
    setError('');
    setStep(target);
    requestAnimationFrame(() => heading.current?.focus());
  };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 2) {
      move(step + 1);
      return;
    }
    if (!data.name.trim()) { setError('Enter a name.'); return; }
    if (!emailIsFictional(data.email)) { setError('Use a fictional example address such as learner@example.test.'); return; }
    const id = recordId('R');
    addRequest(id, { ...data, name: data.name.trim(), email: data.email.trim(),
      year: ['School student', 'Home education'].includes(data.category) ? data.year : '',
      subject: data.category === 'VCE' ? data.subject : '',
      unit: ['VCE', 'University'].includes(data.category) ? data.unit : '',
      suburb: data.format === 'Online' ? '' : data.suburb });
    go('/enquire/confirmation?reference=' + id);
  }
  return <FormLayout title="Request tutoring" intro="Tell us what maths support you or your child needs. Trigon discusses suitable options, availability and fees before any lesson is confirmed."
    side={<div className="panel"><h2>What happens next?</h2><p>Trigon reviews your learning needs and discusses possible arrangements with you. A booking is confirmed separately.</p>{data.programme && <p><strong>Programme</strong><br />{programmeName(data.programme)}</p>}</div>}>
    <ol className="form-step" aria-label="Enquiry progress">{steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>{index + 1}. {label}</li>)}</ol>
    <h2 className="form-title" tabIndex={-1} ref={heading}>{steps[step]}</h2>
    <form onSubmit={submit}>
      {step === 0 && <>
        <label>Learner category<select value={data.category} required onChange={e => change('category', e.target.value)}><option value="">Select a learner category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        {['School student', 'Home education'].includes(data.category) && <label>School year {data.category === 'Home education' && '(if applicable)'}<select required={data.category === 'School student'} value={data.year} onChange={e => change('year', e.target.value)}><option value="">Select a year</option>{Array.from({ length: 10 }, (_, i) => i + 3).map(year => <option value={year} key={year}>Year {year}</option>)}</select></label>}
        {data.category === 'VCE' && <div className="columns"><label>VCE subject<select value={data.subject} onChange={e => change('subject', e.target.value)}><option value="">Select a subject</option><option>General Mathematics</option><option>Mathematical Methods</option><option>Specialist Mathematics</option></select></label>
          <label>VCE unit<input value={data.unit} onChange={e => change('unit', e.target.value)} /></label></div>}
        {data.category === 'University' && <label>University unit or topic<input value={data.unit} onChange={e => change('unit', e.target.value)} /></label>}
        {data.category === 'LANTITE' && <p className="note">Trigon provides preparation for the numeracy component.</p>}
        <label>Programme<select value={data.programme} required onChange={e => change('programme', e.target.value)}><ProgrammeOptions /></select></label>
        <label>Learning goals or questions (optional)<textarea value={data.goals} maxLength={1000} onChange={e => change('goals', e.target.value)} /><small>Leave out school reports, medical details and other sensitive records.</small></label>
      </>}
      {step === 1 && <>
        <label>Preferred lesson format<select value={data.format} onChange={e => change('format', e.target.value as Preference)}>{formats.map(format => <option key={format} value={format}>{formatName(format)}</option>)}</select></label>
        {data.format !== 'Online' && <><label>Preferred Victorian suburb (optional)<input value={data.suburb} onChange={e => change('suburb', e.target.value)} /></label><SafetyNote /></>}
        <label>Preferred days or times (optional)<input value={data.timing} onChange={e => change('timing', e.target.value)} /></label>
      </>}
      {step === 2 && <>
        <label>Parent, carer or adult learner name<input required value={data.name} onChange={e => change('name', e.target.value)} /></label>
        <label>Email address<input required type="email" value={data.email} onChange={e => change('email', e.target.value)} /><small>Use an example address for the preview.</small></label>
        <label>Telephone (optional)<input type="tel" value={data.phone} onChange={e => change('phone', e.target.value)} /></label>
        <Privacy />
      </>}
      {error && <p className="note" role="alert">{error}</p>}
      <div className="actions"><button type="submit" className="button">{step === 2 ? 'Send enquiry (simulation)' : 'Continue'}</button>
        {step > 0 && <button type="button" className="button outline" onClick={() => move(step - 1)}>Back</button>}</div>
    </form>
  </FormLayout>;
}
export function InterestForm({ search, go }: { search: string; go: (path: string) => void }) {
  const { addInterest, state } = useDemo();
  const [error, setError] = useState('');
  const [format, setFormat] = useState<Preference>('Either');
  const vacancy = state.vacancies.find(v => v.id === new URLSearchParams(search).get('vacancy') && v.status === 'Published');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const get = readForm(event);
    if (!['name', 'topics', 'experience', 'availability'].every(key => get(key))) { setError('Complete the required details.'); return; }
    if (!emailIsFictional(get('email'))) { setError('Use a fictional example address such as educator@example.test.'); return; }
    const id = recordId('E');
    addInterest({ id, name: get('name'), email: get('email'), phone: get('phone'), topics: get('topics'), format,
      suburbs: format === 'Online' ? '' : get('suburbs'), availability: get('availability'), experience: get('experience'),
      permission: get('permission') === 'on', vacancy: vacancy?.id ?? '', status: 'New', notes: '' });
    go('/careers/confirmation?reference=' + id);
  }
  return <FormLayout title="Tutor expression of interest" intro={vacancy ? 'Preview an application for ' + vacancy.title + '.' : 'Tell us about the maths topics you teach, your relevant experience and your availability.'}
    side={<p>Screening documents are handled separately through the approved recruitment process. Leave identity or screening details out of this form.</p>}>
    <form onSubmit={submit}><div className="columns"><Input label="Name" name="name" required /><Input label="Email" name="email" type="email" required /></div>
      <Input label="Phone (optional)" name="phone" type="tel" /><Input label="Mathematics levels and topics" name="topics" required />
      <label>Preferred teaching format<select value={format} onChange={e => setFormat(e.target.value as Preference)}>{formats.map(item => <option key={item} value={item}>{formatName(item)}</option>)}</select></label>
      {format !== 'Online' && <Input label="Relevant Victorian suburbs (optional)" name="suburbs" />}
      <Input label="Availability" name="availability" required /><label>Relevant experience<textarea name="experience" required maxLength={1500} /></label>
      <label className="check"><input type="checkbox" name="permission" required /> I give permission for Trigon to contact me about tutoring opportunities.</label>
      <Privacy />{error && <p className="note" role="alert">{error}</p>}<div><button className="button">Send expression of interest (simulation)</button></div>
    </form></FormLayout>;
}
export function Confirmation({ recruitment, search }: { recruitment?: boolean; search: string }) {
  const { state } = useDemo();
  const id = new URLSearchParams(search).get('reference');
  const exists = (recruitment ? state.interests : state.requests).some(record => record.id === id);
  return <><PageHero title={exists ? 'Simulation complete' : 'Acknowledgement preview'} intro={recruitment ? 'Tutor expression of interest' : 'Tutoring enquiry'} />
    <section className="section wrap narrow"><div className="panel"><p className="status" data-tone="review">Prototype only</p>
      <h2>{exists ? 'Your sample record is ready' : 'Sample response'}</h2>
      <p>{exists ? 'Your fictional details are available in this tab’s administrative prototype until the page is refreshed.' : 'Submit a sample form to see a reference and review its record in the prototype.'}</p>
      <p><strong>Proposed acknowledgement</strong><br />{recruitment ? 'Thanks for your expression of interest in tutoring with Trigon.' : acknowledgement}</p>
      {exists && <p>Sample reference <strong>{id}</strong></p>}
      <div className="actions"><ButtonLink href={recruitment ? '/careers' : '/programmes'}>Continue browsing</ButtonLink>
        {exists && <ButtonLink href={'/admin/' + (recruitment ? 'recruitment/' : 'enquiries/') + id} outline>Open sample record</ButtonLink>}</div>
    </div></section></>;
}
