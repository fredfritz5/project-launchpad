
export const requestStatuses = ['New', 'Under review', 'Contacted', 'Awaiting information', 'Ready for booking', 'Converted to booking', 'Closed'] as const;
export const bookingStatuses = ['Draft', 'Proposed', 'Awaiting acceptance', 'Confirmed', 'Rescheduling requested', 'Completed', 'Cancelled'] as const;
export type RequestStatus = typeof requestStatuses[number];
export type BookingStatus = typeof bookingStatuses[number];
export type Format = 'Online' | 'Library';
export type Preference = Format | 'Either';
export const requestNext: Record<RequestStatus, readonly RequestStatus[]> = {
  New: ['Under review', 'Closed'], 'Under review': ['Contacted', 'Awaiting information', 'Closed'],
  Contacted: ['Awaiting information', 'Ready for booking', 'Closed'],
  'Awaiting information': ['Under review', 'Contacted', 'Ready for booking', 'Closed'],
  'Ready for booking': ['Contacted', 'Closed'], 'Converted to booking': [], Closed: [],
};
export const bookingNext: Record<BookingStatus, readonly BookingStatus[]> = {
  Draft: ['Proposed', 'Cancelled'], Proposed: ['Awaiting acceptance', 'Draft', 'Cancelled'],
  'Awaiting acceptance': ['Confirmed', 'Draft', 'Cancelled'],
  Confirmed: ['Completed', 'Rescheduling requested', 'Cancelled'],
  'Rescheduling requested': ['Draft', 'Cancelled'], Completed: [], Cancelled: [],
};

export interface BookingFields {
  customerId: string;
  learnerId: string;
  programme: string;
  tutorId: string;
  date: string;
  start: string;
  end: string;
  format: Format;
  arrangement: string;
  fees: string;
  terms: string;
  notes: string;
}
export interface Booking extends BookingFields {
  id: string;
  requestId?: string;
  status: BookingStatus;
  accepted?: { details: string; at: string };
  history: string[];
}

export const emptyBooking: BookingFields = {
  customerId: '', learnerId: '', programme: '', tutorId: '', date: '', start: '', end: '', format: 'Online',
  arrangement: '', fees: '', terms: '', notes: '',
};

export function minutes(start: string, end: string) {
  const asMinutes = (time: string) => { const [hours, mins] = time.split(':').map(Number); return hours * 60 + mins; };
  return asMinutes(end) - asMinutes(start);
}
export function hasConflict(booking: BookingFields, bookings: Booking[], excluding?: string) {
  return bookings.some(other => other.id !== excluding && !['Draft', 'Cancelled', 'Completed'].includes(other.status)
    && (other.tutorId === booking.tutorId || other.learnerId === booking.learnerId)
    && other.date === booking.date && other.start < booking.end && other.end > booking.start);
}
export function transitionIssue(booking: Booking, next: BookingStatus, bookings: Booking[]) {
  if (!bookingNext[booking.status].includes(next)) return 'Choose an available next status.';
  if (next === 'Proposed' || next === 'Confirmed') {
    if (![booking.customerId, booking.learnerId, booking.programme, booking.tutorId, booking.date, booking.start,
      booking.end, booking.arrangement, booking.fees, booking.terms].every(value => value.trim())) return 'Add the learner, tutor, date, times, arrangements, fees and terms before proposing or confirming.';
    if (!(minutes(booking.start, booking.end) > 0)) return 'End time must be after start time.';
    if (hasConflict(booking, bookings, booking.id)) return 'The tutor or learner already has an overlapping prototype booking.';
    if (next === 'Confirmed' && !booking.accepted) return 'Record customer acceptance before confirming the booking.';
  }
  return '';
}
