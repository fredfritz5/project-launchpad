import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DemoProvider, programmeName, recordId, useDemo, type TutoringRequest } from '../../demo';
import { bookingNext, emptyBooking, hasConflict, minutes, requestNext, requestStatuses, transitionIssue, type Booking, type BookingFields, type RequestStatus } from '../../workflow';
import './admin.css';
import mark from '../assets/client-mark.png';

type View = 'overview' | 'enquiries' | 'bookings' | 'calendar';
const views: [View, string][] = [['overview', 'Overview'], ['enquiries', 'Enquiries'], ['bookings', 'Bookings'], ['calendar', 'Calendar']];
const existing = [['Customers and learners', 'customers'], ['Tutors', 'tutors'], ['Recruitment', 'recruitment'], ['Vacancies', 'vacancies'], ['Programmes', 'programmes'], ['Website content', 'content'], ['Policies', 'policies'], ['Notifications', 'notifications'], ['Reports', 'reports'], ['Settings', 'settings'], ['Access management', 'access']];

const Pill = ({ status }: { status: string }) => <span className="pill" data-status={status}>{status}</span>;
const dateText = (iso: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) =>
  iso ? new Intl.DateTimeFormat('en-AU', { ...options, timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z')) : 'No date';

/** Extra fictional rows so search, filters and sorting have something to work on. */
function useSampleRows() {
  const { state, update } = useDemo();
  useEffect(() => {
    update(previous => previous.requests.some(r => r.id === 'R-103') ? previous : { ...previous, requests: [...previous.requests, ...([
      ['R-103', 'Example Parent', 'School student', '5', 'naplan-numeracy', 'Under review', 'Online'],
      ['R-104', 'Example Carer', 'Home education', '6', 'homeschooling-maths', 'Awaiting information', 'Library'],
      ['R-105', 'Example Learner', 'VCE', '', 'vce-maths', 'New', 'Either'],
    ] as const).map(([id, name, category, year, programme, status, format]): TutoringRequest => ({
      id, name, category, year, programme, status, format, email: id.toLowerCase() + '@example.test', phone: '', subject: '', unit: '', suburb: '', timing: '', goals: 'Fictional example.',
      customerId: 'C-' + id, learnerId: 'L-' + id, notes: '', history: ['Fictional request.'],
    }))] });
  }, [update]);
  return state;
}

function Drawer({ title, onClose, children, dirty }: { title: string; onClose: () => void; children: React.ReactNode; dirty?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  const close = () => { if (dirty) setAsking(true); else onClose(); };
  return <dialog ref={ref} className="sheet" aria-label={title} onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === ref.current) close(); }}>
    <div className="sheet-inner">
      <div className="sheet-head"><h2>{title}</h2><button type="button" className="btn btn-outline" onClick={close}>Close</button></div>
      {asking && <div className="sheet-warn" role="alert"><p>You have an unsaved note.</p><button type="button" className="btn btn-danger" onClick={onClose}>Discard it</button><button type="button" className="btn btn-outline" onClick={() => setAsking(false)}>Keep editing</button></div>}
      {children}
    </div>
  </dialog>;
}

function BookingForm({ request, onDone }: { request: TutoringRequest; onDone: (id: string) => void }) {
  const { state, update } = useDemo();
  const [data, setData] = useState<BookingFields>({ ...emptyBooking, customerId: request.customerId, learnerId: request.learnerId, programme: request.programme, format: request.format === 'Library' ? 'Library' : 'Online' });
  const [error, setError] = useState('');
  const set = <K extends keyof BookingFields>(key: K, value: BookingFields[K]) => setData(current => ({ ...current, [key]: value }));
  const clash = data.tutorId && data.date && data.start && data.end && hasConflict(data, state.bookings);
  function save(event: FormEvent) {
    event.preventDefault();
    if (!(minutes(data.start, data.end) > 0)) { setError('End time must be after start time.'); return; }
    const id = recordId('B');
    update(previous => ({ ...previous, bookings: [...previous.bookings, { ...data, id, requestId: request.id, status: 'Draft', history: ['Draft created from ' + request.id + '.'] }],
      requests: previous.requests.map(r => r.id === request.id ? { ...r, status: 'Converted to booking', history: [...r.history, 'Converted to ' + id + '.'] } : r) }));
    onDone(id);
  }
  return <form className="stack" onSubmit={save}>
    <h3>Create a draft booking</h3>
    <fieldset className="tutors"><legend>Assign a tutor</legend>{state.tutors.filter(t => t.active).map(t => <label key={t.id} data-on={data.tutorId === t.id}>
      <input type="radio" name="tutor" required checked={data.tutorId === t.id} onChange={() => set('tutorId', t.id)} /><span><strong>{t.name}</strong>{t.topics}. {t.levels}. {t.formats}.</span></label>)}</fieldset>
    <label>Date<input type="date" required value={data.date} onChange={e => set('date', e.target.value)} /></label>
    <div className="two"><label>Start<input type="time" required value={data.start} onChange={e => set('start', e.target.value)} /></label><label>End<input type="time" required value={data.end} onChange={e => set('end', e.target.value)} /></label></div>
    {clash && <p className="field-error">The tutor or learner already has an overlapping booking.</p>}
    <label>Format<select value={data.format} onChange={e => set('format', e.target.value as BookingFields['format'])}><option>Online</option><option>Library</option></select></label>
    <label>Lesson arrangement<input required value={data.arrangement} onChange={e => set('arrangement', e.target.value)} /></label>
    <div className="two"><label>Fee<input required value={data.fees} onChange={e => set('fees', e.target.value)} /></label><label>Terms reference<input required value={data.terms} onChange={e => set('terms', e.target.value)} /></label></div>
    {error && <p className="field-error" role="alert">{error}</p>}
    <button className="btn btn-primary">Save draft booking</button>
  </form>;
}

function RequestDetail({ id, onClose, openBooking }: { id: string; onClose: () => void; openBooking: (id: string) => void }) {
  const { state, update } = useDemo();
  const request = state.requests.find(r => r.id === id)!;
  const [note, setNote] = useState(request.notes);
  const [closing, setClosing] = useState(false);
  const [message, setMessage] = useState('');
  const change = (patch: Partial<TutoringRequest>, log: string) => {
    update(previous => ({ ...previous, requests: previous.requests.map(r => r.id === id ? { ...r, ...patch, history: [...r.history, log] } : r) }));
    setMessage(log);
  };
  const move = (next: RequestStatus) => { setClosing(false); change({ status: next }, 'Status changed to ' + next + '.'); };
  return <Drawer title={request.id + ', ' + request.name} onClose={onClose} dirty={note !== request.notes}>
    <p><Pill status={request.status} /></p>
    <dl className="facts"><div><dt>Programme</dt><dd>{programmeName(request.programme)}</dd></div><div><dt>Learner</dt><dd>{request.category}{request.year && ', Year ' + request.year}</dd></div>
      <div><dt>Format</dt><dd>{request.format}</dd></div><div><dt>Email</dt><dd>{request.email}</dd></div><div><dt>Goals</dt><dd>{request.goals || 'None given'}</dd></div></dl>
    <p role="status" className="status-line">{message}</p>
    {requestNext[request.status].length > 0 && <div className="actions">{requestNext[request.status].map((next, i) => <button key={next} type="button" className={'btn ' + (next === 'Closed' ? 'btn-quiet-danger' : i === 0 && request.status !== 'Ready for booking' ? 'btn-primary' : 'btn-outline')} onClick={() => next === 'Closed' ? setClosing(true) : move(next)}>{next === 'Closed' ? 'Close request' : 'Mark ' + next.toLowerCase()}</button>)}</div>}
    {closing && <div className="sheet-warn" role="alert"><p>Close {request.id}? A closed request can’t be reopened.</p><button type="button" className="btn btn-danger" onClick={() => move('Closed')}>Close request</button><button type="button" className="btn btn-outline" onClick={() => setClosing(false)}>Keep open</button></div>}
    {request.status === 'Ready for booking' && <BookingForm request={request} onDone={openBooking} />}
    <div className="stack"><label>Internal note<textarea value={note} onChange={e => setNote(e.target.value)} /></label>
      <button type="button" className="btn btn-outline" disabled={note === request.notes} onClick={() => change({ notes: note }, 'Note saved.')}>Save note</button></div>
    <h3>History</h3><ul className="history">{request.history.map((line, i) => <li key={i}>{line}</li>)}</ul>
  </Drawer>;
}

function BookingDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { state, update } = useDemo();
  const booking = state.bookings.find(b => b.id === id)!;
  const [record, setRecord] = useState('');
  const [message, setMessage] = useState({ text: '', error: false });
  const [cancelling, setCancelling] = useState(false);
  const change = (patch: Partial<Booking>, log: string) => {
    update(previous => ({ ...previous, bookings: previous.bookings.map(b => b.id === id ? { ...b, ...patch, history: [...b.history, log] } : b) }));
    setMessage({ text: log, error: false });
  };
  const move = (next: Booking['status']) => {
    const issue = transitionIssue(booking, next, state.bookings);
    if (issue) { setMessage({ text: issue, error: true }); return; }
    setCancelling(false);
    change({ status: next, ...(next === 'Draft' ? { accepted: undefined } : {}) }, 'Status changed to ' + next + '.');
  };
  return <Drawer title={'Booking ' + booking.id} onClose={onClose} dirty={record !== ''}>
    <p><Pill status={booking.status} /></p>
    <dl className="facts"><div><dt>When</dt><dd>{dateText(booking.date)}, {booking.start} to {booking.end}</dd></div><div><dt>Programme</dt><dd>{programmeName(booking.programme)}</dd></div>
      <div><dt>Tutor</dt><dd>{state.tutors.find(t => t.id === booking.tutorId)?.name}</dd></div><div><dt>Arrangement</dt><dd>{booking.arrangement}</dd></div><div><dt>Fee and terms</dt><dd>{booking.fees}. {booking.terms}</dd></div>
      <div><dt>Acceptance</dt><dd>{booking.accepted ? booking.accepted.details : 'Not recorded'}</dd></div></dl>
    {booking.status === 'Awaiting acceptance' && !booking.accepted && <div className="stack"><label>How did the customer accept?<input value={record} onChange={e => setRecord(e.target.value)} /></label>
      <button type="button" className="btn btn-outline" disabled={!record.trim()} onClick={() => { change({ accepted: { details: record.trim(), at: new Date().toISOString() } }, 'Sample acceptance recorded.'); setRecord(''); }}>Record acceptance</button></div>}
    <p role={message.error ? 'alert' : 'status'} className={message.error ? 'field-error' : 'status-line'}>{message.text}</p>
    <div className="actions">{bookingNext[booking.status].map((next, i) => <button key={next} type="button" className={'btn ' + (next === 'Cancelled' ? 'btn-quiet-danger' : i === 0 ? 'btn-primary' : 'btn-outline')} onClick={() => next === 'Cancelled' ? setCancelling(true) : move(next)}>{next === 'Cancelled' ? 'Cancel booking' : next === 'Draft' ? 'Return to draft' : 'Mark ' + next.toLowerCase()}</button>)}</div>
    {cancelling && <div className="sheet-warn" role="alert"><p>Cancel {booking.id}? This can’t be undone.</p><button type="button" className="btn btn-danger" onClick={() => move('Cancelled')}>Cancel booking</button><button type="button" className="btn btn-outline" onClick={() => setCancelling(false)}>Keep booking</button></div>}
    <h3>History</h3><ul className="history">{booking.history.map((line, i) => <li key={i}>{line}</li>)}</ul>
  </Drawer>;
}

function Enquiries({ filter, setFilter, open }: { filter: string; setFilter: (v: string) => void; open: (id: string) => void }) {
  const { state } = useDemo();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'id' | 'name' | 'status'>('id');
  const rows = state.requests.filter(r => (!filter || r.status === filter) && (r.name + ' ' + r.id + ' ' + programmeName(r.programme)).toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a[sort].localeCompare(b[sort]));
  const th = (key: typeof sort, label: string) => <th scope="col" aria-sort={sort === key ? 'ascending' : undefined}><button type="button" onClick={() => setSort(key)}>{label}</button></th>;
  return <>
    <h1>Enquiries</h1>
    <div className="filters"><label>Search<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, reference or programme" /></label>
      <label>Status<select value={filter} onChange={e => setFilter(e.target.value)}><option value="">All statuses</option>{requestStatuses.map(s => <option key={s}>{s}</option>)}</select></label>
      <p role="status">{rows.length} of {state.requests.length} shown</p></div>
    {rows.length ? <table className="grid"><thead><tr>{th('id', 'Reference')}{th('name', 'Customer')}<th scope="col">Programme</th><th scope="col">Format</th>{th('status', 'Status')}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.id}><td data-label="Reference"><button type="button" className="link" onClick={() => open(r.id)}>{r.id}<span className="sr-only">, open {r.name}</span></button></td>
        <td data-label="Customer">{r.name}</td><td data-label="Programme">{programmeName(r.programme)}</td><td data-label="Format">{r.format}</td><td data-label="Status"><Pill status={r.status} /></td></tr>)}</tbody></table>
      : <div className="empty"><h2>No enquiries match</h2><p>Try another name or status.</p><button type="button" className="btn btn-outline" onClick={() => { setSearch(''); setFilter(''); }}>Clear filters</button></div>}
  </>;
}

function Calendar({ open }: { open: (id: string) => void }) {
  const { state } = useDemo();
  const [week, setWeek] = useState('2027-01-18');
  const day = (offset: number) => { const d = new Date(week + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); };
  return <>
    <h1>Calendar</h1>
    <div className="filters"><button type="button" className="btn btn-outline" onClick={() => setWeek(day(-7))}>Previous week</button>
      <button type="button" className="btn btn-outline" onClick={() => setWeek('2027-01-18')}>Sample week</button>
      <button type="button" className="btn btn-outline" onClick={() => setWeek(day(7))}>Next week</button>
      <p role="status">Week of {dateText(week)}. Melbourne time.</p></div>
    <ol className="week" key={week}>{Array.from({ length: 7 }, (_, i) => day(i)).map(date => {
      const items = state.bookings.filter(b => b.date === date && b.status !== 'Cancelled').sort((a, b) => a.start.localeCompare(b.start));
      return <li key={date} data-empty={!items.length}><h2>{dateText(date, { weekday: 'short', day: 'numeric' })}</h2>
        {items.map(b => <button key={b.id} type="button" onClick={() => open(b.id)}><strong>{b.start}</strong>{programmeName(b.programme)}<Pill status={b.status} /></button>)}
        {!items.length && <p>No lessons</p>}</li>;
    })}</ol>
  </>;
}

function Workspace() {
  const state = useSampleRows();
  const [view, setView] = useState<View>('overview');
  const [filter, setFilter] = useState('');
  const [request, setRequest] = useState('');
  const [booking, setBooking] = useState('');
  const [nav, setNav] = useState(false);
  const main = useRef<HTMLElement>(null);
  useEffect(() => { document.title = 'Trigon preview A2: administration'; }, []);
  const show = (next: View, status = '') => { setView(next); setFilter(status); setNav(false); requestAnimationFrame(() => main.current?.focus()); };
  const count = (status: RequestStatus) => state.requests.filter(r => r.status === status).length;
  const queue = [
    ...state.requests.filter(r => r.status === 'New').map(r => ({ id: r.id, who: r.name, what: 'New request, not yet reviewed', open: () => setRequest(r.id) })),
    ...state.requests.filter(r => r.status === 'Ready for booking').map(r => ({ id: r.id, who: r.name, what: 'Ready for a tutor and time', open: () => setRequest(r.id) })),
    ...state.bookings.filter(b => b.status === 'Awaiting acceptance').map(b => ({ id: b.id, who: programmeName(b.programme), what: b.accepted ? 'Accepted, waiting for your confirmation' : 'Waiting for the customer to accept', open: () => setBooking(b.id) })),
    ...state.bookings.filter(b => b.status === 'Draft').map(b => ({ id: b.id, who: programmeName(b.programme), what: 'Draft not yet proposed', open: () => setBooking(b.id) })),
  ];
  return <div className="ops">
    <a className="skip" href="#ops-main">Skip to content</a>
    <div className="ops-bar"><span className="ops-brand"><img src={mark} alt="" width="30" height="26" />Trigon admin</span>
      <button type="button" className="btn btn-outline ops-toggle" aria-expanded={nav} aria-controls="ops-nav" onClick={() => setNav(!nav)}>Menu</button></div>
    <nav id="ops-nav" className="ops-nav" data-open={nav} aria-label="Administration">
      <ul>{views.map(([key, label]) => <li key={key}><button type="button" aria-current={view === key ? 'page' : undefined} onClick={() => show(key)}>{label}</button></li>)}</ul>
      <h2>Current design</h2>
      <ul>{existing.map(([label, path]) => <li key={path}><a href={'/admin/' + path}>{label}</a></li>)}</ul>
      <h2>Restricted</h2><ul><li><a href="/admin/safeguarding">Safeguarding</a></li></ul>
    </nav>
    <main id="ops-main" className="ops-main" tabIndex={-1} ref={main}>
      <p className="banner">Fictional records held in this tab. Refreshing resets them.</p>
      <div className="view" key={view}>
        {view === 'overview' && <>
          <h1>Today’s work</h1>
          <div className="counts">{(['New', 'Under review', 'Awaiting information', 'Ready for booking'] as const).map(status => <button key={status} type="button" onClick={() => show('enquiries', status)}><strong>{count(status)}</strong><span>{status}</span></button>)}
            <button type="button" onClick={() => show('bookings', 'Awaiting acceptance')}><strong>{state.bookings.filter(b => b.status === 'Awaiting acceptance').length}</strong><span>Awaiting acceptance</span></button></div>
          <h2>Needs action</h2>
          {queue.length ? <ul className="queue">{queue.map(item => <li key={item.id}><button type="button" onClick={item.open}><strong>{item.id}</strong><span>{item.who}</span><em>{item.what}</em></button></li>)}</ul> : <div className="empty"><h2>Nothing waiting</h2><p>New requests and unaccepted proposals appear here.</p></div>}
        </>}
        {view === 'enquiries' && <Enquiries filter={filter} setFilter={setFilter} open={setRequest} />}
        {view === 'bookings' && <><h1>Bookings</h1>
          <div className="filters"><label>Status<select value={filter} onChange={e => setFilter(e.target.value)}><option value="">All statuses</option>{Object.keys(bookingNext).map(s => <option key={s}>{s}</option>)}</select></label></div>
          {state.bookings.some(b => !filter || b.status === filter) ? <ul className="queue">{state.bookings.filter(b => !filter || b.status === filter).map(b => <li key={b.id}><button type="button" onClick={() => setBooking(b.id)}><strong>{b.id}</strong><span>{programmeName(b.programme)}, {dateText(b.date)} {b.start}</span><Pill status={b.status} /></button></li>)}</ul>
            : <div className="empty"><h2>No bookings with this status</h2><button type="button" className="btn btn-outline" onClick={() => setFilter('')}>Show all bookings</button></div>}</>}
        {view === 'calendar' && <Calendar open={setBooking} />}
      </div>
    </main>
    {request && <RequestDetail key={request} id={request} onClose={() => setRequest('')} openBooking={id => { setRequest(''); setBooking(id); }} />}
    {booking && <BookingDetail key={booking} id={booking} onClose={() => setBooking('')} />}
  </div>;
}

export function AdminPreview() {
  return <DemoProvider><Workspace /></DemoProvider>;
}
