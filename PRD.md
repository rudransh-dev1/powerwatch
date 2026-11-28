# PowerWatch — Product Requirements Document (PRD)

## 1. Overview
**Project Name:** PowerWatch  
**Project Type:** Community Project (#65 — Power Outage Reporting & Tracking App for a Locality)  
**Target Platforms:** Web Application (Next.js 16) first, followed by Android Native App (Android SDK / Kotlin) sharing the same Supabase backend.

### Problem Statement
Residents in cities and villages often suffer from prolonged power outages (1–2+ days, transformer faults, accidents, exposed wires) with no transparent way to report issues with photo proof, track resolution progress, or hold electricity departments accountable to strict time limits.

### Solution
A unified 3-portal platform connecting Citizens, Electricity Departments (e.g., BESCOM), and Higher Authority Admins with automated SLA escalation, real-time notifications, and a citizen reward points system redeemable against monthly electricity bills.

---

## 2. The 3 Portals & User Personas

| Portal | Name | Target Users | Theme |
| :--- | :--- | :--- | :--- |
| **Portal 1** | **NagrikConnect** | Normal Citizens / Residents | Blue (`#2563EB`) |
| **Portal 2** | **GridResponse** | Electricity Department Staff (BESCOM, MSEDCL, etc.) | Orange (`#EA580C`) |
| **Portal 3** | **PowerWatch HQ** | Higher Authority / Super Admin (`rudransh`) | Dark / Red (`#DC2626`) |

---

## 3. Core Functional Requirements

### 3.1 Authentication & Verification Rules
1. **NagrikConnect (Citizens):**
   - Google OAuth Sign-In **OR** Gmail + 6-digit OTP verification.
   - OTP is required for normal citizen Gmail login.
2. **GridResponse (Electricity Department):**
   - Email + Password login (**no OTP**).
   - New department staff must **register & upload a Photo ID / Official Department Certificate**.
   - Account stays in **Pending Admin Approval** state until PowerWatch HQ Admin approves it.
3. **PowerWatch HQ (Admin / Higher Authority):**
   - Hardcoded access: username `rudransh`, password `rudranshdev` (**no OTP**).

### 3.2 Outage Reporting & Tracking (NagrikConnect)
- Citizens submit complaints with: Title, Category (Power Outage, Transformer, Voltage Fluctuation, Street Light, Wiring Issue), Severity (`critical`, `moderate`, `minor`), Location Type (`city` or `village`), Address/Landmark, and Photo proof.
- Real-time status timeline (`Submitted` → `Acknowledged` → `In Progress` → `Resolved` / `Escalated`).
- Live SLA countdown timer.

### 3.3 Department Operations (GridResponse)
- View incoming citizen complaints sorted by urgency and SLA deadline.
- Update complaint status, assign field technicians, and send live status notifications to the citizen's phone/portal.

### 3.4 Automated SLA Escalation & Higher Authority Action (PowerWatch HQ)
- **City Critical:** 6 hours | **City Moderate:** 12 hours
- **Village Critical:** 12 hours | **Village Moderate:** 24 hours
- **Minor (City/Village):** 48 hours
- If unresolved past the SLA deadline, the complaint **auto-escalates** to PowerWatch HQ.
- Admin can review escalated cases, issue warnings, reassign departments, or override resolution, and approve/reject pending department ID verifications.

### 3.5 Citizen Rewards & Bill Deduction Engine
- **+10 pts** on complaint submission
- **+15 pts** on verified report
- **+25 pts** on resolution bonus
- **+30 pts** streak bonus
- **-50 pts** fraud/spam penalty
- **Bill Deduction Tiers:** 50 pts = ₹25 | 100 pts = ₹50 | 200 pts = ₹120 | 500 pts = ₹350.
- Gamified badges: Novice → Scout → Watchdog → Guardian + Community Leaderboard.
