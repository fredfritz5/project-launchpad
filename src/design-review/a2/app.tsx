import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './tokens.css';
import './a2.css';
import mark from '../assets/client-mark.png';
import { footerLinks } from '../shared';
import { BASE, enquireLink, groups, programmeBySlug, programmeLink, summaries } from './data';
import { Home } from './home';
import { ProgrammeDetail } from './programme';
import { Enquiry } from './enquire';
import { BookingPreview } from './booking';
import { AdminPreview } from './admin';
import { SystemPage } from './system';

const current = () => window.location.pathname.replace(/\/+$/, '') + window.location.search;

/** Client-side routing inside the preview only, with a short cross-fade where the browser supports it. */
function useRoute() {
  const [url, setUrl] = useState(current);
  useEffect(() => {
    function show(scroll: boolean) {
      const apply = () => flushSync(() => setUrl(current()));
      const after = () => {
        const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
        if (target) target.scrollIntoView();
        else if (scroll) { window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }
      };
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !still) void document.startViewTransition(apply).updateCallbackDone.then(after);
      else { apply(); after(); }
    }
    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.target) return;
      const next = new URL(link.href);
      if (next.origin !== window.location.origin || !next.pathname.startsWith(BASE)) return;
      if (next.hash && next.pathname.replace(/\/+$/, '') === window.location.pathname.replace(/\/+$/, '')) return;
      event.preventDefault();
      window.history.pushState(null, '', next.pathname + next.search + next.hash);
      show(true);
    }
    const pop = () => show(false);
    document.addEventListener('click', click);
    window.addEventListener('popstate', pop);
    return () => { document.removeEventListener('click', click); window.removeEventListener('popstate', pop); };
  }, []);
  const [path, search = ''] = url.split('?');
  return { path, params: new URLSearchParams(search), url };
}

export function Brand() {
  return <a className="brand" href={BASE} aria-label="Trigon Maths Education, preview home">
    <img src={mark} alt="" width="46" height="40" />
    <span><strong>Trigon</strong><small>Maths Education</small></span>
  </a>;
}

function ProgrammeGroups() {
  return <>{groups.map(group => <div key={group.title} className="menu-group">
    <h2>{group.title}</h2>
    <ul>{group.slugs.map(slug => {
      const item = programmeBySlug(slug)!;
      return <li key={slug}><a href={programmeLink(slug)}><strong>{item.title}</strong>
        <span>{summaries[slug]}{item.review && '. Availability being confirmed'}</span></a></li>;
    })}</ul>
  </div>)}</>;
}

const links = [
  { href: BASE + '#teaching', label: 'How we teach' },
  { href: BASE + '#arranging', label: 'Arranging lessons' },
  { href: '/about', label: 'About' },
  { href: '/careers', label: 'Careers' },
];

function Header({ path, url }: { path: string; url: string }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { setMenu(false); drawer.current?.close(); }, [url]);
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 8);
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMenu(false); trigger.current?.focus(); } };
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) setMenu(false);
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); };
  }, [menu]);
  return <header className="header" data-scrolled={scrolled || menu}>
    <div className="wrap header-row">
      <Brand />
      <nav className="header-nav" aria-label="Main">
        <button ref={trigger} type="button" className="header-link" aria-expanded={menu} aria-controls="programme-menu" data-current={path.includes('/programme/')} onClick={() => setMenu(!menu)}>
          Programmes <svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M0 0h10L5 6z" /></svg>
        </button>
        <div ref={panel} id="programme-menu" className="mega" hidden={!menu}>
          <div className="wrap mega-grid">
            <ProgrammeGroups />
            <div className="mega-aside"><p>Not sure where to start?</p><a className="btn btn-outline" href={BASE + '#finder'} onClick={() => setMenu(false)}>Use the programme finder</a></div>
          </div>
        </div>
        {links.map(link => <a key={link.href} className="header-link" href={link.href}>{link.label}</a>)}
      </nav>
      <a className="btn btn-primary header-cta" href={enquireLink()} aria-current={path.endsWith('/enquire') ? 'page' : undefined}><span>Enquire<span className="long"> about classes</span></span></a>
      <button type="button" className="btn btn-outline menu-button" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>Menu</button>
    </div>
    <dialog ref={drawer} className="drawer" aria-label="Menu" onClick={event => { if (event.target === drawer.current || (event.target as Element).closest('a')) drawer.current?.close(); }}>
      <div className="drawer-inner">
        <div className="drawer-top"><strong>Menu</strong><button type="button" className="btn btn-outline" onClick={() => drawer.current?.close()}>Close</button></div>
        <a className="btn btn-primary" href={enquireLink()}>Enquire about classes</a>
        <a className="drawer-link" href={BASE + '#finder'}>Help me choose a programme</a>
        <ProgrammeGroups />
        <div className="drawer-links">{links.map(link => <a key={link.href} className="drawer-link" href={link.href}>{link.label}</a>)}
          <a className="drawer-link" href="/policies/child-safety">Child safety</a></div>
      </div>
    </dialog>
  </header>;
}

function Footer() {
  return <footer className="footer"><div className="wrap footer-grid">
    <div><p className="footer-name">Trigon Maths Education</p><p>Specialist mathematics tutoring in Victoria, Australia. Online and at public libraries.</p>
      <p>If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</p></div>
    <ul>{footerLinks.map(link => <li key={link.href}><a href={link.href === '/enquire' ? enquireLink() : link.href}>{link.label}</a></li>)}</ul>
  </div></footer>;
}

function PreviewBar({ path }: { path: string }) {
  const pages = [['', 'Home'], ['/programme/vce-maths', 'Programme'], ['/enquire', 'Enquiry'], ['/booking', 'Booking'], ['/admin', 'Admin'], ['/system', 'Motion and components']];
  return <aside className="previewbar" aria-label="Design preview">
    <p>Development preview A2</p>
    <nav aria-label="Preview screens">
      {pages.map(([to, label]) => <a key={to} href={BASE + to} aria-current={path === BASE + to ? 'page' : undefined}>{label}</a>)}
      <a href="/design-review">Concepts A, B, C</a>
    </nav>
  </aside>;
}

export default function App() {
  const { path, params, url } = useRoute();
  const [root, slug] = path.slice(BASE.length).split('/').filter(Boolean);
  let screen: ReactNode;
  if (!root) screen = <Home />;
  else if (root === 'programme' && slug && programmeBySlug(slug)) screen = <ProgrammeDetail key={url} slug={slug} params={params} />;
  else if (root === 'enquire') screen = <Enquiry key={url} params={params} />;
  else if (root === 'booking') screen = <BookingPreview />;
  else if (root === 'system') screen = <SystemPage />;
  else if (root !== 'admin') screen = <section className="wrap section"><h1>That preview screen doesn’t exist</h1><p><a href={BASE}>Go to the preview home</a></p></section>;
  if (root === 'admin') return <div className="a2"><PreviewBar path={path} /><AdminPreview /></div>;
  return <div className="a2">
    <a className="skip" href="#main">Skip to content</a>
    <PreviewBar path={path} />
    <Header path={path} url={url} />
    <main id="main" tabIndex={-1}>{screen}</main>
    <Footer />
  </div>;
}
