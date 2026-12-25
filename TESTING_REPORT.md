# Verification · 25 December 2026

- npm run typecheck, npm run lint and Prisma schema validation passed.
- npm test passed 19 tests. The optional database test was skipped by default.
- The order-flow suite passed all five cases with ROYAL_DEV_ROLLBACK=1 on the approved development database. It substitutes the session and cache helpers, uses temporary product and category rows and rolls back the transaction. It exercises retry deduplication, stock decrement, collection, replay rejection, cancellation, stock restoration, refund and event count. The four other cases overlap with the default run.
- Anonymous local checks returned 200 for /admin-login, 307 to login for /admin and /admin/orders, and 403 for /api/admin/access.
- npm run build -- --webpack passed. The default Turbopack attempt encountered a restricted worker port and the sandbox blocked Google Fonts.
- Signed-in browser flows, visual layouts, recovery email delivery, real concurrency, exports and individual management forms still need acceptance testing.

For an isolated development database only, run the integration suite with the following command.

```sh
ROYAL_DEV_ROLLBACK=1 node --env-file=.env.local node_modules/vitest/vitest.mjs run tests/order-flow.test.ts
```
