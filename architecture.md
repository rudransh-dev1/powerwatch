# PowerWatch — System Architecture

## 1. High-Level Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                        CLIENT APPLICATIONS                         │
│                                                                    │
│  Web App (Next.js 16 App Router + Tailwind CSS v4 + TypeScript)    │
│   ├── Portal 1: NagrikConnect   (/citizen/*)                       │
│   ├── Portal 2: GridResponse    (/department/*)                    │
│   └── Portal 3: PowerWatch HQ   (/admin/*)                         │
│                                                                    │
│  Future Mobile App (Android SDK - Kotlin)                          │
│   └── Connects to the exact same Supabase REST + Realtime APIs     │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ HTTPS / WSS (Realtime)
┌─────────────────────────────────▼──────────────────────────────────┐
│                       SUPABASE BACKEND                             │
│  ├── Auth: Google OAuth, Gmail OTP, Dept Email/Password            │
│  ├── PostgreSQL DB: users, complaints, status_updates,             │
│  │                  department_accounts, reward_transactions,      │
│  │                  notifications                                  │
│  ├── Storage: Complaint outage photos & Dept ID/Certificates       │
│  └── Realtime: Cross-portal live sync (Portal 1 ↔ Portal 2 ↔ 3)    │
└────────────────────────────────────────────────────────────────────┘
```

## 2. Frontend Route Structure (`src/app/`)
- `/` — Landing page introducing PowerWatch and all 3 portals
- `/auth/citizen-login` — Google OAuth + Gmail OTP login
- `/auth/dept-login` — Department Sign In + ID/Certificate Verification upload
- `/auth/admin-login` — PowerWatch HQ Admin login (`rudransh` / `rudranshdev`)
- `(citizen)/citizen/*` — `dashboard`, `report`, `track/[id]`, `history`, `rewards`, `leaderboard`, `profile`
- `(department)/department/*` — `dashboard`, `complaint/[id]`, `assignments`, `analytics`
- `(admin)/admin/*` — `dashboard`, `escalated`, `complaints`, `departments`, `users`, `rewards`, `reports`, `settings`

## 3. Middleware & Session Protection
`src/middleware.ts` enforces portal boundaries:
- `/admin/*` → Requires `powerwatch_admin=true` cookie
- `/department/*` → Requires `powerwatch_dept` cookie or verified Supabase session
- `/citizen/*` → Requires `powerwatch_citizen` cookie or Supabase Auth user
- `/`, `/auth/*` → Publicly accessible

## 4. Cross-Portal Communication Flow
1. **Citizen → Department:** Citizen submits complaint in Portal 1 → inserted into `complaints` table → Supabase Realtime pushes new row to Portal 2 (`GridResponse`) immediately.
2. **Department → Citizen:** Department updates status in Portal 2 → inserts into `status_updates` & `notifications` → Portal 1 (`NagrikConnect`) updates live timeline & notification bell.
3. **SLA Breach → Admin:** When `Date.now() > slaDeadline` and `status !== 'resolved'`, `shouldEscalate()` flags the complaint as `escalated` and surfaces it in Portal 3 (`PowerWatch HQ`).
4. **Android SDK Readiness:** Because all business logic, auth, and Realtime events live in Supabase, the upcoming Kotlin Android app will consume the same tables and Realtime channels without rewriting the backend.
