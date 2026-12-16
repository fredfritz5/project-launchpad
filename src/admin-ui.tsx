
import { useState, type ReactNode } from 'react';
import { useDemo } from './demo';
import { Brand, ButtonLink } from './public';

export const sections = [
  ['Overview', ''], ['Enquiries', 'enquiries'], ['Customers and learners', 'customers'], ['Bookings', 'bookings'],
  ['Calendar', 'calendar'], ['Tutors', 'tutors'], ['Recruitment', 'recruitment'], ['Vacancies', 'vacancies'],
  ['Programmes', 'programmes'], ['Website content', 'content'], ['Policies', 'policies'], ['Notifications', 'notifications'],
  ['Reports', 'reports'], ['Settings', 'settings'], ['Access management', 'access'], ['Safeguarding', 'safeguarding'],
];
export function AdminLayout({ path, children }: { path: string; children: ReactNode }) {
  const { state } = useDemo();
  const current = path.split('/')[2] ?? '';
  return <div className="admin"><a href="#main" className="skip">Skip to content</a>
    <header className="admin-top dark"><div className="wrap"><Brand name={state.settings.displayName} /><span>Administration prototype · Fictional records</span><a href="/">View website</a></div></header>
    <div className="admin-shell"><nav aria-label="Administration" className="admin-nav">
      {sections.map(([label, key]) => <a aria-current={key === current ? 'page' : undefined} href={'/admin' + (key ? '/' + key : '')} key={key}>{label}</a>)}
    </nav><main id="main" tabIndex={-1} className="admin-main">{children}</main></div>
  </div>;
}
export function AdminHeading({ title, intro, back, action }: { title: string; intro?: string; back?: string; action?: ReactNode }) {
  return <header>{back && <a className="breadcrumb" href={back}>← Back to list</a>}<h1>{title}</h1>
    {intro && <p>{intro}</p>}{action && <div className="admin-actions">{action}</div>}</header>;
}
export function Missing({ back }: { back: string }) {
  return <><AdminHeading title="Record unavailable" intro="This record may belong to a previous prototype session." /><ButtonLink href={back}>Return to the list</ButtonLink></>;
}
export function Table({ headers, rows, empty = 'No records match the current view.' }: { headers: string[]; rows: ReactNode[][]; empty?: string }) {
  return rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label={headers.join(', ')}><table><thead>
    <tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>
    {rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody></table></div> : <p className="note">{empty}</p>;
}
export function Status({ value }: { value: string }) {
  const review = /pending|proposed|awaiting|draft|review|approval|rescheduling|unavailable/i.test(value);
  return <span className="status" data-tone={review ? 'review' : undefined}>{value}</span>;
}
export function DataList({ items }: { items: [string, ReactNode][] }) {
  return <dl>{items.map(([label, value]) => <div key={label} style={{ display: 'contents' }}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl>;
}
export function History({ items }: { items: string[] }) {
  return <>{items.length ? <ol>{items.map((item, i) => <li key={i}>{item}</li>)}</ol> : <p>No activity logged.</p>}</>;
}
export function SearchFilters({ statuses, children }: { statuses: readonly string[]; children: (query: string, status: string) => ReactNode }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  return <><div className="admin-actions">
    <label>Search<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(item => <option key={item}>{item}</option>)}</select></label>
  </div>{children(query.trim().toLowerCase(), status)}</>;
}
export const matches = (query: string, ...values: string[]) => values.some(value => value.toLowerCase().includes(query));
