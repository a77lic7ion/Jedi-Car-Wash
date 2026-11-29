# Jedi Car Care 🚗✨

> **Resident-Only Car Wash Booking Website & Admin Console**  
> Built for Jedi's car wash service, serving a residential complex of ~100 units with mobile-first booking, a 10-wash digital loyalty stamp card, and a Jedi admin calendar, user management, and cash earnings ledger.

---

## 🌟 Key Features

### Resident Experience
- **Email & Password Authentication**: Resident accounts collect Name, Unit #, WhatsApp contact, and Email/Password.
- **Loyalty Card First**: Upon logging in, residents immediately see their 10-wash digital stamp card.
  - Every completed cash-paid wash earns 1 stamp.
  - Wash #10 unlocks a **100% Free Outside Wash** reward.
  - Clear, visible terms and 1-click reward redemption on the next booking.
- **1-Hour Slot Booking**:
  - **Weekdays**: 3:00 PM, 4:00 PM, 5:00 PM (morning and school hours blocked).
  - **Weekends**: 8:00 AM to 5:00 PM start times (10 slots).
  - Outside Wash (R50) or Outside Wash + Vacuum (R100).
  - Real-time slot collision protection (1 car per hour).
  - Cash-only on completion — no online card details required.
- **Appointment Management**: View upcoming bookings, cancel eligible bookings, or accept Jedi's proposed rescheduled times.
- **Direct WhatsApp Chat**: One-click click-to-chat with Jedi (+27 71 316 2849) prefilled with unit and appointment details.

### Jedi Admin Console
- **Calendar Booking View**:
  - Month calendar displaying coloured appointment squares with unit numbers centered (e.g. `[ U42 ]`).
  - Status colors: Pending (amber), Confirmed (lime), Suggested Time (cyan), Completed & Paid (emerald).
  - Daily schedule timeline: inspect any slot, confirm requests, suggest alternative times with automatic WhatsApp generation, block unoccupied slots, or schedule walk-ins.
- **Monthly Potential & Financial Capacity**:
  1. **Monthly Potential**: All bookable 1-hour starts in the month multiplied by R100 (capacity ceiling).
  2. **Booked This Month**: Value of active bookings (pending, confirmed, completed).
  3. **Cash Received**: Realized revenue from completed records marked cash-paid.
- **Registered Residents Directory**:
  - Full list of all registered units, contact details, total washes, and loyalty stamp balances.
  - Ability to adjust stamps, view full wash histories, or export resident directory to CSV.
- **Earnings & Ledger**:
  - Realized cash breakdown by service type (Outside Wash vs. Outside + Vacuum).
  - Record of free loyalty rewards granted.
  - Downloadable CSV transaction ledger for cash reconciliation.
- **History Log**:
  - Searchable and filterable archive of all historical bookings and cancellations.

---

## 🚀 Quick Start (Local Development)

```bash
# Clone the repository
git clone https://github.com/your-username/jedi-car-care.git
cd jedi-car-care

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## ☁️ Deploying to Vercel

This repository is preconfigured for zero-config Vercel deployment:

1. Push this repo to your **GitHub** account.
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
3. Import your GitHub repository.
4. Framework Preset: **Vite** (detected automatically).
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Click **Deploy**!

The included `vercel.json` handles Single-Page Application (SPA) URL rewrites automatically.

---

## 🔑 Demo Accounts

You can test either resident or admin mode immediately using the buttons on the landing page, navbar, or login modal:

| Role | Email | Password | Details |
|---|---|---|---|
| **Resident (7 Stamps)** | `sarah@complex.co.za` | any password | Sarah Connor · Unit 42 |
| **Resident (Free Reward!)** | `david@complex.co.za` | any password | David Naidoo · Unit 15 (10/10 Stamps ready to redeem) |
| **Resident (9 Stamps)** | `elena@complex.co.za` | any password | Elena Rostova · Unit 63 (1 stamp away) |
| **Jedi Admin** | `jedi@carcare.co.za` | `jedi` | Full calendar, users, history, and earnings access |

---

## 📋 Technology Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide Icons**
- **LocalStorage State Persistence Engine** (no server database configuration required for instant Vercel deployment)
