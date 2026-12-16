
import { useState, type FormEvent } from 'react';
import { AdminHeading, DataList, History, matches, Missing, SearchFilters, Status, Table } from './admin-ui';
import { brand, libraryRule } from './content';
import { emailIsFictional, programmeName, recordId, useDemo, type TutoringRequest } from './demo';
import { categories, emptyRequest, formatName, formats, Input, ProgrammeOptions, readForm } from './forms';
import { ButtonLink } from './public';
import { bookingNext, bookingStatuses, emptyBooking, hasConflict, minutes, requestNext, requestStatuses, transitionIssue,
  type Booking, type BookingFields, type BookingStatus, type Format, type Preference, type RequestStatus } from './workflow';

type Go = (path: string) => void;
const enquiryPath = '/admin/enquiries';
const bookingPath = '/admin/bookings';

export function Overview() {
  const { state } = useDemo();
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: brand.timezone }).format(new Date());
  const metrics: [string, string, number][] = [
    ['New requests', enquiryPath, state.requests.filter(r => r.status === 'New').length],
    ['Awaiting review', enquiryPath, state.requests.filter(r => r.status === 'Under review').length],
    ['Upcoming confirmed', '/admin/calendar', state.bookings.filter(b => b.status === 'Confirmed' && b.date >= today).length],
    ['Pending acceptance', bookingPath, state.bookings.filter(b => b.status === 'Awaiting acceptance').length],
    ['New recruitment', '/admin/recruitment', state.interests.filter(i => i.status === 'New').length],
    ['Published programmes', '/admin/programmes', Object.values(state.programmes).filter(p => p.status === 'Published').length],
  ];
  return <><AdminHeading title="Operations overview" intro="Review the tutoring pipeline and manage sample lesson arrangements." />
    <div className="stats">{metrics.map(([label, path, count]) => <a href={path} className="stat" key={label}><strong>{count}</strong>{label}</a>)}</div>
    <div className="admin-actions"><ButtonLink href={enquiryPath + '/new'}>Create enquiry</ButtonLink><ButtonLink href={bookingPath + '/new'} outline>Create booking</ButtonLink></div>
    <section className="panel"><h2>Recent tutoring requests</h2><RequestTable list={state.requests.slice(0, 5)} /></section>
    <section className="panel"><h2>Recruitment activity</h2><Table headers={['Applicant', 'Status']} rows={state.interests.slice(0, 4).map(i => [<a href={'/admin/recruitment/' + i.id}>{i.name}</a>, <Status value={i.status} />])} empty="No sample expressions of interest have been submitted." /></section>
  </>;
}
function RequestTable({ list }: { list: TutoringRequest[] }) {
  return <Table headers={['Reference', 'Customer', 'Programme', 'Format', 'Status']} rows={list.map(r => [
    <a href={enquiryPath + '/' + r.id}>{r.id}</a>, r.name, programmeName(r.programme), formatName(r.format), <Status value={r.status} />,
  ])} />;
}
export function Enquiries({ id, go }: { id?: string; go: Go }) {
  const { state } = useDemo();
  if (id === 'new') return <RequestEditor go={go} />;
  if (id) return <RequestDetails key={id} id={id} />;
  return <><AdminHeading title="Tutoring enquiries" intro="Review learning needs, contact activity and requests ready for booking."
    action={<ButtonLink href={enquiryPath + '/new'}>Create enquiry</ButtonLink>} />
    <SearchFilters statuses={requestStatuses}>{(query, status) => <RequestTable list={state.requests.filter(r => (!status || r.status === status)
      && matches(query, r.id, r.name, r.email, programmeName(r.programme)))} />}</SearchFilters></>;
}
function RequestEditor({ go }: { go: Go }) {
  const { addRequest } = useDemo();
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [format, setFormat] = useState<Preference>('Either');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const get = readForm(event);
    if (!get('name') || !emailIsFictional(get('email'))) { setError('Enter a sample name and an address such as manual@example.test.'); return; }
    const id = recordId('R');
    addRequest(id, { ...emptyRequest, name: get('name'), email: get('email'), phone: get('phone'), category,
      year: get('year'), subject: get('subject'), unit: get('unit'), programme: get('programme'), format,
      suburb: get('suburb'), timing: get('timing'), goals: get('goals') });
    go(enquiryPath + '/' + id);
  }
  return <><AdminHeading title="Create tutoring enquiry" back={enquiryPath} intro="Enter fictional details for a customer who contacted Trigon outside the website." /><form className="panel" onSubmit={submit}>
    <div className="columns"><Input label="Customer name" name="name" required /><Input label="Sample email" name="email" type="email" required /></div>
    <Input label="Telephone (optional)" name="phone" type="tel" />
    <div className="columns"><label>Learner category<select required value={category} onChange={e => setCategory(e.target.value)}><option value="">Select category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
    <label>Programme<select name="programme" required><ProgrammeOptions includeAll /></select></label></div>
    {['School student', 'Home education'].includes(category) && <label>School year<select name="year" required={category === 'School student'}><option value="">Select year</option>{Array.from({ length: 10 }, (_, i) => i + 3).map(year => <option key={year}>{year}</option>)}</select></label>}
    {category === 'VCE' && <Input label="VCE subject" name="subject" />}
    {['VCE', 'University'].includes(category) && <Input label={category === 'VCE' ? 'VCE unit' : 'University unit or topic'} name="unit" />}
    <div className="columns"><label>Preferred format<select value={format} onChange={e => setFormat(e.target.value as Preference)}>{formats.map(item => <option value={item} key={item}>{formatName(item)}</option>)}</select></label><Input label="Preferred days or times (optional)" name="timing" /></div>
    {format !== 'Online' && <><Input label="Preferred Victorian suburb (optional)" name="suburb" /><p className="note">{libraryRule}</p></>}
    <label>Learning needs<textarea name="goals" /></label>{error && <p className="note" role="alert">{error}</p>}<div><button className="button">Create sample enquiry</button></div>
  </form></>;
}
function RequestDetails({ id }: { id: string }) {
  const { state, update } = useDemo();
  const request = state.requests.find(r => r.id === id);
  const [message, setMessage] = useState('');
  if (!request) return <Missing back={enquiryPath} />;
  const existing = state.bookings.find(b => b.requestId === id);
  function amend(change: (record: TutoringRequest) => TutoringRequest) {
    update(previous => ({ ...previous, requests: previous.requests.map(record => record.id === id ? change(record) : record) }));
  }
  return <><AdminHeading title={request.name} intro={'Tutoring enquiry ' + id} back={enquiryPath} />
    <div className="columns"><section className="panel"><h2>Learning requirements</h2><DataList items={[
      ['Programme', programmeName(request.programme)], ['Learner', request.category], ['School year', request.year], ['VCE subject', request.subject], ['Unit or topic', request.unit],
      ['Format', formatName(request.format)], ['Victorian suburb', request.suburb], ['Timing', request.timing], ['Learning goals', request.goals],
    ]} /></section><section className="panel"><h2>Customer contact</h2><DataList items={[
      ['Email', request.email], ['Phone', request.phone], ['Customer', <a href={'/admin/customers/' + request.customerId}>View customer and learners</a>],
    ]} /></section></div>
    <section className="panel"><h2>Progress</h2><Status value={request.status} />
      <div className="admin-actions">{requestNext[request.status].map(next => <button key={next} className="button outline" onClick={() => amend(record =>
        requestNext[record.status].includes(next) ? { ...record, status: next as RequestStatus, history: [...record.history, 'Status changed to ' + next + '.'] } : record)}>{next}</button>)}
        {request.status === 'Ready for booking' && <ButtonLink href={bookingPath + '/new?request=' + id}>Convert to booking</ButtonLink>}
        {existing && <ButtonLink href={bookingPath + '/' + existing.id}>Open linked booking</ButtonLink>}</div>
    </section>
    <div className="columns"><form className="panel" onSubmit={event => { event.preventDefault(); const get = readForm(event); amend(record => ({ ...record, notes: get('notes') })); setMessage('Internal notes saved.'); }}>
      <h2>Internal notes</h2><label>Notes<textarea name="notes" defaultValue={request.notes} /></label><div><button className="button">Save notes</button></div></form>
      <form className="panel" onSubmit={event => { event.preventDefault(); const get = readForm(event); if (!get('communication')) return; amend(record => ({ ...record, history: [...record.history, get('communication')] })); event.currentTarget.reset(); setMessage('Sample communication logged.'); }}>
        <h2>Communication history</h2><History items={request.history} /><label>Log contact<textarea name="communication" required /></label><div><button className="button">Log sample contact</button></div></form></div>
    <p role="status">{message}</p>
  </>;
}
export function Customers({ id }: { id?: string }) {
  const { state } = useDemo();
  const [query, setQuery] = useState('');
  if (!id) return <><AdminHeading title="Customers and learners" intro="Open a customer to review their associated learners and activity." />
    <div className="admin-actions"><label>Search customers<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label></div>
    <Table headers={['Customer', 'Sample email', 'Learners']} rows={state.customers.filter(c => matches(query.toLowerCase(), c.name, c.email)).map(c => [
      <a href={'/admin/customers/' + c.id}>{c.name}</a>, c.email, state.learners.filter(l => l.customerId === c.id).length,
    ])} /></>;
  const customer = state.customers.find(c => c.id === id);
  if (!customer) return <Missing back="/admin/customers" />;
  const requests = state.requests.filter(r => r.customerId === id);
  return <><AdminHeading title={customer.name} back="/admin/customers" /><div className="columns">
    <section className="panel"><h2>Contact</h2><DataList items={ [['Email', customer.email], ['Phone', customer.phone]] } /></section>
    <section className="panel"><h2>Associated learners</h2>{state.learners.filter(l => l.customerId === id).map(l => <div key={l.id} className="calendar-day"><strong>{l.label}</strong>
      <p>{l.category}{l.year && ' · Year ' + l.year}</p>{requests.filter(r => r.learnerId === l.id).map(r => <p key={r.id}>{programmeName(r.programme)}{r.goals && ' · ' + r.goals}</p>)}</div>)}</section></div>
    <section className="panel"><h2>Tutoring enquiries</h2><RequestTable list={requests} /></section>
    <section className="panel"><h2>Booking history</h2><BookingTable list={state.bookings.filter(b => b.customerId === id)} /></section>
    <section className="panel"><h2>Communication history</h2><History items={[...requests.flatMap(r => r.history), ...state.bookings.filter(b => b.customerId === id).flatMap(b => b.history)]} /></section>
  </>;
}
function BookingTable({ list }: { list: Booking[] }) {
  const { state } = useDemo();
  return <Table headers={['Booking', 'Customer', 'Date and time', 'Tutor', 'Status']} rows={list.map(b => [
    <a href={bookingPath + '/' + b.id}>{b.id}</a>, state.customers.find(c => c.id === b.customerId)?.name, b.date ? b.date + ' · ' + b.start : 'Unscheduled',
    state.tutors.find(t => t.id === b.tutorId)?.name ?? 'Unassigned', <Status value={b.status} />,
  ])} />;
}
export function Bookings({ id, edit, search, go }: { id?: string; edit?: boolean; search: string; go: Go }) {
  const { state } = useDemo();
  if (id === 'new') {
    const query = new URLSearchParams(search);
    const followup = state.bookings.find(booking => booking.id === query.get('followup'));
    return <BookingEditor key={search} requestId={query.get('request') ?? undefined} followup={followup} go={go} />;
  }
  if (id) {
    const booking = state.bookings.find(b => b.id === id);
    if (!booking) return <Missing back={bookingPath} />;
    return edit ? <BookingEditor key={id} existing={booking} go={go} /> : <BookingDetails key={id} booking={booking} />;
  }
  return <><AdminHeading title="Bookings" intro={'Times are shown in ' + brand.timezone + '.'} action={<ButtonLink href={bookingPath + '/new'}>Create booking</ButtonLink>} />
    <SearchFilters statuses={bookingStatuses}>{(query, status) => <BookingTable list={state.bookings.filter(b => (!status || b.status === status) &&
      matches(query, b.id, programmeName(b.programme), state.customers.find(c => c.id === b.customerId)?.name ?? ''))} />}</SearchFilters></>;
}
function BookingEditor({ existing, requestId, followup, go }: { existing?: Booking; requestId?: string; followup?: Booking; go: Go }) {
  const { state, update } = useDemo();
  const request = state.requests.find(r => r.id === requestId);
  const [data, setData] = useState<BookingFields>(existing ?? {
    ...emptyBooking, customerId: request?.customerId ?? followup?.customerId ?? '', learnerId: request?.learnerId ?? followup?.learnerId ?? '',
    programme: request?.programme ?? followup?.programme ?? '', tutorId: followup?.tutorId ?? '',
    format: followup?.format ?? (request?.format === 'Library' ? 'Library' : 'Online'),
  });
  const [error, setError] = useState('');
  const set = <K extends keyof BookingFields>(key: K, value: BookingFields[K]) => setData(previous => ({ ...previous, [key]: value }));
  const editable = !existing || ['Draft', 'Proposed', 'Awaiting acceptance', 'Rescheduling requested'].includes(existing.status);
  if (!editable || (requestId && request?.status !== 'Ready for booking')) return <Missing back={bookingPath} />;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const get = readForm(event);
    const payload = { ...data, date: get('date'), start: get('start'), end: get('end'), arrangement: get('arrangement'), fees: get('fees'), terms: get('terms'), notes: get('notes') };
    if (!state.learners.some(l => l.id === data.learnerId && l.customerId === data.customerId)) { setError('Select a learner associated with the customer.'); return; }
    if ((payload.start || payload.end) && !(minutes(payload.start, payload.end) > 0 && payload.date)) { setError('Add a date and a valid start and end time.'); return; }
    const id = existing?.id ?? recordId('B');
    const changed = existing && (Object.keys(payload) as (keyof BookingFields)[]).some(key => key !== 'notes' && payload[key] !== existing[key]);
    const updated: Booking = existing ? { ...existing, ...payload, ...(changed ? { status: 'Draft' as const, accepted: undefined } : {}),
      history: [...existing.history, changed ? 'Arrangements revised. A new proposal and acceptance are required.' : 'Booking saved.'] }
      : { ...payload, id, requestId, status: 'Draft', history: ['Draft booking created.'] };
    update(previous => ({ ...previous,
      bookings: existing ? previous.bookings.map(b => b.id === id ? updated : b) : [updated, ...previous.bookings],
      requests: request ? previous.requests.map(r => r.id === request.id ? { ...r, status: 'Converted to booking', history: [...r.history, 'Converted to ' + id + '.'] } : r) : previous.requests,
    }));
    go(bookingPath + '/' + id);
  }
  return <><AdminHeading title={existing ? 'Edit booking' : 'Create booking'} back={existing ? bookingPath + '/' + existing.id : bookingPath}
    intro={request ? 'Draft from tutoring request ' + request.id + '.' : 'Times are entered in Australia/Melbourne. Add details to a draft as they become available.'} />
    <form className="panel" onSubmit={submit}>
      <div className="columns"><label>Customer<select required disabled={Boolean(request)} value={data.customerId} onChange={e => setData(previous => ({ ...previous, customerId: e.target.value, learnerId: '' }))}>
        <option value="">Select customer</option>{state.customers.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
      <label>Learner<select required disabled={Boolean(request)} value={data.learnerId} onChange={e => set('learnerId', e.target.value)}><option value="">Select learner</option>
        {state.learners.filter(l => l.customerId === data.customerId).map(l => <option key={l.id} value={l.id}>{l.label}</option>)}</select></label></div>
      <div className="columns"><label>Programme<select value={data.programme} onChange={e => set('programme', e.target.value)}><ProgrammeOptions includeAll /></select></label>
      <label>Assigned tutor<select value={data.tutorId} onChange={e => set('tutorId', e.target.value)}><option value="">Unassigned</option>
        {state.tutors.filter(t => t.active || t.id === data.tutorId).map(t => <option key={t.id} value={t.id}>{t.name}{!t.active && ' (inactive)'}</option>)}</select></label></div>
      <div className="columns"><label>Lesson date<input name="date" type="date" value={data.date} onChange={e => set('date', e.target.value)} /></label>
        <label>Start time<input name="start" type="time" value={data.start} onChange={e => set('start', e.target.value)} /></label>
        <label>End time<input name="end" type="time" value={data.end} onChange={e => set('end', e.target.value)} /></label>
        <label>Lesson format<select value={data.format} onChange={e => setData(previous => ({ ...previous, format: e.target.value as Format, arrangement: '' }))}><option>Online</option><option>Library</option></select></label></div>
      <label>{data.format === 'Library' ? 'Approved library location' : 'Online lesson information'}<input name="arrangement" value={data.arrangement} onChange={e => set('arrangement', e.target.value)} /></label>
      {data.format === 'Library' && <p className="note">{libraryRule} {state.settings.locations && 'Configured sample locations: ' + state.settings.locations}</p>}
      <div className="columns"><Input label="Agreed sample fees" name="fees" value={data.fees} /><Input label="Booking terms reference" name="terms" value={data.terms} /></div>
      <label>Internal notes<textarea name="notes" defaultValue={data.notes} /></label>
      {hasConflict(data, state.bookings, existing?.id) && <p className="note" role="status">Possible overlap for the selected tutor or learner. Drafts can be saved while arrangements are reviewed.</p>}
      {error && <p className="note" role="alert">{error}</p>}<div><button className="button">Save booking</button></div>
    </form></>;
}
function BookingDetails({ booking }: { booking: Booking }) {
  const { state, update } = useDemo();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const link = bookingPath + '/' + booking.id;
  function amend(change: (record: Booking) => Booking, template?: string) {
    update(previous => ({
      ...previous, bookings: previous.bookings.map(record => record.id === booking.id ? change(record) : record),
      notices: template ? [{ template, recipient: booking.id, text: previous.templates[template] }, ...previous.notices] : previous.notices,
    }));
  }
  function advance(next: BookingStatus) {
    const issue = transitionIssue(booking, next, state.bookings);
    if (issue) { setError(issue); return; }
    setError('');
    const template = next === 'Awaiting acceptance' ? 'Proposed booking' : next === 'Confirmed' ? 'Booking confirmation'
      : next === 'Cancelled' ? 'Booking cancellation' : next === 'Rescheduling requested' ? 'Booking change' : undefined;
    amend(record => ({ ...record, status: next, accepted: next === 'Draft' ? undefined : record.accepted,
      history: [...record.history, 'Status changed to ' + next + '.', ...(template ? [template + ' logged in the prototype.'] : [])] }), template);
    setMessage(next + ' recorded.');
  }
  const customer = state.customers.find(c => c.id === booking.customerId);
  const lessonMinutes = minutes(booking.start, booking.end);
  return <><AdminHeading title={'Booking ' + booking.id} back={bookingPath} intro={programmeName(booking.programme)} />
    <div className="columns"><section className="panel"><h2>Lesson details</h2><DataList items={[
      ['Customer', customer ? <a href={'/admin/customers/' + customer.id}>{customer.name}</a> : 'Unassigned'],
      ['Learner', state.learners.find(l => l.id === booking.learnerId)?.label],
      ['Tutor', state.tutors.find(t => t.id === booking.tutorId)?.name], ['Date', booking.date], ['Local time', booking.start && booking.start + '–' + booking.end],
      ['Time zone', brand.timezone], ['Duration', lessonMinutes > 0 ? lessonMinutes + ' minutes' : ''], ['Format', booking.format],
      ['Arrangements', booking.arrangement], ['Agreed sample fees', booking.fees], ['Terms', booking.terms], ['Notes', booking.notes],
    ]} />{booking.format === 'Library' && <p className="note">{libraryRule}</p>}</section>
    <section className="panel"><h2>Booking progress</h2><Status value={booking.status} />
      <div className="admin-actions">{['Draft', 'Proposed', 'Awaiting acceptance', 'Rescheduling requested'].includes(booking.status) && <ButtonLink href={link + '/edit'} outline>Edit arrangements</ButtonLink>}
        {bookingNext[booking.status].map(next => <button className="button" key={next} onClick={() => advance(next)}>{next === 'Draft' ? 'Return to draft' : next}</button>)}
        {['Confirmed', 'Completed', 'Cancelled'].includes(booking.status) && <ButtonLink href={bookingPath + '/new?followup=' + booking.id} outline>Arrange another lesson</ButtonLink>}
      </div>
      {hasConflict(booking, state.bookings, booking.id) && <p className="note">Potential scheduling overlap in the prototype data.</p>}
      {error && <p className="note" role="alert">{error}</p>}<p role="status">{message}</p>
      {booking.accepted && <DataList items={ [['Acceptance', booking.accepted.details], ['Recorded', new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeStyle: 'short', timeZone: brand.timezone }).format(new Date(booking.accepted.at))]] } />}
      {booking.status === 'Awaiting acceptance' && <form onSubmit={event => { event.preventDefault(); const get = readForm(event); if (!get('acceptance')) return;
        amend(record => ({ ...record, accepted: { details: get('acceptance'), at: new Date().toISOString() }, history: [...record.history, 'Sample customer acceptance recorded.'] }));
        event.currentTarget.reset(); setError(''); setMessage('Sample acceptance recorded.'); }}>
        <label>Acceptance record<input name="acceptance" required placeholder="Example: verbal acceptance by phone" /></label><div><button className="button outline">Record acceptance</button></div></form>}
    </section></div>
    <section className="panel"><h2>Communication and history</h2><History items={booking.history} /><form onSubmit={event => { event.preventDefault(); const get = readForm(event);
      if (!get('communication')) return; amend(record => ({ ...record, history: [...record.history, get('communication')] })); event.currentTarget.reset(); setMessage('Sample communication logged.');
    }}><label>Log communication<textarea name="communication" required /></label><div><button className="button outline">Log sample communication</button></div></form></section>
  </>;
}
export function Calendar() {
  const { state } = useDemo();
  const [tutor, setTutor] = useState('');
  const [format, setFormat] = useState('');
  const [day, setDay] = useState('');
  const list = state.bookings.filter(b => b.date && b.status !== 'Cancelled' && (!tutor || b.tutorId === tutor) && (!format || b.format === format) && (!day || b.date === day))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  return <><AdminHeading title="Lesson calendar" intro={'Agenda grouped by date · ' + brand.timezone} />
    <div className="admin-actions"><label>Day (optional)<input type="date" value={day} onChange={e => setDay(e.target.value)} /></label>
      <label>Tutor<select value={tutor} onChange={e => setTutor(e.target.value)}><option value="">All tutors</option>{state.tutors.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}</select></label>
      <label>Format<select value={format} onChange={e => setFormat(e.target.value)}><option value="">All formats</option><option>Online</option><option>Library</option></select></label>
      <button className="button outline" onClick={() => { setDay(''); setTutor(''); setFormat(''); }}>Clear filters</button></div>
    {list.length ? [...new Set(list.map(b => b.date))].map(date => <section key={date} className="panel"><h2>{date}</h2><BookingTable list={list.filter(b => b.date === date)} />
      {list.some(b => b.date === date && hasConflict(b, state.bookings, b.id)) && <p className="note">Potential tutor or learner overlap.</p>}</section>) : <p className="note">No lessons match these calendar filters.</p>}
  </>;
}
