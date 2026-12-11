# Royal Hajj & Umrah — E-Commerce & Pilgrimage Services Platform

A production-ready Next.js App Router e-commerce and pilgrimage coordination platform built with TypeScript, Tailwind CSS v4, Motion for React, Prisma ORM, Supabase Auth & PostgreSQL, Razorpay, and Resend.

## Quick Start

1. Copy `.env.example` to `.env.local` and configure your PostgreSQL (`DATABASE_URL`, `DIRECT_URL`), Supabase, Razorpay, and Resend keys.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate Prisma Client, push schema, and seed starter data:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
4. Apply Row Level Security policies from `supabase/rls_policies.sql` in your Supabase SQL Editor.
5. Start development server:
   ```bash
   npm run dev
   ```

## Media Assets

See [`public/MEDIA_LICENSES.md`](public/MEDIA_LICENSES.md) for adding compressed Makkah and Madinah MP4/WebM background videos (`public/videos/makkah-haram.mp4` and `public/videos/madinah-nabawi.mp4`) or configuring remote CDN video URLs via the Admin Console.
