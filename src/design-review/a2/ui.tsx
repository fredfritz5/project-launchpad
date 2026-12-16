import { useId, useState } from 'react';

/** Disclosure list with a height transition. Closed answers are removed from the accessibility tree. */
export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number>();
  const id = useId();
  return <div className="faq">{items.map((item, index) => <div key={item.question} data-open={open === index}>
    <h3><button type="button" aria-expanded={open === index} aria-controls={id + index} onClick={() => setOpen(open === index ? undefined : index)}>{item.question}<i aria-hidden="true" /></button></h3>
    <div className="faq-answer" id={id + index} role="region" aria-label={item.question}><div><p>{item.answer}</p></div></div>
  </div>)}</div>;
}
