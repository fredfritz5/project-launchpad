
# Managed booking workflow

| Workflow | Prototype behaviour |
| --- | --- |
| Enquiry review | New → Under review → Contacted → Ready for booking. Awaiting information is available during review and direct contact. Eligible requests can be closed. |
| Conversion | Saving a draft for a ready request creates the linked booking and sets the request to Converted to booking. The booking can also be created independently. |
| Proposal | Draft → Proposed → Awaiting acceptance. Proposal requires customer, learner, programme, tutor, date, ordered times, arrangements, fees and terms. |
| Acceptance | Log a fictional acceptance record and time before Confirmed. A new material arrangement requires a new proposal and acceptance. |
| Follow-up | Confirmed → Completed, Rescheduling requested or Cancelled. Rescheduling can return to Draft. A follow-up lesson starts a new draft. |
| Communication | Status actions create sample log entries, and staff can add manual communication notes. |

Times represent Melbourne wall-clock values. Overlap detection illustrates tutor and learner collisions for active arrangements. The backend must adopt time-zone and DST rules, transactional overlap checks and an idempotent conversion flow. Confirm the customer acceptance mechanism, who can record it, terms/version evidence, accepted fee and cancellation handling before production.