import { programmes } from '../../content';

export const BASE = '/design-review/a2';

export type LearnerId = 'primary' | 'secondary' | 'home' | 'vce' | 'uni' | 'teacher' | 'unsure' | 'tutor' | 'adult';

export interface Learner {
  id: LearnerId;
  label: string;
  hint: string;
  category: string;
  years?: number[];
}

export const learners: Learner[] = [
  { id: 'primary', label: 'My primary school child', hint: 'Years 3 to 6', category: 'School student', years: [3, 4, 5, 6] },
  { id: 'secondary', label: 'My secondary school child', hint: 'Years 7 to 10', category: 'School student', years: [7, 8, 9, 10] },
  { id: 'home', label: 'We home educate', hint: 'Maths as a subject', category: 'Home education' },
  { id: 'vce', label: 'I’m doing VCE', hint: 'Or my child is', category: 'VCE' },
  { id: 'uni', label: 'I’m at university', hint: 'Calculus, linear algebra', category: 'University' },
  { id: 'teacher', label: 'I’m training to teach', hint: 'LANTITE numeracy', category: 'LANTITE' },
  { id: 'adult', label: 'I’m an adult learner', hint: 'General maths support', category: 'Adult learner' },
  { id: 'unsure', label: 'I’m not sure yet', hint: 'Help me choose', category: '' },
  { id: 'tutor', label: 'I want to tutor', hint: 'Work with Trigon', category: '' },
];

export const programmeBySlug = (slug: string) => programmes.find(item => item.slug === slug);

/** Card copy from the client brief. */
export const summaries: Record<string, string> = {
  'homeschooling-maths': 'Structured subject support for home education',
  'early-intervention': 'Gaps in foundational skills',
  'naplan-numeracy': 'Numeracy for Years 3, 5, 7 and 9',
  'selective-entry': 'Mathematics and quantitative reasoning',
  'vce-maths': 'Coursework and assessment preparation',
  'university-maths': 'Calculus and linear algebra',
  'lantite-numeracy': 'Numeracy for teacher education students',
};

export const groups = [
  { title: 'School years', slugs: ['early-intervention', 'naplan-numeracy', 'selective-entry'] },
  { title: 'Home education', slugs: ['homeschooling-maths'] },
  { title: 'VCE, university and teaching', slugs: ['vce-maths', 'university-maths', 'lantite-numeracy'] },
];

/** Which programmes to show. Year limits follow the programme definitions; nothing is inferred beyond them. */
export function recommend(learner: LearnerId, year?: number): { slugs: string[]; note: string } {
  switch (learner) {
    case 'primary':
    case 'secondary': {
      const slugs = ['early-intervention'];
      if (!year || [3, 5, 7, 9].includes(year)) slugs.push('naplan-numeracy');
      if (learner === 'secondary' && (!year || year === 8)) slugs.push('selective-entry');
      const note = !year ? 'Choose a year to narrow this down.'
        : year === 8 ? 'Year 8 is the entry point for selective entry preparation.'
          : [3, 5, 7, 9].includes(year) ? 'Year ' + year + ' is a NAPLAN year.'
            : 'General maths tutoring is also available to ask about.';
      return { slugs, note };
    }
    case 'home': return { slugs: ['homeschooling-maths', 'early-intervention'], note: 'Early intervention applies from Year 3 if foundations need attention.' };
    case 'vce': return { slugs: ['vce-maths'], note: 'Tell us your subject and unit when you enquire.' };
    case 'uni': return { slugs: ['university-maths'], note: 'Tell us your unit or topic.' };
    case 'teacher': return { slugs: ['lantite-numeracy'], note: 'This covers the numeracy component only.' };
    default: return { slugs: [], note: '' };
  }
}

export type EnquiryContext = { learner?: string; year?: number | string; programme?: string; subject?: string; unit?: string };

export function enquireLink(context: EnquiryContext = {}, base = BASE) {
  const query = new URLSearchParams();
  Object.entries(context).forEach(([key, value]) => { if (value) query.set(key, String(value)); });
  return base + '/enquire' + (query.size ? '?' + query : '');
}
export function programmeLink(slug: string, context: { learner?: string; year?: number } = {}, base = BASE) {
  const query = new URLSearchParams();
  if (context.learner) query.set('learner', context.learner);
  if (context.year) query.set('year', String(context.year));
  return (base ? base + '/programme/' : '/programmes/') + slug + (query.size ? '?' + query : '');
}
