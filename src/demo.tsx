
import { createContext, useContext, useState, type ReactNode } from 'react';
import { brand, faqs, policies, programmes } from './content';
import { type Booking, type Preference, type RequestStatus } from './workflow';

export interface RequestInput {
  name: string; email: string; phone: string; category: string; year: string;
  subject: string; unit: string; programme: string; format: Preference;
  suburb: string; timing: string; goals: string;
}
export interface TutoringRequest extends RequestInput {
  id: string; customerId: string; learnerId: string; status: RequestStatus; notes: string; history: string[];
}
export interface Customer { id: string; name: string; email: string; phone: string }
export interface Learner { id: string; customerId: string; label: string; category: string; year: string }
export interface Interest {
  id: string; name: string; email: string; phone: string; topics: string; format: Preference;
  suburbs: string; availability: string; experience: string; permission: boolean;
  vacancy: string; status: 'New' | 'In review' | 'Contacted' | 'Closed'; notes: string;
}
export interface Vacancy {
  id: string; title: string; location: string; topics: string; times: string; engagement: string;
  requirements: string; instructions: string; status: 'Draft' | 'Published' | 'Closed';
}
export interface Tutor {
  id: string; name: string; topics: string; levels: string; formats: string; locations: string;
  availability: string; active: boolean; screening: string;
}
export interface ProgrammeEdit {
  intro: string; cta: string; status: 'Draft' | 'Published'; availability: 'Ask about availability' | 'Unavailable';
}
export interface PolicyEdit { draft: string; published: string; status: 'Draft' | 'Approval required' | 'Published'; revision: number }
export interface WebsiteContent { headline: string; subheading: string; about: string; faqQuestion: string; faqAnswer: string; imageCaption: string; showImage: boolean }
export interface Settings {
  displayName: string; contact: string; locations: string; formats: string; communication: string;
  booking: string; timezone: string; social: string;
}
export interface Notice { template: string; recipient: string; text: string }

export interface DemoState {
  requests: TutoringRequest[]; customers: Customer[]; learners: Learner[]; bookings: Booking[];
  tutors: Tutor[]; interests: Interest[]; vacancies: Vacancy[];
  programmes: Record<string, ProgrammeEdit>; policies: Record<string, PolicyEdit>;
  website: WebsiteContent; websiteDraft: WebsiteContent; settings: Settings;
  notices: Notice[]; templates: Record<string, string>;
}
const website: WebsiteContent = {
  headline: 'Make sense of', subheading: 'mathematics.',
  about: 'Trigon provides maths tutoring in Victoria, online and face to face at public libraries. We support school students from Year 3, home-educated learners, university students and people preparing for LANTITE numeracy.',
  faqQuestion: faqs[2].question, faqAnswer: faqs[2].answer, imageCaption: 'A maths lesson at a public library', showImage: true,
};
const customer = { id: 'C-101', name: 'Sample Family', email: 'family@example.test', phone: '' };
const adult = { id: 'C-102', name: 'Sample Adult', email: 'adult@example.test', phone: '' };
const requestBase = { phone: '', subject: '', unit: '', timing: '', suburb: '', notes: '', history: ['Fictional request entered in the prototype.'] };
export const seed: DemoState = {
  customers: [customer, adult],
  learners: [{ id: 'L-101', customerId: customer.id, label: 'Learner A', category: 'School student', year: '7' },
    { id: 'L-103', customerId: customer.id, label: 'Learner B', category: 'Home education', year: '5' },
    { id: 'L-102', customerId: adult.id, label: 'Sample Adult', category: 'University', year: '' }],
  requests: [
    { ...requestBase, id: 'R-101', customerId: customer.id, learnerId: 'L-101', name: customer.name, email: customer.email,
      category: 'School student', year: '7', programme: 'early-intervention', format: 'Either', goals: 'Fractions and place value.', status: 'New' },
    { ...requestBase, id: 'R-102', customerId: adult.id, learnerId: 'L-102', name: adult.name, email: adult.email,
      category: 'University', year: '', programme: 'university-maths', format: 'Online', goals: 'Review differentiation.', status: 'Ready for booking' },
  ],
  bookings: [{
    id: 'B-101', customerId: customer.id, learnerId: 'L-103', programme: 'homeschooling-maths', tutorId: 'T-101',
    date: '2027-01-18', start: '16:00', end: '17:00', format: 'Online', fees: 'Sample fee only',
    arrangement: 'Fictional Zoom arrangement', terms: 'Prototype terms v1', notes: '', status: 'Awaiting acceptance', history: ['Example proposal logged.'],
  }],
  tutors: [
    { id: 'T-101', name: 'Sample Tutor A', topics: 'Number skills and fractions', levels: 'Years 3–9', formats: 'Online and library', locations: 'Sample library', availability: 'Weekday afternoons', active: true, screening: 'Example verified state' },
    { id: 'T-102', name: 'Sample Tutor B', topics: 'Calculus and linear algebra', levels: 'VCE and university', formats: 'Online', locations: 'Online only', availability: 'Weekday evenings', active: true, screening: 'Example verified state' },
  ],
  interests: [],
  vacancies: [{
    id: 'sample-maths-educator', title: 'Sample maths educator', location: 'Victoria', topics: 'Years 7–9 mathematics',
    times: 'Example weekday afternoons', engagement: 'Example casual engagement', requirements: 'Sample role. Explain secondary maths clearly and demonstrate relevant teaching experience.',
    instructions: 'Use the tutor expression of interest to preview the application.', status: 'Draft',
  }],
  programmes: Object.fromEntries(programmes.map(p => [p.slug, { intro: p.intro, cta: p.cta, status: p.review ? 'Draft' : 'Published', availability: p.review ? 'Unavailable' : 'Ask about availability' }])),
  policies: Object.fromEntries(policies.filter(p => p.slug !== 'raise-a-concern').map(p => [p.slug, { draft: '', published: '', status: 'Approval required', revision: 0 }])),
  website, websiteDraft: website,
  settings: { displayName: brand.name, contact: '', locations: '', formats: 'Online, Library', communication: '', booking: '', timezone: brand.timezone, social: '' },
  notices: [],
  templates: {
    'Tutoring acknowledgement': 'Thanks, we’ve received your enquiry. We’ll contact you to discuss tutoring options and next steps.',
    'Proposed booking': 'Please review the proposed lesson details, fee and booking terms.',
    'Booking confirmation': 'Your lesson arrangements are confirmed. Check the agreed time and lesson details.',
    'Booking change': 'Please review the updated lesson arrangements.',
    'Booking cancellation': 'The lesson has been cancelled.',
    'Recruitment acknowledgement': 'Thanks for your expression of interest in tutoring with Trigon.',
  },
};

export interface DemoService {
  state: DemoState;
  update: (change: (previous: DemoState) => DemoState) => void;
  addRequest: (id: string, input: RequestInput, existing?: { customerId: string; learnerId: string }) => void;
  addInterest: (input: Interest) => void;
}

const Store = createContext<DemoService | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, update] = useState(seed);
  const addRequest: DemoService['addRequest'] = (id, input, existing) => {
    const customerId = existing?.customerId ?? 'C-' + id;
    const learnerId = existing?.learnerId ?? 'L-' + id;
    const learner = { id: learnerId, customerId, label: 'Learner for ' + input.name, category: input.category, year: input.year };
    update(previous => ({
      ...previous,
      customers: existing ? previous.customers : [...previous.customers, { id: customerId, name: input.name, email: input.email, phone: input.phone }],
      learners: existing ? previous.learners : [...previous.learners, learner],
      requests: [{ ...input, id, customerId, learnerId, status: 'New', notes: '', history: ['Prototype enquiry created.'] }, ...previous.requests],
      notices: [{ template: 'Tutoring acknowledgement', recipient: id, text: previous.templates['Tutoring acknowledgement'] }, ...previous.notices],
    }));
  };
  const addInterest = (input: Interest) => update(previous => ({
    ...previous, interests: [input, ...previous.interests],
    notices: [{ template: 'Recruitment acknowledgement', recipient: input.id, text: previous.templates['Recruitment acknowledgement'] }, ...previous.notices],
  }));
  return <Store.Provider value={{ state, update, addRequest, addInterest }}>{children}</Store.Provider>;
}
export function useDemo() {
  const value = useContext(Store);
  if (!value) throw new Error('DemoProvider is required');
  return value;
}
export function recordId(prefix: string) { return prefix + '-' + crypto.randomUUID().slice(0, 8); }
export function emailIsFictional(email: string) { return /@(?:[a-z0-9-]+\.)*example\.(?:test|com|org|net)$/i.test(email); }
export const programmeName = (slug: string) => programmes.find(p => p.slug === slug)?.title ?? (slug === 'general' ? 'General Maths Tutoring' : slug === 'unsure' ? 'Unsure' : 'Unassigned');
