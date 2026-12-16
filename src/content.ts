
export const brand = {
  name: 'Trigon',
  mark: '/trigon-mark.png',
  favicon: '/trigon-mark.png',
  location: 'Victoria, Australia',
  timezone: 'Australia/Melbourne',
  contact: '',
  socials: [] as { label: string; url: string }[],
  origin: import.meta.env?.VITE_SITE_ORIGIN ?? '',
};

export const libraryRule = 'For in-person lessons involving a child, a parent or carer must remain nearby in the library’s public space throughout the lesson.';
export const demoNotice = 'Review prototype. Use fictional details only. No message is sent.';
export const acknowledgement = 'Thanks, we’ve received your enquiry. We’ll contact you to discuss tutoring options and next steps.';

export interface Programme {
  slug: string;
  title: string;
  audience: string;
  intro: string;
  support: string[];
  boundary: string;
  cta: string;
  review?: boolean;
  resource?: { title: string; url: string };
}

export const programmes: Programme[] = [
  {
    slug: 'homeschooling-maths', title: 'Homeschooling Maths', audience: 'Victorian home-educating families',
    intro: 'Structured maths subject support based on your child’s current skills and the goals you share with us.',
    support: ['An initial discussion and short skills check.', 'A maths learning plan with agreed priorities, informed by the Victorian Curriculum F–10 Version 2.0 where appropriate.', 'Direct instruction, guided problem-solving and independent practice.', 'Between-session activities and progress summaries with suggested next steps.', 'Help organising mathematics goals, resources, work samples and progress summaries as evidence for VRQA purposes.'],
    boundary: 'Families remain responsible for overall home education registration, planning across learning areas and any documentation submitted to VRQA.',
    cta: 'Enquire about homeschooling maths',
  },
  {
    slug: 'early-intervention', title: 'Early Intervention', audience: 'Students from Year 3',
    intro: 'A gap in place value can show up later in decimal calculations. We identify the gaps getting in the way and teach the skills in a manageable sequence.',
    support: ['Short tasks and a discussion about current understanding and recent classwork.', 'Targeted work on place value, the four operations, fractions, early algebra or related skills.', 'Worked examples, guided practice and independent learning checks.', 'Progress reviews and practical recommendations.'],
    boundary: 'This is educational support. Clinical diagnosis and therapy are outside the programme scope.',
    cta: 'Enquire about early intervention',
  },
  {
    slug: 'naplan-numeracy', title: 'NAPLAN Numeracy Preparation', audience: 'Years 3, 5, 7 and 9',
    intro: 'Strengthen the mathematics behind NAPLAN numeracy questions and become familiar with the task format.',
    support: ['Revise relevant number, measurement, space, statistics and probability concepts.', 'Practise interpreting questions, choosing a problem-solving strategy and checking answers.', 'Work through sample-style questions and review mistakes.'],
    boundary: 'Sessions focus on numeracy.',
    cta: 'Enquire about NAPLAN numeracy',
    resource: { title: 'Official NAPLAN public demonstration site', url: 'https://nap.edu.au/naplan/public-demonstration-site' },
  },
  {
    slug: 'selective-entry', title: 'Selective Entry High School Preparation', audience: 'Year 8 students seeking Year 9 entry in Victoria',
    intro: 'Develop mathematical and quantitative reasoning skills for unfamiliar questions.',
    support: ['A short skills check to choose priorities.', 'Unfamiliar problems involving numbers, patterns and shapes.', 'Timed practice, error review and efficient reasoning strategies.'],
    boundary: 'The programme covers mathematics and quantitative reasoning. Admission decisions are made through the official selection process.',
    cta: 'Enquire about selective entry preparation', review: true,
  },
  {
    slug: 'vce-maths', title: 'VCE Maths Study Help', audience: 'VCE students',
    intro: 'Bring a VCE Mathematics topic, a question you find difficult or a list of concepts to revise.',
    support: ['Concept explanations and practice on multi-step questions.', 'Study planning for coursework, SACs and examinations.', 'Practice choosing methods, showing reasoning and using approved technology where relevant.'],
    boundary: 'Ask about availability for your subject and unit in General Mathematics, Mathematical Methods or Specialist Mathematics.',
    cta: 'Enquire about VCE maths',
  },
  {
    slug: 'university-maths', title: 'University Maths Help', audience: 'University students',
    intro: 'Work through the concepts and methods behind your unit’s problems, and develop an independent study routine.',
    support: ['Calculus, including differentiation and integration.', 'Linear algebra, including vectors, matrices and systems of equations.', 'Worked examples, practice and independent mathematical reasoning.'],
    boundary: 'Tell us your unit or topic so we can discuss suitable support.',
    cta: 'Enquire about university maths',
  },
  {
    slug: 'lantite-numeracy', title: 'LANTITE Numeracy Preparation', audience: 'Initial teacher education students',
    intro: 'Prepare for the numeracy component of the Literacy and Numeracy Test for Initial Teacher Education Students.',
    support: ['Identify priority topics and practise percentages and measurement.', 'Interpret tables and graphs.', 'Apply practical reasoning strategies to targeted numeracy questions.'],
    boundary: 'This programme covers the numeracy component.',
    cta: 'Enquire about LANTITE numeracy',
  },
];

export const policies = [
  { slug: 'child-safety', title: 'Child Safety', description: 'Safe arrangements for online and library lessons.' },
  { slug: 'code-of-conduct', title: 'Code of Conduct', description: 'Conduct and communication during tutoring.' },
  { slug: 'privacy', title: 'Privacy Policy', description: 'How information supplied to Trigon is intended to be handled.' },
  { slug: 'terms', title: 'Terms and Booking Policy', description: 'Lesson arrangements, fees and booking terms.' },
  { slug: 'complaints', title: 'Complaints and Feedback', description: 'How to locate the relevant contact once approved.' },
  { slug: 'raise-a-concern', title: 'Raise a Child Safety Concern', description: 'Immediate danger guidance and reporting route status.' },
];

export const faqs = [
  { question: 'Where do lessons take place?', answer: 'Tutoring can take place online or face to face at Victorian public libraries, depending on availability. ' + libraryRule },
  { question: 'Can I book on the website?', answer: 'Use the form to enquire. Trigon discusses availability, fees and arrangements with you directly and confirms any booking separately.' },
  { question: 'What if I’m unsure which programme fits?', answer: 'Choose Unsure in the enquiry form and describe the maths support you’re looking for.' },
];

export const pageTitles: Record<string, string> = {
  '/': 'Specialist maths tutoring in Victoria', '/about': 'About Us', '/programmes': 'Maths Programmes',
  '/careers': 'Careers', '/careers/expression-of-interest': 'Tutor Expression of Interest',
  '/enquire': 'Request Tutoring', '/enquire/confirmation': 'Tutoring Enquiry Preview',
  '/careers/confirmation': 'Expression of Interest Preview', '/policies': 'Policies', '/404': 'Page Not Found',
  ...Object.fromEntries(programmes.map(p => ['/programmes/' + p.slug, p.title])),
  ...Object.fromEntries(policies.map(p => ['/policies/' + p.slug, p.title])),
};

export function metadata(path: string) {
  const programme = programmes.find(item => '/programmes/' + item.slug === path);
  const policy = policies.find(item => '/policies/' + item.slug === path);
  const isAdmin = path.startsWith('/admin');
  const descriptions: Record<string, string> = {
    '/': 'Specialist maths tutoring in Victoria for school, home education, VCE, university and LANTITE learners.',
    '/about': 'Learn how Trigon teaches mathematics and supports learners online and at Victorian public libraries.',
    '/programmes': 'Explore Trigon’s specialist mathematics programmes for school, home education, VCE, university and teacher education.',
    '/careers': 'Explore tutoring and educator opportunities with Trigon in Victoria.',
    '/enquire': 'Tell Trigon what maths support you or your child needs and your preferred lesson format.',
    '/policies': 'Find Trigon policy review pages and child safety information.',
  };
  return {
    title: (pageTitles[path] ?? (isAdmin ? 'Administration Prototype' : 'Page Not Found')) + ' | ' + brand.name,
    description: programme?.intro ?? policy?.description ?? descriptions[path] ?? 'Trigon mathematics education in Victoria, Australia.',
    canonical: brand.origin && pageTitles[path] && !path.includes('/confirmation') && path !== '/404' && !programme?.review
      ? new URL(path, brand.origin).href
      : '',
  };
}
