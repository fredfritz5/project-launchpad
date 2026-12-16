
import { useState } from 'react';
import { faqs, programmes } from './content';
import { recordId, useDemo } from './demo';
import { ButtonLink, ProgrammePage } from './public';
import { EditorialPhoto } from './photography';
import { Finder, Formats } from './design-review/a2/home';
import { TeachingDemo } from './design-review/a2/demo';
import { Enquiry } from './design-review/a2/enquire';
import { ProgrammeDetail } from './design-review/a2/programme';
import type { LearnerId } from './design-review/a2/data';

const pathways = {
  family: { name: 'Parents and carers', detail: 'Primary, secondary and home education', initial: 'primary', choices: ['primary', 'secondary', 'home', 'vce', 'unsure'] },
  learners: { name: 'Students and adult learners', detail: 'VCE, university and LANTITE numeracy', initial: 'vce', choices: ['vce', 'uni', 'teacher', 'adult', 'unsure'] },
} as const satisfies Record<string, { name: string; detail: string; initial: LearnerId; choices: readonly LearnerId[] }>;

export function RefinedHome() {
  const { state } = useDemo();
  const { website } = state;
  const [audience, setAudience] = useState<keyof typeof pathways>('family');
  const path = pathways[audience];
  const listed = (slug: string) => state.programmes[slug]?.status === 'Published' && state.programmes[slug]?.availability !== 'Unavailable';
  return <>
    <section className="editorial-hero">
      <div className={'wrap editorial-hero-grid' + (website.showImage ? '' : ' text-only')}>
        <div className="editorial-intro">
          <p className="eyebrow">Specialist maths tutoring · Victoria</p>
          <h1>{website.headline} <em>{website.subheading}</em></h1>
          <p className="lead">Maths tutoring from Year 3 through university, including home education and LANTITE numeracy. Online or at a Victorian public library.</p>
          <div className="actions"><ButtonLink href="/enquire">Request tutoring</ButtonLink><a className="text-link" href="#finder">Find a programme <span aria-hidden="true">↓</span></a></div>
        </div>
        {website.showImage && <EditorialPhoto subject="school" priority caption={website.imageCaption} />}
      </div>
    </section>
    <nav className="pathway-rail" aria-label="Find your pathway"><div className="wrap">
      {Object.entries(pathways).map(([key, item]) => <a href="#finder" key={key} onClick={() => setAudience(key as keyof typeof pathways)}>
        <span><strong>{item.name}</strong><small>{item.detail}</small></span><span aria-hidden="true">↘</span>
      </a>)}
      <a href="/careers"><span><strong>Teach with Trigon</strong><small>Vacancies and expressions of interest</small></span><span aria-hidden="true">↗</span></a>
    </div></nav>

    <section className="section discovery" id="finder" aria-labelledby="discovery-heading"><div className="wrap">
      <div className="discovery-intro"><div><p className="eyebrow">Programme finder</p><h2 id="discovery-heading">Where should we start?</h2></div>
        <div><p>Start with who the lessons are for. Choose a year or course to see what fits.</p><a className="text-link" href="/programmes">Browse all programmes <span aria-hidden="true">↗</span></a></div></div>
      <div className="audience-options" role="group" aria-label="Whose learning needs">
        {Object.entries(pathways).map(([key, item]) => <button key={key} type="button" className="button outline" aria-pressed={key === audience} onClick={() => setAudience(key as keyof typeof pathways)}>{item.name}</button>)}
      </div>
      <div className="a2 a3-interactive"><Finder key={audience} main initial={path.initial} choices={path.choices} programmeOpen={listed} /></div>
    </div></section>

    <section className="section teaching-feature" id="teaching"><div className="wrap">
      <div className="teaching-head"><div><p className="eyebrow">How we teach</p><h2>Find the step that’s holding things up.</h2></div>
      <div><p>We find out what a learner already understands, explain the reasoning and practise together. Then we check what they can do on their own.</p><a className="text-link" href="/about">Our teaching approach <span aria-hidden="true">↗</span></a></div></div>
      <div className="a2 a3-interactive"><TeachingDemo /></div>
    </div></section>
    <div className="a2 a3-interactive formats-feature"><Formats /></div>

    <section className="section arrangements" id="arranging"><div className="wrap split">
      <div><p className="eyebrow">Arranging lessons</p><h2>Start with a conversation.</h2><ButtonLink href="/enquire">Tell us what you need</ButtonLink></div>
      <ol className="arrangement-list">
        <li><strong>Send an enquiry</strong><p>Tell us your year level or course, the maths topic and your preferred lesson format.</p></li>
        <li><strong>Discuss the options</strong><p>Trigon talks through the right support, tutor availability, the location and fees.</p></li>
        <li><strong>Agree on the arrangements</strong><p>Trigon confirms any booking separately after you agree to the proposed lesson.</p></li>
      </ol>
    </div></section>

    <section className="section educator-feature"><div className="wrap educator-grid">
      <EditorialPhoto subject="educator" />
      <div><p className="eyebrow">For mathematics educators</p><h2>Teach with Trigon.</h2>
        <p>Help learners make sense of mathematics in online lessons or at Victorian public libraries. We welcome educators who explain ideas clearly, adapt their teaching and communicate professionally with families.</p>
        <p>Role-appropriate screening applies before working with students.</p>
        <div className="actions"><ButtonLink href="/careers#vacancies">View vacancies</ButtonLink><a className="text-link" href="/careers/expression-of-interest">Express interest <span aria-hidden="true">↗</span></a></div>
      </div>
    </div></section>

    <section className="section wrap split">
      <div><p className="eyebrow">Child safety</p><h2>Safety in every lesson.</h2></div>
      <div><p>Trigon is committed to the safety and wellbeing of children and young people during online and in-person lessons.</p>
        <p><a className="text-link" href="/policies/child-safety">Child safety information</a> · <a className="text-link" href="/policies/raise-a-concern">Raise a child safety concern</a></p></div>
    </section>
    <section className="section tint"><div className="wrap split"><div><h2>Questions before you enquire?</h2></div><div className="faq">
      {[...faqs.slice(0, 2), { question: website.faqQuestion, answer: website.faqAnswer }].map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
    </div></div></section>
    <section className="section dark final-enquiry"><div className="wrap split"><h2>What are you working on?</h2><div><p>Tell us where you’re getting stuck or what you want to practise.</p><ButtonLink href="/enquire">Request tutoring</ButtonLink></div></div></section>
  </>;
}

export function RefinedProgramme({ slug, search }: { slug: string; search: string }) {
  const { state } = useDemo();
  const config = state.programmes[slug];
  if (!config || config.status !== 'Published' || config.availability === 'Unavailable') return <ProgrammePage slug={slug} />;
  const listings = new Set(programmes.filter(item => state.programmes[item.slug].status === 'Published').map(item => item.slug));
  const subject = ['university-maths', 'vce-maths', 'lantite-numeracy'].includes(slug) ? 'university' : slug === 'homeschooling-maths' ? 'school' : undefined;
  return <div className="a2 a3-interactive"><ProgrammeDetail slug={slug} params={new URLSearchParams(search)}
    main={{ ...state.programmes[slug], listings }} image={subject && <EditorialPhoto subject={subject} />} /></div>;
}

export function RefinedEnquiry({ search, go }: { search: string; go: (path: string) => void }) {
  const { state, addRequest } = useDemo();
  const allowed = new Set(programmes.filter(item => state.programmes[item.slug].status === 'Published' && state.programmes[item.slug].availability !== 'Unavailable').map(item => item.slug));
  return <div className="a2 a3-interactive"><Enquiry params={new URLSearchParams(search)} allowed={allowed} onComplete={request => {
    const id = recordId('R');
    addRequest(id, request);
    go('/enquire/confirmation?reference=' + id);
  }} /></div>;
}
