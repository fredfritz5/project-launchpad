
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { acknowledgement, demoNotice, programmes } from './content';
import { emailIsFictional, recordId, useDemo, type Interest, type RequestInput } from './demo';
import { ButtonLink, PageHero } from './public';
import type { Preference } from './workflow';

export const categories = ['School student', 'Home education', 'VCE', 'University', 'LANTITE', 'Adult learner'];
export const formats: Preference[] = ['Online', 'Library', 'Either'];
export const formatName = (format: string) => format === 'Library' ? 'Face to face at a library' : format;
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
export function InterestForm({ search, go }: { search: string; go: (path: string) => void }) {
  const { addInterest, state } = useDemo();
  const [error, setError] = useState('');
  const [format, setFormat] = useState<Preference>('Either');
  const [draft, setDraft] = useState<Omit<Interest, 'id'> | null>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const firstField = useRef<HTMLDivElement>(null);
  const vacancy = state.vacancies.find(v => v.id === new URLSearchParams(search).get('vacancy') && v.status === 'Published');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const get = readForm(event);
    if (!['name', 'topics', 'experience', 'availability'].every(key => get(key))) { setError('Complete the required details.'); return; }
    if (!emailIsFictional(get('email'))) { setError('Use a fictional example address such as educator@example.test.'); return; }
    setDraft({ name: get('name'), email: get('email'), phone: get('phone'), topics: get('topics'), format,
      suburbs: format === 'Online' ? '' : get('suburbs'), availability: get('availability'), experience: get('experience'),
      permission: get('permission') === 'on', vacancy: vacancy?.id ?? '', status: 'New', notes: '' });
    setError('');
    requestAnimationFrame(() => reviewHeading.current?.focus());
  }
  function send() {
    if (!draft) return;
    const id = recordId('E');
    addInterest({ ...draft, id });
    go('/careers/confirmation?reference=' + id);
  }
  return <FormLayout title="Tutor expression of interest" intro={vacancy ? 'Preview an application for ' + vacancy.title + '.' : 'Tell us about the maths topics you teach, your relevant experience and your availability.'}
    side={<p>Screening documents are handled separately through the approved recruitment process. Leave identity or screening details out of this form.</p>}>
    <form onSubmit={submit} hidden={!!draft}><div className="columns" ref={firstField}><Input label="Name" name="name" required /><Input label="Email" name="email" type="email" required /></div>
      <Input label="Phone (optional)" name="phone" type="tel" /><Input label="Mathematics levels and topics" name="topics" required />
      <label>Preferred teaching format<select value={format} onChange={e => setFormat(e.target.value as Preference)}>{formats.map(item => <option key={item} value={item}>{formatName(item)}</option>)}</select></label>
      {format !== 'Online' && <Input label="Relevant Victorian suburbs (optional)" name="suburbs" />}
      <Input label="Availability" name="availability" required /><label>Relevant experience<textarea name="experience" required maxLength={1500} /></label>
      <label className="check"><input type="checkbox" name="permission" required /> I give permission for Trigon to contact me about tutoring opportunities.</label>
      <Privacy />{error && <p className="note" role="alert">{error}</p>}<div><button className="button">Review expression of interest</button></div>
    </form>
    {draft && <section className="recruitment-review">
      <h2 ref={reviewHeading} tabIndex={-1}>Check your expression of interest</h2>
      <dl>{([
        ['Name', draft.name], ['Email', draft.email], ['Phone', draft.phone], ['Maths levels and topics', draft.topics],
        ['Teaching format', formatName(draft.format)], ['Suburbs', draft.suburbs], ['Availability', draft.availability],
        ['Experience', draft.experience], ['Permission to contact', draft.permission ? 'Given' : ''],
      ]).filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <Privacy />
      <div className="actions"><button type="button" className="button" onClick={send}>Send expression of interest (simulation)</button>
        <button type="button" className="button outline" onClick={() => { setDraft(null); requestAnimationFrame(() => firstField.current?.querySelector('input')?.focus()); }}>Edit details</button></div>
    </section>}
  </FormLayout>;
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
