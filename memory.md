# PowerWatch — Project Memory & Context Log

## Key Project Decisions
- **Project:** College Community Project #65 — *Power Outage Reporting and Tracking App for a Locality*.
- **Strategy:** Build and verify the **Next.js 16 Website first**, then build the **Android SDK (Kotlin)** app connected to the same **Supabase** backend.
- **Portal Names:**
  - Citizen Portal: **NagrikConnect**
  - Electricity Department Portal: **GridResponse**
  - Higher Authority Admin Portal: **PowerWatch HQ**

## Credentials & Auth Rules
- **Admin Login:** Username `rudransh`, Password `rudranshdev` (no OTP).
- **Department Login:** Email + Password (no OTP). New accounts require uploading Photo ID / Certificate and remain `Pending Admin Approval` until approved by Admin.
- **Citizen Login:** Google OAuth **or** Gmail + 6-digit OTP verification.

## Technical Notes & Resolved Issues
1. **Next.js 16 Prerendering (`usePathname`):** `next.config.ts` uses `cacheComponents: true`, which requires client hooks like `usePathname()` in layouts to be wrapped in `<Suspense>`. Fixed in `(citizen)/layout.tsx`, `(department)/layout.tsx`, and `(admin)/layout.tsx`.
2. **Admin Login Redirect Loop:** Fixed `src/middleware.ts` so `/admin/*` checks the `powerwatch_admin` cookie instead of requiring a Supabase user session, and updated `admin-login/page.tsx` to navigate cleanly to `/admin/dashboard`.
3. **TypeScript Alignment:** Added `StatusUpdate`, `RewardReason`, `BadgeLevel` interface, and `category` to `Complaint` in `src/types/index.ts`.

## Current State
- `npm run build` passes cleanly (0 errors, 26 routes).
- Dev server runs at `http://localhost:3000`.
- Currently using local/mock data + `localStorage` for pending department verification until Supabase `.env.local` keys and SQL migrations are connected.
