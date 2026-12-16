
import { App } from '../app';
import { BookingPreview } from './a2/booking';
import { SystemPage } from './a2/system';
import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/bricolage-grotesque';
import '../styles.css';
import './a2/tokens.css';
import './a2/a2.css';
import '../refinement.css';

const routes: Record<string, { href: string; label: string }> = {
  '': { href: '/', label: 'Home' },
  programme: { href: '/programmes/vce-maths', label: 'Programme' },
  enquire: { href: '/enquire', label: 'Enquiry' },
  careers: { href: '/careers', label: 'Careers' },
  recruitment: { href: '/careers/expression-of-interest', label: 'Recruitment' },
  admin: { href: '/admin', label: 'Administration' },
  booking: { href: '', label: 'Sample booking' },
  system: { href: '', label: 'Motion and components' },
};

export default function Review() {
  const key = window.location.pathname.replace(/\/+$/, '').split('/')[3] ?? '';
  const route = routes[key];
  if (!route) return <App initialUrl="/404" />;
  return <>
    <aside className="a2 a3-review"><div className="previewbar">
      <p>Design Session 3 · Local review</p>
      <nav aria-label="Design review pages">{Object.entries(routes).map(([slug, item]) => <a key={slug}
        href={'/design-review/a3' + (slug ? '/' + slug : '')} aria-current={slug === key ? 'page' : undefined}>{item.label}</a>)}
        <a href="/design-review/a2">Earlier A2 concept</a>
      </nav>
    </div></aside>
    {route.href ? <App initialUrl={route.href + window.location.search} />
      : <main className="a2 a3-interactive">{key === 'booking' ? <BookingPreview /> : <SystemPage />}</main>}
  </>;
}
