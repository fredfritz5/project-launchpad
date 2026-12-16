
import { useEffect, useState, type ReactNode } from 'react';
import { brand, faqs, libraryRule, policies, programmes } from './content';
import { useDemo } from './demo';

export function ButtonLink({ href, children, outline = false }: { href: string; children: ReactNode; outline?: boolean }) {
  return <a className={'button' + (outline ? ' outline' : '')} href={href}>{children}<span aria-hidden="true">→</span></a>;
}
export function PageHero({ title, intro, back, label, nested = false }: { title: string; intro?: string; back?: string; label?: string; nested?: boolean }) {
  const Heading = nested ? 'h2' : 'h1';
  return <section className="page-hero"><div className="wrap">
    {back && <a className="breadcrumb" href={back}>← {label}</a>}
    <Heading className="page-title">{title}</Heading>{intro && <p className="lead">{intro}</p>}
  </div></section>;
}
export function SafetyNote() {
  return <aside className="note"><strong>Library lessons for children</strong><p>{libraryRule}</p><a href="/policies/child-safety">Child safety</a> · <a href="/policies/terms">Lesson arrangements</a></aside>;
}
export function Brand({ name }: { name: string }) {
  return <a className="brand" href="/"><img src={brand.mark} width="36" height="36" alt="" />{name}</a>;
}
const nav = [['/', 'Home'], ['/programmes', 'Programmes'], ['/about', 'About Us'], ['/careers', 'Careers'], ['/policies', 'Policies'], ['/enquire', 'Enquire']];
export function PublicLayout({ path, children }: { path: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { state } = useDemo();
  useEffect(() => { setOpen(false); }, [path]);
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="site-header"><div className="wrap header-row">
      <Brand name={state.settings.displayName} />
      <button className="button outline menu-toggle" type="button" aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}> {open ? 'Close menu' : 'Menu'} </button>
      <nav id="site-navigation" className="site-nav" aria-label="Main navigation" data-open={open} onKeyDown={event => {
        if (event.key === 'Escape') {
          setOpen(false);
          document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
        }
      }}>
        {nav.map(([href, text]) => <a key={href} href={href} aria-current={path === href || (href !== '/' && path.startsWith(href + '/')) ? 'page' : undefined} onClick={() => setOpen(false)}>{text}</a>)}
      </nav>
      <a className="button header-cta" href="/enquire">Request tutoring <span aria-hidden="true">→</span></a>
    </div></header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer><div className="wrap"><div className="footer-grid">
      <div><Brand name={state.settings.displayName} /><p>Specialist mathematics tutoring<br />{brand.location}</p>
        {state.settings.contact && <p>{state.settings.contact}</p>}{(/^https:\/\//i.test(state.settings.social) ? [{ label: 'Social profile', url: state.settings.social }] : brand.socials).map(link => <a key={link.url} href={link.url}>{link.label}</a>)}</div>
      <div><h3>Explore Trigon</h3><ul>
        <li><a href="/programmes">Maths programmes</a></li><li><a href="/about">About Us</a></li>
        <li><a href="/careers">Careers</a></li><li><a href="/enquire">Contact about tutoring</a></li>
      </ul></div>
      <div><h3>Policies and safety</h3><ul>
        {policies.filter(p => ['child-safety', 'privacy', 'terms', 'raise-a-concern'].includes(p.slug)).map(p => <li key={p.slug}><a href={'/policies/' + p.slug}>{p.title}</a></li>)}
        <li><a href="/policies">All policies</a></li>
      </ul></div>
    </div><div className="footer-bottom"><span>Trigon website review prototype</span><a href="/admin">Administration prototype</a></div></div></footer>
  </>;
}
function ProgrammeList({ limit }: { limit?: number }) {
  const { state } = useDemo();
  return <ul className="programme-list">{programmes.filter(p => state.programmes[p.slug].status === 'Published').slice(0, limit).map(p =>
    <li key={p.slug}><a className="programme-link" href={'/programmes/' + p.slug}><span><strong>{p.title}</strong><small>{p.audience}</small></span><span className="arrow" aria-hidden="true">↗</span></a></li>
  )}{programmes.every(p => state.programmes[p.slug].status !== 'Published') && <li>No programmes are currently listed.</li>}</ul>;
}
export function Home() {
  const { state } = useDemo();
  const { website } = state;
  return <>
    <section className="hero"><div className={"wrap hero-layout" + (website.showImage ? "" : " hero-text-only")}>
      <div><p className="eyebrow">Specialist maths tutoring · Victoria</p>
        <h1>{website.headline} <em>{website.subheading}</em></h1>
        <p className="lead">Online and library-based maths tutoring in Victoria, from Year 3 to university. Find support for home education, VCE and LANTITE numeracy.</p>
        <div className="actions"><ButtonLink href="/enquire">Request tutoring</ButtonLink><a href="/programmes" className="text-link">Explore programmes <span aria-hidden="true">↗</span></a></div>
      </div>
      {website.showImage && <figure className="diagram"><img src="/right-triangle.svg" width="440" height="330" alt="Right triangle plotted on a grid with sides of lengths 3, 4 and 5." /><figcaption><span>{website.imageCaption}</span><span>3² + 4² = 5²</span></figcaption></figure>}
    </div></section>
    <div className="strip"><div className="wrap"><span>From Year 3 onwards</span><span>Online via Zoom</span><span>Victorian public libraries</span></div></div>
    <section className="section wrap index-layout"><div className="section-title"><p className="eyebrow">The programme index</p><h2>Find the right maths support.</h2><p>Start with the learner’s year level, a topic that needs attention or an assessment they’re preparing for.</p><a className="text-link" href="/programmes">Browse all programmes <span aria-hidden="true">→</span></a></div><ProgrammeList /></section>
    <section className="section dark"><div className="wrap split"><div><p className="eyebrow">Lesson formats</p><h2>Online or at a library.</h2><p>Availability depends on the programme, tutor and location.</p></div>
      <div className="lesson-grid"><article><h3>Online lessons</h3><p>Meet your tutor on Zoom. Google Classroom can support learning resources and practice activities.</p></article><article><h3>Victorian public libraries</h3><p>{libraryRule}</p><a className="text-link" href="/policies/child-safety">Read about child safety</a></article></div>
    </div></section>
    <section className="section wrap split"><div><p className="eyebrow">How we teach</p><h2>Work through the reasoning.</h2><p>We identify what a learner understands, explain the steps, practise together and check what they can do independently.</p><a className="text-link" href="/about">Our teaching approach <span aria-hidden="true">→</span></a></div>
      <div className="panel"><h2>How tutoring is arranged</h2><ol className="steps"><li><strong>Tell us what you need.</strong> Share the maths topic, learner level and lesson format.</li><li><strong>Discuss options with Trigon.</strong> Talk through suitability, availability, fees and location.</li><li><strong>Agree on the lesson.</strong> Trigon confirms any booking separately.</li></ol><ButtonLink href="/enquire">Ask about classes</ButtonLink></div>
    </section>
    <section className="section tint"><div className="wrap split"><div><h2>Questions before you enquire?</h2><p>For parents, carers and people enquiring about their own learning.</p></div><div className="faq">
      {[...faqs.slice(0, 2), { question: website.faqQuestion, answer: website.faqAnswer }].map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
    </div></div></section>
    <section className="section wrap split"><div><p className="eyebrow">Teach with Trigon</p><h2>Explain maths clearly?</h2></div><div><p className="lead">Explore maths educator opportunities for online and library-based tutoring in Victoria.</p><ButtonLink href="/careers" outline>Explore careers</ButtonLink></div></section>
  </>;
}
export function Programmes() {
  return <><PageHero title="Maths programmes" intro="Explore tutoring for school, home education, university and teacher education. Ask about availability for the learner’s level and topics." />
    <section className="section wrap index-layout"><div><h2>Find a programme</h2><p>For general tutoring or help choosing, use the enquiry form.</p><ButtonLink href="/enquire">Request tutoring</ButtonLink></div><ProgrammeList /></section></>;
}
export function ProgrammePage({ slug, preview = false }: { slug: string; preview?: boolean }) {
  const { state } = useDemo();
  const programme = programmes.find(p => p.slug === slug);
  if (!programme) return <NotFound />;
  const config = state.programmes[slug];
  if (config.status === 'Draft' && !preview) {
    if (!programme.review) return <NotFound />;
    return <><PageHero title={programme.title} back="/programmes" label="Maths programmes" />
      <section className="section wrap"><p className="note narrow">This programme is under review. Tutor availability and lesson format are awaiting confirmation.</p><ButtonLink href="/programmes">Explore listed programmes</ButtonLink></section></>;
  }
  return <><PageHero title={programme.title} intro={config.intro} back={preview ? undefined : "/programmes"} label="Maths programmes" nested={preview} />
    <div className="section wrap page-layout">
      <article className="prose"><p className="eyebrow">{programme.audience}</p><h2>What we work on</h2><ul>{programme.support.map(item => <li key={item}>{item}</li>)}</ul>
        <h2>What to know before enquiring</h2><p>{programme.boundary}</p>{programme.resource && <p><a href={programme.resource.url}>{programme.resource.title}</a></p>}
        <h2>Lesson arrangements</h2><p>Ask about Zoom or a lesson at a Victorian public library. Trigon confirms formats and locations individually.</p><SafetyNote />
      </article>
      <aside className="panel"><h2>Ask about this programme</h2>{preview && <p className="status" data-tone="review">Editorial preview</p>}<p>{config.availability}</p>
        {config.availability !== 'Unavailable' && config.status === 'Published' && <ButtonLink href={'/enquire?programme=' + slug}>{config.cta}</ButtonLink>}
      </aside>
    </div></>;
}
export function About() {
  const { state } = useDemo();
  return <><PageHero title="About Trigon" intro={state.website.about} /><section className="section wrap page-layout">
    <article className="prose"><h2>Our mission</h2><p>We help learners make sense of mathematics and develop the confidence and skills to use it independently.</p>
      <h2>Our vision</h2><p>We want more learners across Victoria to see themselves as capable of learning and using mathematics, whatever their starting point.</p>
      <h2>Our teaching philosophy</h2><p>We start by finding out what the student understands and where they get stuck. Tutors explain the maths step by step, guide practice and give learners opportunities to solve problems independently. We use errors to decide what to teach next and share progress and practical next steps.</p>
      <h2>Our values</h2><dl><dt>Safety and wellbeing</dt><dd>Put children’s safety first and take their concerns seriously.</dd><dt>Respect and inclusion</dt><dd>Welcome learners of different backgrounds, identities and abilities.</dd><dt>Clarity</dt><dd>Explain the reasoning and check for independent understanding.</dd><dt>Integrity</dt><dd>Give honest feedback and set realistic expectations.</dd></dl></article>
    <div><aside className="panel"><h2>Child safety</h2><p>Read the child safety statement and find the route for raising a concern.</p><a className="text-link" href="/policies/child-safety">Child safety information</a><br /><a className="text-link" href="/policies/raise-a-concern">Raise a child safety concern</a></aside><SafetyNote /><ButtonLink href="/enquire">Enquire about classes</ButtonLink></div>
  </section></>;
}
export function Careers() {
  const { state } = useDemo();
  const vacancies = state.vacancies.filter(v => v.status === 'Published');
  return <><PageHero title="Careers at Trigon" intro="Help Victorian students make sense of maths through online and library-based tutoring." /><section className="section wrap page-layout">
    <article><h2>Current vacancies</h2>{vacancies.length ? <ul className="programme-list">{vacancies.map(v => <li key={v.id}><a className="programme-link" href={'/careers/vacancies/' + v.id}><span><strong>{v.title}</strong><small>Fictional role · {v.location}</small></span><span className="arrow" aria-hidden="true">↗</span></a></li>)}</ul> : <p>There are no advertised vacancies at the moment. You can tell us what maths levels or topics you can teach through the expression of interest.</p>}
      <h2>Working with learners</h2><p>Trigon welcomes educators who explain mathematical ideas clearly, adapt their teaching and communicate professionally with families. Successful applicants complete role-appropriate screening before working with students.</p></article>
    <aside className="panel"><h2>Express interest</h2><p>Share your maths experience, availability and preferred teaching format.</p><ButtonLink href="/careers/expression-of-interest">Tutor expression of interest</ButtonLink></aside>
  </section></>;
}
export function VacancyPage({ id, preview = false }: { id: string; preview?: boolean }) {
  const { state } = useDemo();
  const vacancy = state.vacancies.find(v => v.id === id);
  if (!vacancy || (!preview && vacancy.status !== 'Published')) return <NotFound />;
  return <><PageHero title={vacancy.title} intro="Fictional vacancy for prototype review" back={preview ? undefined : "/careers"} label="Careers" nested={preview} /><section className="section wrap page-layout">
    <article><dl><dt>Location</dt><dd>{vacancy.location}</dd><dt>Maths levels and subjects</dt><dd>{vacancy.topics}</dd><dt>Session times</dt><dd>{vacancy.times}</dd><dt>Engagement</dt><dd>{vacancy.engagement}</dd><dt>Requirements</dt><dd>{vacancy.requirements}</dd></dl></article>
    <aside className="panel"><h2>How to apply</h2><p>{vacancy.instructions}</p>{vacancy.status === 'Published' && <ButtonLink href={'/careers/expression-of-interest?vacancy=' + vacancy.id}>Preview application</ButtonLink>}</aside>
  </section></>;
}
export function Policies({ slug }: { slug?: string }) {
  const { state } = useDemo();
  if (!slug) return <><PageHero title="Policies" intro="Find information about child safety, privacy, lesson arrangements and raising a concern." /><section className="section wrap narrow"><ul className="programme-list">
    {policies.map(p => <li key={p.slug}><a className="programme-link" href={'/policies/' + p.slug}><span><strong>{p.title}</strong><small>{p.description}</small></span><span className="arrow" aria-hidden="true">↗</span></a></li>)}</ul></section></>;
  const policy = policies.find(p => p.slug === slug);
  if (!policy) return <NotFound />;
  const edit = state.policies[slug];
  return <><PageHero title={policy.title} intro={policy.description} back="/policies" label="Policies" /><section className="section wrap narrow prose">
    {slug === 'raise-a-concern' ? <>
      <div className="note"><strong>If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</strong> <a href="https://www.police.vic.gov.au/report">Victoria Police guidance</a></div>
      <h2>Reporting contact awaiting approval</h2><p>This page is a review preview. The monitored contact, backup route and reporting instructions must be approved before publication. Keep sensitive details out of the tutoring and recruitment forms.</p>
    </> : <>
      <p className="status" data-tone="review">{edit?.published ? 'Simulated publication' : 'Policy approval required'}</p>
      {slug === 'child-safety' && <>
        <h2>Child safety statement for review</h2><p>Trigon is committed to the safety and wellbeing of children and young people in every lesson, online and in person. We have zero tolerance for child abuse, harm and racism. We respect the cultural identities of Aboriginal and Torres Strait Islander children and work to provide a culturally safe and inclusive learning environment for every child.</p>
        <p>We listen to children and involve families in decisions about their learning and safety. We are committed to screening and supporting tutors, setting clear behaviour and communication boundaries, and addressing risks in online and library-based lessons.</p>
        <SafetyNote /><p>If a child is in immediate danger, call <a href="tel:000">Triple Zero (000)</a>.</p><ButtonLink href="/policies/raise-a-concern">Raise a child safety concern</ButtonLink>
      </>}
      {slug === 'privacy' && <p>Trigon intends to use enquiry details to respond about tutoring and expression-of-interest details to contact applicants about teaching opportunities. This review prototype uses fictional details in memory for the current app session.</p>}
      {slug === 'terms' && <><p>Confirm the lesson format, venue, time, fees and applicable terms with Trigon before a lesson is booked.</p><SafetyNote /></>}
      {slug === 'complaints' && <p>Complaint handling and contact details await approval. Use the <a href="/policies/raise-a-concern">child safety concern page</a> for safeguarding information.</p>}
      {slug === 'code-of-conduct' && <p>Tutor conduct and communication requirements await policy approval.</p>}
      {edit?.published && <div className="panel prose"><h2>Revision {edit.revision}</h2><p style={{ whiteSpace: 'pre-wrap' }}>{edit.published}</p></div>}
    </>}
  </section></>;
}
export function NotFound() {
  return <><PageHero title="Page not found" intro="This page may have moved or may be unavailable." /><section className="section wrap"><div className="actions"><ButtonLink href="/">Go to the homepage</ButtonLink><ButtonLink href="/programmes" outline>Explore programmes</ButtonLink></div></section></>;
}
