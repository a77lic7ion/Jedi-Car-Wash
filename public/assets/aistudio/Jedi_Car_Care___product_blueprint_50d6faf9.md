# Jedi Car Care — product blueprint

## Product

A mobile-first, resident-only car-wash booking website for Jedi, serving one residential complex of roughly 100 units and around 130 cars present daily. This is a booking website, not a customer APK. Residents arrive through a QR code, shared link or marketing WhatsApp message.

## Business rules

| Area | Requirement |
|---|---|
| Service area | The user's residential complex only; the form collects a unit number. |
| Duration/capacity | One-hour appointment per car; one car per time slot. |
| Weekdays | Appointment starts at 3pm, 4pm or 5pm only. No weekday morning or school-time appointments; weekdays are blocked until 3pm. |
| Weekends | Available. Initial implementation assumes bookable start times 8am through 5pm, with the final wash ending at 6pm; this is an explicit assumption to confirm or change. |
| Services | Outside wash: R50. Outside wash + vacuum: R100. |
| Payment | Cash only, received after service. A booking is not revenue until marked completed and paid. |
| Customer details | Name, unit number and WhatsApp contact. No email field is required in the current brief. |
| Contact | Jedi WhatsApp: 071 316 2849; international click-to-chat form: +27713162849. |
| Loyalty | One free outside wash after every ten completed, cash-paid washes. The vacuum upgrade is excluded from the free reward. |

## Customer journey

Visitors can read the service information and see the loyalty offer before signing in. A resident signs up/logs in, saves name, unit number and WhatsApp contact, chooses a date, service and available one-hour slot, and submits a request. The request is Pending until Jedi confirms or suggests a different time. Residents see their appointment history and current status in their account and can accept a proposed time or cancel an eligible request. Only confirmed bookings represent accepted appointments.

The loyalty panel presents two rows of five steps. Each completed cash-paid wash fills a step. Upon reaching ten, show a ready-to-redeem free outside wash; the user's exact terms should remain visible.

## Jedi/admin journey

A protected `/admin` page shows a month calendar. Each appointment appears as a coloured square with the unit number centered in it. Status colors distinguish pending, confirmed, suggested-time, and completed/paid bookings. Selecting a date shows resident name, unit, WhatsApp number, service, price and time, with actions to confirm, suggest another time, decline/cancel, or mark complete and cash-paid. The admin can block an unoccupied slot.

The calendar's daily amount shows the value of non-cancelled bookings; a separate cash figure shows money collected. The monthly view separates:

1. **Monthly potential** — all bookable one-hour starts in the month multiplied by R100, the highest-price service. This is a capacity ceiling, not a forecast.
2. **Booked this month** — value of pending, confirmed and completed appointments, excluding cancelled/declined records.
3. **Cash received** — completed records marked cash-paid.

WhatsApp updates are not automated in this build. Jedi can open a prefilled click-to-chat message from the admin screen and send it manually. Booking status remains visible in the resident account. No email or WhatsApp API integration is configured.

## Design blueprint

**Direction:** Jedi's Shine Garage — a warm, energetic garage identity with sturdy display typography and lime highlights.

- **Palette:** charcoal `#20272B`, electric lime `#B7E34A`, warm off-white `#F8F8F3`, and restrained silver/green neutrals.
- **Typography:** Barlow Condensed display headings with DM Sans interface text.
- **Voice:** practical, upbeat, neighbourly. Lead with “Jedi’s Shine Club: Wash 10. Your next outside wash is FREE.”
- **Visual motifs:** bubble/water sparkle, angular garage-inspired panels, square unit-number appointment tiles, ten-step car-shaped loyalty tracker.
- **Landing page hierarchy:** promotion first, then hero, services, booking form, resident dashboard, WhatsApp contact.
- **Interaction:** clear pending/confirmed distinction, short booking flow, visible price and one-hour commitment, reduced-motion support.

## Security and privacy

Application actions require a real authenticated session. Customers may read/update only their own profile and bookings. Admin booking access and changes require the admin role. Collect only the resident details needed to schedule and identify the service. Do not expose appointment lists to public visitors.

## Current implementation and handoff status

The project currently uses a Manus-managed React/Express/tRPC/Drizzle starter, with Manus OAuth, a managed MySQL database, resident profiles, appointment and slot tables, slot conflict protection, the responsive landing/dashboard, and a role-protected calendar. The additive migration is `drizzle/0001_spicy_agent_zero.sql`. TypeScript, the existing tests, and the production build passed; the route manifest and health endpoint were checked.

The original product concept mentioned Vercel hosting, but this version is not deployed to Vercel and is not public. The code currently depends on Manus OAuth, Manus runtime/session conventions, a managed MySQL connection, and `/manus-storage/` for the custom hero artwork. The local agent should either retain the Manus target or replace those dependencies with Vercel-compatible authentication, database, storage/assets and deployment configuration. No secret `.env` values or `node_modules` are included in the project ZIP. Use `pnpm install` and `pnpm dev` to restore dependencies and run in the matching Manus environment; adapting for Vercel is a separate handoff task.

## Shareable WhatsApp ad

**Residents: let Jedi bring the shine to your car. Outside wash R50 | Wash + vacuum R100. Book your 1-hour slot online. Wash 10 times and your next outside wash is FREE! WhatsApp Jedi: 071 316 2849.**
