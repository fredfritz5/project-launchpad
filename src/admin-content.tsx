
import { useState, type FormEvent } from 'react';
import { AdminHeading, DataList, matches, Missing, SearchFilters, Status, Table } from './admin-ui';
import { brand, policies, programmes } from './content';
import { programmeName, recordId, useDemo, type Settings, type Vacancy, type WebsiteContent } from './demo';
import { formatName, Input, readForm } from './forms';
import { ButtonLink, ProgrammePage, VacancyPage } from './public';

type Go = (path: string) => void;
const recruitmentPath = '/admin/recruitment';
const vacancyPath = '/admin/vacancies';
const programmePath = '/admin/programmes';
const policyPath = '/admin/policies';

export function Tutors({ id }: { id?: string }) {
  const { state, update } = useDemo();
  const tutor = state.tutors.find(t => t.id === id);
  if (id && !tutor) return <Missing back="/admin/tutors" />;
  if (tutor) return <><AdminHeading title={tutor.name} intro="Fictional approved tutor profile" back="/admin/tutors" />
    <div className="columns"><section className="panel"><h2>Teaching capabilities</h2><DataList items={[
      ['Topics', tutor.topics], ['Levels', tutor.levels], ['Formats', tutor.formats], ['Locations', tutor.locations], ['Availability', tutor.availability],
    ]} /></section><section className="panel"><h2>Assignment status</h2><Status value={tutor.active ? 'Active' : 'Inactive'} />
      <p>Restricted screening indicator · {tutor.screening}. Screening documents are outside this prototype.</p>
      <button className="button outline" onClick={() => update(previous => ({ ...previous, tutors: previous.tutors.map(t => t.id === id ? { ...t, active: !t.active } : t) }))}>{tutor.active ? 'Mark inactive' : 'Mark active'}</button>
    </section></div><section className="panel"><h2>Assigned bookings</h2><Table headers={['Booking', 'Programme', 'Status']} rows={state.bookings.filter(b => b.tutorId === id).map(b => [
      <a href={'/admin/bookings/' + b.id}>{b.id}</a>, programmeName(b.programme), <Status value={b.status} />,
    ])} /></section></>;
  return <><AdminHeading title="Tutor profiles" intro="Review sample capabilities, availability and assigned lessons." />
    <SearchFilters statuses={['Active', 'Inactive']}>{(query, status) => <Table headers={['Tutor', 'Maths topics', 'Format', 'Status']}
      rows={state.tutors.filter(t => (!status || (t.active ? 'Active' : 'Inactive') === status) && matches(query, t.name, t.topics, t.levels)).map(t => [
        <a href={'/admin/tutors/' + t.id}>{t.name}</a>, t.topics, t.formats, <Status value={t.active ? 'Active' : 'Inactive'} />,
      ])} />}</SearchFilters></>;
}
const interestStatuses = ['New', 'In review', 'Contacted', 'Closed'] as const;
export function Recruitment({ id }: { id?: string }) {
  const { state, update } = useDemo();
  const [message, setMessage] = useState('');
  if (id) {
    const interest = state.interests.find(item => item.id === id);
    if (!interest) return <Missing back={recruitmentPath} />;
    return <><AdminHeading title={interest.name} intro="Fictional tutor expression of interest" back={recruitmentPath} /><div className="columns">
      <section className="panel"><h2>Application details</h2><DataList items={[
        ['Email', interest.email], ['Phone', interest.phone], ['Topics', interest.topics], ['Format', formatName(interest.format)],
        ['Suburbs', interest.suburbs], ['Availability', interest.availability], ['Experience', interest.experience],
        ['Permission to contact', interest.permission ? 'Recorded' : 'Pending'], ['Vacancy', state.vacancies.find(v => v.id === interest.vacancy)?.title ?? 'General interest'],
      ]} /></section>
      <form className="panel" key={id} onSubmit={event => { event.preventDefault(); const get = readForm(event);
        update(previous => ({ ...previous, interests: previous.interests.map(item => item.id === id ? { ...item, status: get('status') as typeof interest.status, notes: get('notes') } : item) }));
        setMessage('Recruitment record updated.');
      }}><h2>Recruitment review</h2>
        <label>Status<select name="status" defaultValue={interest.status}>{interestStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
        <label>Internal notes<textarea name="notes" defaultValue={interest.notes} /></label><div><button className="button">Save review</button></div><p role="status">{message}</p>
      </form></div></>;
  }
  return <><AdminHeading title="Recruitment" intro="Review expressions of interest and applications for fictional vacancies." />
    <SearchFilters statuses={interestStatuses}>{(query, status) => <Table headers={['Applicant', 'Maths topics', 'Vacancy', 'Status']}
      rows={state.interests.filter(i => (!status || status === i.status) && matches(query, i.name, i.topics)).map(i => [
        <a href={recruitmentPath + '/' + i.id}>{i.name}</a>, i.topics, state.vacancies.find(v => v.id === i.vacancy)?.title ?? 'General interest', <Status value={i.status} />,
      ])} />}</SearchFilters></>;
}

const vacancyFields = [
  ['title', 'Title'], ['location', 'Location'], ['topics', 'Mathematics levels or subjects'], ['times', 'Session times'],
  ['engagement', 'Engagement type'], ['requirements', 'Requirements'], ['instructions', 'Application instructions'],
] as const;

export function Vacancies({ id, preview, go }: { id?: string; preview?: boolean; go: Go }) {
  const { state, update } = useDemo();
  const [message, setMessage] = useState('');
  const vacancy = state.vacancies.find(v => v.id === id);
  if (id && id !== 'new' && !vacancy) return <Missing back={vacancyPath} />;
  if (preview && vacancy) return <><AdminHeading title="Vacancy preview" back={vacancyPath + '/' + id} /><VacancyPage id={vacancy.id} preview /></>;
  if (id) {
    const save = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const get = readForm(event);
      if (!vacancyFields.every(([key]) => get(key))) { setMessage('Complete each vacancy field.'); return; }
      const key = vacancy?.id ?? recordId('vacancy');
      const fields = Object.fromEntries(vacancyFields.map(([field]) => [field, get(field)])) as Omit<Vacancy, 'id' | 'status'>;
      const status = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') as Vacancy['status'] | null;
      const record = { ...fields, id: key, status: status ?? vacancy?.status ?? 'Draft' };
      update(previous => ({ ...previous, vacancies: vacancy ? previous.vacancies.map(v => v.id === key ? record : v) : [...previous.vacancies, record] }));
      setMessage('Vacancy saved as ' + record.status.toLowerCase() + '.');
      if (!vacancy) go(vacancyPath + '/' + key);
    };
    return <><AdminHeading title={vacancy ? vacancy.title : 'Create vacancy'} intro="Vacancies are fictional during prototype review." back={vacancyPath} />
      <form className="panel" key={id} onSubmit={save}>{vacancyFields.map(([key, label]) => key === 'requirements' || key === 'instructions'
        ? <label key={key}>{label}<textarea name={key} defaultValue={vacancy?.[key]} required /></label>
        : <Input key={key} label={label} name={key} value={vacancy?.[key]} required />)}
        {vacancy && <p><Status value={vacancy.status} /></p>}<div className="actions">
          <button className="button" value={vacancy?.status ?? 'Draft'}>{vacancy ? 'Save changes' : 'Create draft'}</button>
          {vacancy && <><button className="button outline" value={vacancy.status === 'Published' ? 'Draft' : 'Published'}>{vacancy.status === 'Published' ? 'Unpublish' : 'Publish in prototype'}</button>
            {vacancy.status !== 'Closed' && <button className="button outline" value="Closed">Close vacancy</button>}
            <ButtonLink href={vacancyPath + '/' + vacancy.id + '/preview'} outline>Preview vacancy</ButtonLink></>}
        </div><p role="status">{message}</p>
      </form></>;
  }
  return <><AdminHeading title="Vacancies" intro="Manage draft, published and closed sample vacancies." action={<ButtonLink href={vacancyPath + '/new'}>Create vacancy</ButtonLink>} />
    <Table headers={['Vacancy', 'Location', 'Status', 'Preview']} rows={state.vacancies.map(v => [
      <a href={vacancyPath + '/' + v.id}>{v.title}</a>, v.location, <Status value={v.status} />, <a href={vacancyPath + '/' + v.id + '/preview'}>Preview {v.title}</a>,
    ])} /></>;
}
export function ProgrammeManager({ id, preview }: { id?: string; preview?: boolean }) {
  const { state, update } = useDemo();
  const [message, setMessage] = useState('');
  const programme = programmes.find(p => p.slug === id);
  if (id && !programme) return <Missing back={programmePath} />;
  if (programme && preview) return <><AdminHeading title="Programme preview" back={programmePath + '/' + id} /><ProgrammePage slug={programme.slug} preview /></>;
  if (programme) {
    const config = state.programmes[programme.slug];
    return <><AdminHeading title={programme.title} back={programmePath} intro="Edit the public introduction and enquiry wording. The educational scope and safety notes use the client brief." />
      <form className="panel" key={id} onSubmit={event => {
        event.preventDefault(); const get = readForm(event);
        if (!(get('intro') && get('cta'))) { setMessage('Enter an introduction and enquiry label.'); return; }
        const change = { intro: get('intro'), cta: get('cta'), status: get('status') as typeof config.status, availability: get('availability') as typeof config.availability };
        if (change.status === 'Published' && programme.review && get('review') !== 'on') { setMessage('Acknowledge the availability review before simulated publication.'); return; }
        update(previous => ({ ...previous, programmes: { ...previous.programmes, [programme.slug]: change } }));
        setMessage('Programme settings saved for this prototype session.');
      }}><label>Introduction<textarea name="intro" defaultValue={config.intro} required /></label>
        <Input label="Enquiry action label" name="cta" value={config.cta} required /><div className="columns">
          <label>Publication status<select name="status" defaultValue={config.status}><option>Draft</option><option>Published</option></select></label>
          <label>Availability<select name="availability" defaultValue={config.availability}><option>Ask about availability</option><option>Unavailable</option></select></label></div>
        {programme.review && <label className="check"><input type="checkbox" name="review" /> Acknowledge that tutor, format and availability require client approval before real publication.</label>}
        <div className="actions"><button className="button">Save programme</button><ButtonLink href={programmePath + '/' + id + '/preview'} outline>Preview programme</ButtonLink></div><p role="status">{message}</p>
      </form></>;
  }
  return <><AdminHeading title="Programmes" intro="All seven programmes and their current prototype publication settings." />
    <Table headers={['Programme', 'Publication', 'Availability']} rows={programmes.map(p => [
      <a href={programmePath + '/' + p.slug}>{p.title}</a>, <Status value={state.programmes[p.slug].status} />, state.programmes[p.slug].availability,
    ])} /></>;
}
const websiteFields = [
  ['headline', 'Homepage headline'], ['subheading', 'Homepage headline emphasis'], ['about', 'About introduction'],
  ['faqQuestion', 'Additional FAQ question'], ['faqAnswer', 'Additional FAQ answer'], ['imageCaption', 'Homepage diagram caption'],
] as const;
export function ContentManager() {
  const { state, update } = useDemo();
  const [preview, setPreview] = useState<WebsiteContent>();
  const [message, setMessage] = useState('');
  return <><AdminHeading title="Website content" intro="Edit or preview draft public content. Client-approved safety copy is managed through policy review." /><div className="columns">
    <form className="panel" onSubmit={event => { event.preventDefault(); const get = readForm(event);
      if (!websiteFields.every(([key]) => get(key))) { setMessage('Complete the editorial fields.'); return; }
      const values = Object.fromEntries(websiteFields.map(([key]) => [key, get(key)])) as Omit<WebsiteContent, 'showImage'>;
      const draft = { ...values, showImage: get('showImage') === 'on' };
      const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
      if (action === 'preview') { setPreview(draft); setMessage('Preview updated.'); return; }
      update(previous => ({ ...previous, websiteDraft: draft, ...(action === 'publish' ? { website: draft } : {}) }));
      setPreview(draft);
      setMessage(action === 'publish' ? 'Applied to the public prototype.' : 'Draft saved.');
    }}>{websiteFields.map(([key, label]) => key === 'about' || key === 'faqAnswer'
      ? <label key={key}>{label}<textarea name={key} defaultValue={state.websiteDraft[key]} required /></label>
      : <Input key={key} label={label} name={key} value={state.websiteDraft[key]} required />)}
      <label className="check"><input type="checkbox" name="showImage" defaultChecked={state.websiteDraft.showImage} /> Show the homepage illustration</label>
      <div className="actions"><button className="button" value="save">Save draft</button><button className="button outline" value="preview">Preview</button><button className="button outline" value="publish">Publish in prototype</button></div>
      <p role="status">{message}</p>
    </form><section className="panel"><h2>Content preview</h2>
      <p className="display" style={{ fontSize: '2rem' }}>{(preview ?? state.websiteDraft).headline} {(preview ?? state.websiteDraft).subheading}</p>
      {(preview ?? state.websiteDraft).showImage && <figure style={{ margin: 0 }}><img src="/right-triangle.svg" width="440" height="330" alt="Right triangle with sides 3, 4 and 5" style={{ background: 'var(--forest)', height: 'auto' }} />
      <figcaption>{(preview ?? state.websiteDraft).imageCaption}</figcaption></figure>}<p>{(preview ?? state.websiteDraft).about}</p><details><summary>{(preview ?? state.websiteDraft).faqQuestion}</summary><p>{(preview ?? state.websiteDraft).faqAnswer}</p></details>
    </section></div></>;
}
export function PolicyManager({ id }: { id?: string }) {
  const { state, update } = useDemo();
  const [message, setMessage] = useState('');
  if (id) {
    const policy = policies.find(p => p.slug === id);
    const current = state.policies[id];
    if (!policy || !current) return <Missing back={policyPath} />;
    return <><AdminHeading title={policy.title} back={policyPath} intro="The business approves wording and publishing. This editor simulates a revision only." />
      <form className="panel" key={id} onSubmit={event => { event.preventDefault(); const get = readForm(event);
        const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
        if (action === 'publish' && (!get('draft') || get('approved') !== 'on' || current.status !== 'Approval required' || current.draft !== get('draft'))) {
          setMessage('Save this revision for approval first, then acknowledge simulated approval.'); return;
        }
        update(previous => ({ ...previous, policies: { ...previous.policies, [id]: {
          ...current, draft: get('draft'), status: action === 'publish' ? 'Published' : action === 'review' ? 'Approval required' : 'Draft',
          ...(action === 'publish' ? { revision: current.revision + 1, published: get('draft') } : {}),
        } } }));
        setMessage(action === 'publish' ? 'Fictional revision published in this tab.' : 'Policy revision saved.');
      }}><p><Status value={current.status} /> · Revision {current.revision}</p><label>Draft wording<textarea name="draft" defaultValue={current.draft} /></label>
        <label className="check"><input type="checkbox" name="approved" /> Simulate business approval for this revision.</label>
        <div className="actions"><button className="button" value="draft">Save draft</button><button className="button outline" value="review">Mark approval required</button>
          <button className="button outline" value="publish">Simulate publication</button><ButtonLink href={'/policies/' + id} outline>View public review page</ButtonLink></div><p role="status">{message}</p>
      </form></>;
  }
  return <><AdminHeading title="Policy management" intro="Review draft wording, approval states and simulated revisions." /><Table headers={['Policy', 'Status', 'Published revision']}
    rows={policies.filter(p => p.slug in state.policies).map(p => [<a href={policyPath + '/' + p.slug}>{p.title}</a>, <Status value={state.policies[p.slug].status} />, state.policies[p.slug].revision || 'None'])} /></>;
}
export function Notifications() {
  const { state, update } = useDemo();
  const [template, setTemplate] = useState(Object.keys(state.templates)[0]);
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState('');
  return <><AdminHeading title="Notifications" intro="Preview communication templates and inspect fictional logs. No notification is delivered." />
    <div className="columns"><form className="panel" onSubmit={event => { event.preventDefault(); const get = readForm(event);
      const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
      if (!get('text')) return;
      setPreview(get('text')); setMessage(action === 'save' ? 'Template saved for this session.' : 'Preview updated.');
      if (action === 'save') update(previous => ({ ...previous, templates: { ...previous.templates, [template]: get('text') } }));
    }}><label>Template<select value={template} onChange={e => { setTemplate(e.target.value); setPreview(''); setMessage(''); }}>
      {Object.keys(state.templates).map(name => <option key={name}>{name}</option>)}
    </select></label><label>Message<textarea key={template} name="text" defaultValue={state.templates[template]} required /></label>
      <div className="actions"><button className="button" value="save">Save template</button><button className="button outline" value="preview">Preview message</button></div><p role="status">{message}</p>
    </form><section className="panel"><h2>Message preview</h2><p style={{ whiteSpace: 'pre-wrap' }}>{preview || state.templates[template]}</p></section></div>
    <section className="panel"><h2>Simulated activity</h2><Table headers={['Template', 'Record', 'Message']} rows={state.notices.map(n => [n.template, n.recipient, n.text])} /></section>
  </>;
}
export function Reports() {
  const { state } = useDemo();
  const converted = state.requests.filter(r => r.status === 'Converted to booking').length;
  return <><AdminHeading title="Operational reports" intro="Counts are calculated from fictional records in this tab." />
    <section className="panel"><h2>Workflow activity</h2><DataList items={[
      ['Tutoring requests', String(state.requests.length)], ['Converted requests', String(converted)],
      ['Conversion', state.requests.length ? Math.round(converted / state.requests.length * 100) + '%' : '—'],
      ['Total bookings', String(state.bookings.length)], ['Confirmed bookings', String(state.bookings.filter(b => b.status === 'Confirmed').length)],
      ['Completed lessons', String(state.bookings.filter(b => b.status === 'Completed').length)], ['Recruitment submissions', String(state.interests.length)],
    ]} /></section><section className="panel"><h2>Programme demand</h2><Table headers={['Programme', 'Sample enquiries', 'Sample bookings']}
      rows={programmes.map(p => [p.title, state.requests.filter(r => r.programme === p.slug).length, state.bookings.filter(b => b.programme === p.slug).length])} /></section>
  </>;
}
const settingsFields = [
  ['displayName', 'Business display name'], ['contact', 'Review contact details'], ['locations', 'Approved sample library locations'],
  ['formats', 'Lesson formats'], ['communication', 'Communication preferences'], ['booking', 'Booking configuration notes'],
  ['social', 'Social profile URL'],
] as const;
export function SettingsPage() {
  const { state, update } = useDemo();
  const [message, setMessage] = useState('');
  return <><AdminHeading title="Settings" intro="Review brand and launch configuration for the fictional environment." />
    <form className="panel" onSubmit={event => { event.preventDefault(); const get = readForm(event);
      if (!get('displayName')) { setMessage('Enter a display name.'); return; }
      if (get('social') && !/^https:\/\//i.test(get('social'))) { setMessage('Enter an HTTPS social profile URL.'); return; }
      const entries = Object.fromEntries(settingsFields.map(([key]) => [key, get(key)])) as Omit<Settings, 'timezone'>;
      update(previous => ({ ...previous, settings: { ...entries, timezone: brand.timezone } }));
      setMessage('Prototype settings saved.');
    }}><div className="columns">{settingsFields.map(([key, label]) => <Input key={key} label={label} name={key} value={state.settings[key]} required={key === 'displayName'} />)}</div>
      <DataList items={ [['Operational time zone', state.settings.timezone], ['Logo and favicon', 'Source configuration'], ['Colour and type', 'Design tokens']] } />
      <div className="actions"><button className="button">Save settings</button><ButtonLink href={programmePath} outline>Manage availability</ButtonLink></div><p role="status">{message}</p>
    </form></>;
}
export function Access({ safeguarding = false }: { safeguarding?: boolean }) {
  if (safeguarding) return <><AdminHeading title="Safeguarding access boundary" intro="Restricted workflow concept" /><div className="panel"><h2>Publication dependencies</h2>
    <p>The business must approve the responsible person, monitored channel, backup reporting route and handling procedure. Future safeguarding records require separate server-side access enforcement and audit logging.</p><ButtonLink href="/policies/raise-a-concern">View public reporting route</ButtonLink>
  </div></>;
  return <><AdminHeading title="Access management" intro="This app has a mock administrator session. Access responsibilities are proposals for business review." />
    <Table headers={['Proposed responsibility', 'Area']} rows={[
      ['Business owner', 'Business settings and approval decisions'], ['Content editor', 'Public content and vacancies'],
      ['Booking administrator', 'Tutoring enquiries, customers and bookings'], ['Recruitment administrator', 'Recruitment records'],
      ['Restricted safeguarding responsibility', 'Separate, audited safeguarding workflow'],
    ]} /><div className="admin-actions"><ButtonLink href="/admin/safeguarding" outline>Review safeguarding boundary</ButtonLink></div>
  </>;
}
