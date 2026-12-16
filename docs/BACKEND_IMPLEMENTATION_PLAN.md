
# Backend implementation plan

Begin with the approved enquiry-only or managed booking scope. Confirm the account’s runtime support and whether Express and MySQL suit the hosting constraints. Define API validation, independent route-level access controls and repository boundaries before integrating the frontend.

Model customers, learners, tutoring requests, bookings, tutors, vacancy records, recruitment, revisions and communications. Keep one-to-many customer and learner relations. Store time zones and instants where relevant, and use transactions for conversion and transitions. Track terms version, acceptance, change history and conflicts. Implement idempotency and clearly bounded access to contact details.

Design restricted safeguarding as a separate workflow with protected roles, explicit audit and retention decisions. Implement approved notification integrations only after establishing access control, opt-in and reliable delivery monitoring. Validate transactional behaviour, keyboard accessibility, safety procedures and hosting constraints in staging before deployment.