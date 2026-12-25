# Backend review · 25 December 2026

Development milestone. No production deployment or payment gateway.

| Area | Finding and current state |
|---|---|
| Database | Connected. Additive migration applied and order workflow tested under rollback. RLS flags checked on users, payments, orders and events. Full effective policy review remains open. |
| Authentication | Removed email-based account relinking. Supabase identity and active database role control access. Anonymous redirects verified. Signed-in browser verification pending. |
| Orders | Replaced the 100-order limit with searchable pages. Added manual guest entry, individual controls, bulk processing, tracking, notes, activity, CSV and printing. Only the core workflow has database test coverage. |
| Collections | Separated captured value from outstanding orders. COD receipt, cancellation and refund tested. Reports use order creation dates, not cash settlement dates. |
| Inventory | Added variant editing, reservation checks and version checks. Removed writes that zeroed other variants. Movement ledger pending. |
| Customers | Registered customer search, addresses, counts, payment totals and recent orders. Guest orders remain separate. |
| Catalog | Existing product and content controls retained. Added category and package forms. Production catalog service no longer substitutes sample listings after failed reads. Verify other storefront content separately. |
| Inquiries | Search, contact links, notes and existing statuses available. Assignment and reminders pending. |
| Customer tracking | Account ownership required for registered orders. New guests use a receipt cookie for 24 hours or a long reference plus email for limited tracking. Legacy guest orders require assisted lookup. |
| Reliability | Checkout, newsletter and inquiry endpoints reject missing database configuration. Concurrent order changes use revision checks. No load test yet. |

See REMAINING_TASKS.md for release gaps.
