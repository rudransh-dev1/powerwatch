# PowerWatch — Development Phases

## Phase 1: Planning & Documentation ✅
- Define problem statement (#65 Power Outage Reporting & Tracking).
- Design 3-portal architecture (`NagrikConnect`, `GridResponse`, `PowerWatch HQ`).
- Create `PRD.md`, `architecture.md`, `rules.md`, `phases.md`, `design.md`, and `memory.md`.

## Phase 2: Core Web UI & 3 Portals Prototype ✅
- Initialize Next.js 16 + TypeScript + Tailwind CSS v4.
- Build shared UI components (`Button`, `Card`, `Badge`, `Input`, `Modal`, `SLATimer`, `StatusTimeline`, `NotificationBell`).
- Build all pages for Citizen, Department, and Admin portals with mock data.
- Verify `npx tsc --noEmit` and `npm run build` pass cleanly.

## Phase 3: Authentication & Verification Flows 🔄 (In Progress)
- **Citizen:** Google OAuth + Gmail 6-digit OTP verification.
- **Department:** Email/Password login (no OTP) + ID/Certificate photo upload + Pending Admin Approval workflow.
- **Admin:** Hardcoded `rudransh` / `rudranshdev` login (no OTP) + Admin approval controls for pending departments.

## Phase 4: Supabase Database & Real-Time Cross-Portal Sync ⏳ (Next)
- Create `.env.local` with real Supabase project URL & Anon Key.
- Run SQL migrations for `users`, `complaints`, `status_updates`, `department_accounts`, `reward_transactions`, `notifications`.
- Configure Supabase Storage buckets for outage photos and department ID certificates.
- Wire up Supabase Realtime so Citizen ↔ Department ↔ Admin updates sync live across portals.

## Phase 5: Android SDK (Kotlin) Mobile App ⏳ (Planned)
- Create Android Studio Kotlin project using `supabase-kt` + Jetpack Compose / XML.
- Connect to the same Supabase Auth, Database, Storage, and Realtime channels.
- Add Firebase Cloud Messaging (FCM) for mobile push notifications on status updates.

## Phase 6: Final Testing & College Presentation ⏳ (Planned)
- End-to-end test: Citizen reports outage → Dept receives & updates → Citizen gets notification & reward points → SLA breach auto-escalates to Admin.
- Prepare demo script and presentation slides.
