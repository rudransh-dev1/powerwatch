# PowerWatch — Project Rules & Constraints

## 1. Authentication & Security Rules
1. **Citizen Portal (NagrikConnect):**
   - Must support **Google OAuth** AND **Gmail + 6-digit OTP**.
   - Citizens MUST verify OTP when using standard Gmail sign-in.
2. **Department Portal (GridResponse):**
   - **No OTP** required on sign-in.
   - New registrations MUST upload a **Photo ID / Official Department Certificate**.
   - Newly registered department accounts MUST remain in **Pending Admin Approval** state and cannot access `/department/dashboard` until approved by PowerWatch HQ Admin.
3. **Admin Portal (PowerWatch HQ):**
   - **No OTP** required.
   - Protected by hardcoded credentials: Username `rudransh`, Password `rudranshdev`.
   - Admin has full authority to approve/reject department requests and act on escalated complaints.

## 2. SLA (Service Level Agreement) Rules
| Location Type | Severity | Max Resolution Time |
| :--- | :--- | :--- |
| City | Critical | **6 hours** |
| City | Moderate | **12 hours** |
| Village | Critical | **12 hours** |
| Village | Moderate | **24 hours** |
| Any | Minor | **48 hours** |

- Any complaint unresolved past its `slaDeadline` is automatically marked **Escalated** and routed to PowerWatch HQ.

## 3. Reward & Anti-Abuse Rules
- Points awarded: `+10` submit, `+15` verified, `+25` resolved, `+30` streak.
- False/duplicate spam reports incur `-50` fraud penalty.
- Bill deduction tiers: `50 pts = ₹25`, `100 pts = ₹50`, `200 pts = ₹120`, `500 pts = ₹350`.

## 4. Engineering & Code Rules
- **Next.js 16 Compatibility:** Client components using `usePathname()` or `useSearchParams()` in layouts/pages must be wrapped in `<Suspense>` to support Cache Components & Partial Prerendering.
- **TypeScript Strictness:** All shared interfaces live in `src/types/index.ts`; `npx tsc --noEmit` and `npm run build` must pass with 0 errors.
- **PowerShell on Windows:** Use `;` instead of `&&` when chaining commands in PowerShell.
