# PowerWatch — Design System & UI/UX Guide

## 1. Brand & Portal Color Themes
Each portal has a distinct visual identity so users immediately know which role they are operating in:

| Portal | Primary Color | Hex | Accent / Surface |
| :--- | :--- | :--- | :--- |
| **NagrikConnect (Citizen)** | Electric Blue | `#2563EB` | Light blue-gray (`#F8FAFC`), crisp white cards |
| **GridResponse (Department)** | Utility Orange | `#EA580C` | Warm amber-white (`#FFF7ED`), high-contrast status tags |
| **PowerWatch HQ (Admin)** | Authority Red + Dark | `#DC2626` | Deep slate (`#030712` / `#111827`), red alerts |

## 2. Typography
- **Font Family:** `Inter` (loaded via `next/font/google` in `src/app/layout.tsx`).
- **Monospace:** Used for Complaint IDs (`#PW-1042`) and 6-digit OTP inputs.

## 3. Key UI Components
- **SLA Countdown Timer (`src/components/sla-timer.tsx`):**
  - Green (`0–59%` elapsed) → Yellow (`60–84%`) → Red (`85–99%`) → Flashing Red (`100%+` Breached).
- **Status Timeline (`src/components/status-timeline.tsx`):**
  - Vertical step-by-step progress log showing actor, timestamp, and technician notes.
- **Notification Bell (`src/components/notification-bell.tsx`):**
  - Unread badge counter + dropdown for live status updates and reward alerts.
- **Responsive Layout:**
  - Desktop: Top navigation bar (Citizen/Department) or fixed dark sidebar (Admin).
  - Mobile: Slide-over drawer navigation + stacked card views replacing wide tables.
