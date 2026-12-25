# Implementation checklist

## Completed and verified
- [x] Connect to development PostgreSQL and apply the order migration.
- [x] Test anonymous route protection and staff restrictions on sensitive order changes.
- [x] Test duplicate checkout, full collection, cancellation, restocking and refund using isolated test rows.
- [x] Validate types, lint, Prisma schema and Webpack production compilation.

## Before client handoff
- [ ] Test login, password recovery, logout and authorization in separate admin, staff and customer browsers. Verify mobile and desktop layouts.
- [ ] Exercise manual ordering, bulk actions, reporting, customer requests, guest tracking and every management form. Check simultaneous stock reservations and stale edits.
- [ ] Review all Supabase grants, effective RLS policies, server rate limits and redacted logging. Add distributed request throttling and stronger guest verification.
- [ ] Finish inventory adjustment reasons and movement history, unified admin audit history, staff management and customer notes.
- [ ] Complete product editing, duplicate and bulk controls, secure Storage uploads, gallery management and merchandising fields.
- [ ] Add package features, structured itinerary, flight details, inquiry assignment, follow-ups and expanded inquiry states.
- [ ] Finish coupon rules, media uploads, testimonials and notifications. Verify the new website editor in a signed-in browser.
- [ ] Obtain billing identity, tax treatment, invoice numbering and return policy before generating formal invoices and enforcing time limits.
- [ ] Expand daily and monthly analytics, customer and category breakdowns, settlement reports, report exports and alerts.
- [ ] Verify the default build in an environment allowing local worker ports. Keep deployment and online payments deferred.
