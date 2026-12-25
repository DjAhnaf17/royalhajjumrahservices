# Development database

Keep DATABASE_URL, DIRECT_URL, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local. Use the same Supabase project for authentication and PostgreSQL. Never expose database URLs to client code.

The existing development database received supabase/admin-orders.sql on 25 December 2026. Do not rerun it. It assumes the prior Prisma schema, Supabase database roles and PostgreSQL 12 or newer. It adds fulfilment states, order metadata, a unique checkout key, indexes and an order event table. It sets the payment provider default to COD. No historical payment was rewritten.

For another already initialized development environment, review the schema difference and back up first. Run the SQL once in a transaction with a privileged database connection. Run npm run db:generate and validate the schema. Never reset an occupied database. Review supabase/rls_policies.sql separately. The private order_events table has RLS enabled and client access revoked. The server requires a trusted Prisma connection.

## Initial access

One active administrator already exists here. On a new installation, create and verify the intended owner through Supabase Auth, sign in and visit /account to create a CUSTOMER row. A trusted database owner must independently confirm the Supabase UUID and its matching public.users.supabase_id before granting ADMIN to that single active record. Never grant a role based on a submitted email. Test access in a new session. Keep a separate customer account for access tests.
