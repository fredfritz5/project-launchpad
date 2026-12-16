
import { useEffect, useState, type ReactNode } from 'react';
import { metadata } from './content';
import { DemoProvider } from './demo';
import { About, Careers, NotFound, Policies, Programmes, PublicLayout, VacancyPage } from './public';
import { Confirmation, InterestForm } from './forms';
import { RefinedEnquiry, RefinedHome, RefinedProgramme } from './refinement';
import { AdminLayout, Missing } from './admin-ui';
import { Access, ContentManager, Notifications, PolicyManager, ProgrammeManager, Recruitment, Reports, SettingsPage, Tutors, Vacancies } from './admin-content';
import { Bookings, Calendar, Customers, Enquiries, Overview } from './admin-operations';

export function App({ initialUrl }: { initialUrl: string }) {
  const [location, setLocation] = useState(initialUrl);
  const url = new URL(location, 'https://trigon.invalid');
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const parts = path.split('/');
  const [, root, section, id, action] = parts;
  const admin = root === 'admin';
  const go = (href: string) => {
    if (href === window.location.pathname + window.location.search + window.location.hash) return;
    window.history.pushState(null, '', href);
    setLocation(href);
  };
  useEffect(() => {
    const pop = () => setLocation(window.location.pathname + window.location.search + window.location.hash);
    function intercept(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return;
      const target = new URL(link.href);
      if (target.origin !== window.location.origin || target.pathname.startsWith('/assets/') || target.pathname.startsWith('/design-review')) return;
      if (target.hash && target.pathname === window.location.pathname && target.search === window.location.search) return;
      event.preventDefault();
      go(target.pathname + target.search + target.hash);
    }
    document.addEventListener('click', intercept);
    window.addEventListener('popstate', pop);
    return () => { document.removeEventListener('click', intercept); window.removeEventListener('popstate', pop); };
  }, []);
  useEffect(() => {
    const page = metadata(path);
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', page.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', page.description);
    document.querySelector('link[rel="canonical"]')?.remove();
    document.querySelector('meta[property="og:url"]')?.remove();
    if (page.canonical) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = page.canonical;
      document.head.append(canonical);
      const openGraphUrl = document.createElement('meta');
      openGraphUrl.setAttribute('property', 'og:url');
      openGraphUrl.content = page.canonical;
      document.head.append(openGraphUrl);
    }
  }, [path]);
  useEffect(() => {
    if (location === initialUrl) return;
    const anchor = new URL(location, 'https://trigon.invalid').hash.slice(1);
    const section = anchor && document.getElementById(anchor);
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [location, initialUrl]);

  let screen: ReactNode = <NotFound />;
  if (admin) {
    const validAdminRoute = !action || (section === 'bookings' && action === 'edit') || (['vacancies', 'programmes'].includes(section) && action === 'preview');
    if (validAdminRoute && parts.length <= 5) {
      switch (section) {
        case undefined: screen = <Overview />; break;
        case 'enquiries': screen = <Enquiries id={id} go={go} />; break;
        case 'customers': screen = <Customers id={id} />; break;
        case 'bookings': screen = <Bookings id={id} edit={action === 'edit'} search={url.search} go={go} />; break;
        case 'calendar': if (!id) screen = <Calendar />; break;
        case 'tutors': screen = <Tutors id={id} />; break;
        case 'recruitment': screen = <Recruitment id={id} key={id} />; break;
        case 'vacancies': screen = <Vacancies id={id} preview={action === 'preview'} go={go} key={id} />; break;
        case 'programmes': screen = <ProgrammeManager id={id} preview={action === 'preview'} key={id} />; break;
        case 'content': if (!id) screen = <ContentManager />; break;
        case 'policies': screen = <PolicyManager id={id} key={id} />; break;
        case 'notifications': if (!id) screen = <Notifications />; break;
        case 'reports': if (!id) screen = <Reports />; break;
        case 'settings': if (!id) screen = <SettingsPage />; break;
        case 'access': if (!id) screen = <Access />; break;
        case 'safeguarding': if (!id) screen = <Access safeguarding />; break;
        default: screen = <Missing back="/admin" />;
      }
    }
  } else if (path === '/') screen = <RefinedHome />;
  else if (path === '/about') screen = <About />;
  else if (path === '/programmes') screen = <Programmes />;
  else if (root === 'programmes' && section && !id) screen = <RefinedProgramme key={location} slug={section} search={url.search} />;
  else if (path === '/careers') screen = <Careers />;
  else if (root === 'careers' && section === 'vacancies' && id && !action) screen = <VacancyPage id={id} />;
  else if (path === '/careers/expression-of-interest') screen = <InterestForm key={url.search} search={url.search} go={go} />;
  else if (path === '/careers/confirmation') screen = <Confirmation recruitment search={url.search} />;
  else if (path === '/enquire') screen = <RefinedEnquiry key={url.search} search={url.search} go={go} />;
  else if (path === '/enquire/confirmation') screen = <Confirmation search={url.search} />;
  else if (root === 'policies' && !id) screen = <Policies slug={section} />;
  return <DemoProvider>{admin ? <AdminLayout path={path}>{screen}</AdminLayout> : <PublicLayout path={path}>{screen}</PublicLayout>}</DemoProvider>;
}
