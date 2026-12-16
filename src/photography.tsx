
const sources = {
  school: { file: 'school-tutoring', large: 1200, alt: 'An educator and a student working through a graph at a library table, with a reader nearby.' },
  educator: { file: 'educator-planning', large: 960, alt: 'An educator working in a notebook beside a library window.' },
  university: { file: 'university-study', large: 960, alt: 'A university learner studying independently at a library desk.' },
};

export function EditorialPhoto({ subject, priority = false, caption = 'Illustrative image', className = '' }: {
  subject: keyof typeof sources; priority?: boolean; caption?: string; className?: string;
}) {
  const { file, large, alt } = sources[subject];
  const directory = '/images/' + file + '-';
  return <figure className={'editorial-photo ' + className}>
    <img src={directory + large + '.webp'} srcSet={directory + '640.webp 640w, ' + directory + large + '.webp ' + large + 'w'}
      sizes={priority ? '(max-width: 700px) 100vw, 55vw' : '(max-width: 700px) 100vw, 46vw'} width={large} height={large * 0.75}
      alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding={priority ? undefined : 'async'} />
    <figcaption>{caption} · AI-generated</figcaption>
  </figure>;
}
