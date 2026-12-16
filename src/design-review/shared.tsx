import { useEffect, useRef, useState } from 'react';
import { faqs, libraryRule, programmes, type Programme } from '../content';

export { faqs, libraryRule };

/** Programmes still under review are named but not linked until availability is confirmed. */
export const programme = (slug: string): Programme => programmes.find(item => item.slug === slug)!;
export const allProgrammes = programmes;

export const enquireHref = (slug?: string) => '/enquire' + (slug ? '?programme=' + slug : '');

export const arrangementSteps = [
  { title: 'Tell us what you need', text: 'Send an enquiry with the learner’s level, the topics and whether you prefer online or library lessons.' },
  { title: 'We review it and talk it through', text: 'We discuss suitability, tutor availability, location and fees with you.' },
  { title: 'We propose arrangements', text: 'You receive a tutor, time, place or Zoom details, fee and booking terms to consider.' },
  { title: 'You accept, then we confirm', text: 'Nothing is booked until your acceptance is recorded and Trigon confirms the lesson.' },
];

export const safetyStatement = 'Trigon is committed to the safety and wellbeing of children and young people in every lesson, online and in person. We have zero tolerance for child abuse, harm and racism.';
export const safetyListening = 'We listen to children and involve families in decisions about their learning and safety.';

export const footerLinks = [
  { href: '/enquire', label: 'Contact about tutoring' },
  { href: '/programmes', label: 'Programmes' },
  { href: '/about', label: 'About us' },
  { href: '/careers', label: 'Careers' },
  { href: '/policies', label: 'Policies' },
  { href: '/policies/child-safety', label: 'Child safety' },
  { href: '/policies/raise-a-concern', label: 'Raise a child safety concern' },
  { href: '/policies/privacy', label: 'Privacy Policy' },
  { href: '/policies/terms', label: 'Terms and Booking Policy' },
];

const navLinks = [
  { href: '#programmes', label: 'Programmes' },
  { href: '#teaching', label: 'How we teach' },
  { href: '#arranging', label: 'Arranging lessons' },
  { href: '/about', label: 'About us' },
  { href: '/careers', label: 'Careers' },
  { href: '/policies', label: 'Policies' },
];

/** Behaviour only. Each concept styles the button and links itself. */
export function MainNav({ prefix }: { prefix: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <>
    <button ref={toggle} type="button" className={prefix + '-toggle'} aria-expanded={open} aria-controls="concept-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    <nav id="concept-nav" className={prefix + '-nav'} aria-label="Main navigation" data-open={open}>
      {navLinks.map(link => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
    </nav>
  </>;
}

export function DevBar({ current }: { current: 'a' | 'b' | 'c' }) {
  return <aside className="devbar" aria-label="Design review">
    <p>Development preview of concept {current.toUpperCase()}. Not part of the live website.</p>
    <nav aria-label="Design concepts">
      <a href="/design-review">Compare</a>
      {(['a', 'b', 'c'] as const).map(id => <a key={id} href={'/design-review/concept-' + id} aria-current={id === current ? 'page' : undefined}>{id.toUpperCase()}</a>)}
    </nav>
  </aside>;
}
