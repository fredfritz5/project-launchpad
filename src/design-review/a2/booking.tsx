import { useEffect, useRef, useState } from 'react';
import { bookingNext, type BookingStatus } from '../../workflow';
import { libraryRule } from '../shared';

type Stage = 'proposal' | 'accepted' | 'confirmed' | 'change' | 'cancelled';
/** Customer wording for each stage, mapped onto the administrative statuses in workflow.ts. */
const stages: Record<Stage, { status: BookingStatus; title: string; text: string }> = {
  proposal: { status: 'Awaiting acceptance', title: 'Your proposed lesson', text: 'Please check the details. Nothing is booked yet.' },
  accepted: { status: 'Awaiting acceptance', title: 'Acceptance recorded', text: 'Trigon still needs to confirm the lesson. It is not booked until then.' },
  confirmed: { status: 'Confirmed', title: 'Your lesson is confirmed', text: 'Keep these details. You can ask to change the time.' },
  change: { status: 'Draft', title: 'Change requested', text: 'Trigon will send a new proposal. You’ll need to accept it before anything is booked.' },
  cancelled: { status: 'Cancelled', title: 'Lesson cancelled', text: 'This sample lesson is cancelled.' },
};
const order = ['Request received', 'Proposal sent', 'You accept', 'Confirmed'];

export function BookingPreview() {
  const [stage, setStage] = useState<Stage>('proposal');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState('');
  const change = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { document.title = 'Trigon preview A2: proposed lesson'; }, []);
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [stage]);
  const to = (next: Stage) => { moved.current = true; setStage(next); };
  const reached = { proposal: 1, accepted: 2, confirmed: 3, change: 0, cancelled: 0 }[stage];
  const canCancel = bookingNext[stages[stage].status].includes('Cancelled');
  const booked = stage === 'confirmed';
  const [wasBooked, setWasBooked] = useState(false);
  const cancelled = wasBooked ? stages.cancelled : { title: 'Proposal declined', text: 'Nothing was booked. You can ask for another time.' };
  const shown = stage === 'cancelled' ? cancelled : stages[stage];
  return <section className="section wrap booking">
    <p className="banner">Simulated proposal with fictional details. This is not a real booking link, and nothing is sent. The acceptance method still needs client approval.</p>
    {stage !== 'cancelled' && <ol className="booking-track" aria-label="Booking progress">{order.map((label, index) => <li key={label} data-done={index <= reached} aria-current={index === reached ? 'step' : undefined}>{label}</li>)}</ol>}
    <div className="booking-head" key={stage}><h1 ref={heading} tabIndex={-1}>{shown.title}</h1><p className="lead">{shown.text}</p></div>
    <div className="booking-grid">
      <dl className="ticket" data-stage={stage}>
        <div className="ticket-when"><dt>When</dt><dd><strong>Wednesday 20 January 2027</strong>4:00 pm to 5:00 pm, Melbourne time</dd></div>
        <div><dt>Programme</dt><dd>Early Intervention, Year 7</dd></div>
        <div><dt>Tutor</dt><dd>Sample Tutor A</dd></div>
        <div><dt>Where</dt><dd>Sample public library, sample suburb</dd></div>
        <div><dt>Fee</dt><dd>Sample fee (no real price has been set)</dd></div>
        <div><dt>Terms</dt><dd><a href="/policies/terms">Terms and Booking Policy</a> (awaiting approval)</dd></div>
      </dl>
      <div className="booking-side">
        <p className="aside-note"><strong>Library lessons for children.</strong> {libraryRule}</p>
        {stage === 'proposal' && <><button type="button" className="btn btn-primary" onClick={() => to('accepted')}>Accept this proposal</button>
          <button type="button" className="btn btn-outline" onClick={() => change.current?.showModal()}>Ask for a change</button></>}
        {stage === 'accepted' && <><button type="button" className="btn btn-primary" onClick={() => to('confirmed')}>Simulate Trigon confirming</button>
          <button type="button" className="btn btn-outline" onClick={() => change.current?.showModal()}>Ask for a change</button></>}
        {stage === 'confirmed' && <button type="button" className="btn btn-outline" onClick={() => change.current?.showModal()}>Ask to reschedule</button>}
        {stage !== 'cancelled' && canCancel && <button type="button" className="more" onClick={() => cancel.current?.showModal()}>{booked ? 'Cancel this lesson' : 'Decline this proposal'}</button>}
        {(stage === 'change' || stage === 'cancelled') && <button type="button" className="btn btn-outline" onClick={() => { setSent(''); to('proposal'); }}>Restart the simulation</button>}
        {sent && stage === 'change' && <p><strong>Your note</strong><br />{sent}</p>}
        <p>Cancellation and rescheduling conditions will be set out in the Terms and Booking Policy once approved.</p>
      </div>
    </div>
    <dialog ref={change} className="modal" aria-labelledby="change-title">
      <form method="dialog" onSubmit={() => { setSent(note.trim()); setNote(''); to('change'); }}>
        <h2 id="change-title">What should change?</h2>
        <label htmlFor="change-note">A different day, time, format or location</label>
        <textarea id="change-note" required value={note} onChange={e => setNote(e.target.value)} />
        <div className="step-actions"><button type="button" className="btn btn-outline" onClick={() => change.current?.close()}>Close</button><button className="btn btn-primary">Send change request (simulation)</button></div>
      </form>
    </dialog>
    <dialog ref={cancel} className="modal" aria-labelledby="cancel-title">
      <h2 id="cancel-title">{booked ? 'Cancel this lesson?' : 'Decline this proposal?'}</h2><p>This simulates {booked ? 'cancelling the lesson' : 'declining the proposed time'} on Wednesday 20 January 2027.</p>
      <div className="step-actions"><button type="button" className="btn btn-outline" onClick={() => cancel.current?.close()}>{booked ? 'Keep the lesson' : 'Keep the proposal'}</button>
        <button type="button" className="btn btn-danger" onClick={() => { cancel.current?.close(); setWasBooked(booked); to('cancelled'); }}>{booked ? 'Cancel lesson' : 'Decline proposal'} (simulation)</button></div>
    </dialog>
  </section>;
}
