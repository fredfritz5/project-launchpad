import './review-index.css';

/** Scales each 1200px-wide live preview to the width of its card. */
function fit(frame: HTMLAnchorElement | null) {
  if (!frame) return;
  const observer = new ResizeObserver(() => frame.style.setProperty('--scale', String(frame.clientWidth / 1200)));
  observer.observe(frame);
  return () => observer.disconnect();
}

const concepts = [
  { id: 'a', name: 'Three sides', summary: 'The client’s existing navy, teal, amber and triangle mark, developed into a warm, photographic site that starts by asking who is learning.',
    type: 'Lexend for headings, Source Sans 3 for reading', colours: ['#122b49', '#0f767e', '#e5a93b', '#eef5f6'],
    suits: 'Parents who want reassurance and a clear route in.', risk: 'Depends on good photography. Stock images should be replaced with real ones before launch.' },
  { id: 'b', name: 'Worked page', summary: 'Mathematics is the design. Visitors step through a worked problem at their level and read every programme against a year-level axis.',
    type: 'Schibsted Grotesk, Atkinson Hyperlegible Next, Shantell Sans for margin notes', colours: ['#1b2450', '#2a45c4', '#b92d20', '#ffe45c', '#d5e6f2'],
    suits: 'Showing how teaching works without relying on claims or photographs.', risk: 'Every example must be kept correct. The graph paper can read as school-age if applied too widely.' },
  { id: 'c', name: 'Construction', summary: 'A bold public-poster identity: flat colour fields, wide heavy type and one original mathematical figure for each programme.',
    type: 'Archivo, using its width range for headings', colours: ['#1c3db4', '#c2341c', '#f6b91c', '#0c5a47', '#101010'],
    suits: 'Standing apart from other tutoring businesses, online and in print.', risk: 'Loud. It needs discipline on long policy and form pages.' },
];

export default function ReviewIndex() {
  return <main className="review">
    <h1>Trigon homepage concepts</h1>
    <p>Development-only previews for choosing a creative direction. The live homepage and administration prototype are unchanged.</p>
    <p className="review-next"><strong>Session 2:</strong> the owner chose concept A as the foundation. <a href="/design-review/a2">Review concept A2</a>. A, B and C are kept below for comparison.</p>
    <ul>{concepts.map(concept => <li key={concept.id}>
      <a ref={fit} className="review-frame" href={'/design-review/concept-' + concept.id} tabIndex={-1} aria-hidden="true">
        <iframe src={'/design-review/concept-' + concept.id} title={'Concept ' + concept.id.toUpperCase() + ' thumbnail'} tabIndex={-1} scrolling="no" />
      </a>
      <h2><a href={'/design-review/concept-' + concept.id}>Concept {concept.id.toUpperCase()}: {concept.name}</a></h2>
      <p>{concept.summary}</p>
      <div className="review-swatches" role="img" aria-label={'Palette ' + concept.colours.join(', ')}>{concept.colours.map(colour => <span key={colour} style={{ background: colour }} />)}</div>
      <dl>
        <dt>Type</dt><dd>{concept.type}</dd>
        <dt>Strongest for</dt><dd>{concept.suits}</dd>
        <dt>Watch for</dt><dd>{concept.risk}</dd>
      </dl>
    </li>)}</ul>
    <p><a href="/">Current homepage, for comparison</a></p>
  </main>;
}
