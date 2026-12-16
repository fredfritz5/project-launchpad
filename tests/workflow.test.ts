
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyBooking, hasConflict, minutes, requestNext, transitionIssue, type Booking } from '../src/workflow.ts';

const booking: Booking = {
  ...emptyBooking, id: 'B-1', customerId: 'C-1', learnerId: 'L-1', programme: 'general',
  tutorId: 'T-1', date: '2027-01-18', start: '15:00', end: '16:00', fees: 'Sample',
  arrangement: 'Sample Zoom lesson', terms: 'Sample terms', status: 'Draft', history: [],
};

test('draft requires complete arrangements before proposing', () => {
  assert.equal(transitionIssue(booking, 'Proposed', []), '');
  assert.match(transitionIssue({ ...booking, terms: '' }, 'Proposed', []), /terms/);
  assert.match(transitionIssue({ ...booking, end: '14:00' }, 'Proposed', []), /End time/);
  assert.equal(minutes(booking.start, booking.end), 60);
});

test('confirmation requires acceptance and a valid transition', () => {
  assert.match(transitionIssue(booking, 'Confirmed', []), /available next/);
  const proposed: Booking = { ...booking, status: 'Awaiting acceptance' };
  assert.match(transitionIssue(proposed, 'Confirmed', []), /customer acceptance/);
  assert.equal(transitionIssue({ ...proposed, accepted: { details: 'Sample acceptance', at: '2027-01-01' } }, 'Confirmed', []), '');
});

test('conflicts check assigned resources and ignore adjacent or cancelled bookings', () => {
  const other: Booking = { ...booking, id: 'B-2', status: 'Confirmed', start: '15:30', end: '16:30' };
  assert.equal(hasConflict(booking, [other]), true);
  assert.equal(hasConflict(booking, [{ ...other, start: '16:00' }]), false);
  assert.equal(hasConflict(booking, [{ ...other, status: 'Cancelled' }]), false);
  assert.equal(hasConflict(booking, [other], other.id), false);
  assert.equal(hasConflict(booking, [{ ...other, tutorId: 'T-2', learnerId: 'L-2' }]), false);
});

test('conversion uses a linked booking instead of a manual status edit', () => {
  assert.equal(requestNext['Ready for booking'].includes('Converted to booking'), false);
  assert.deepEqual(requestNext['Converted to booking'], []);
});
