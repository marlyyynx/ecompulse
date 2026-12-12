# SMASH HOUSE — Smash burgers, shakes & loaded fries

A premium one-page fast-food site inspired by the reference screenshots, with a new vibe, new colours and generated imagery.

**Vibe:** neon fast-food, dark charcoal + flame orange + electric lime on warm cream.  
**Stack:** Plain HTML, CSS and vanilla JS — no framework, no build step. All content lives in `data.js`.

## Sections (mirrors the 9 reference screenshots)

1. **Hero — rotating tray** — 8 dishes in a ring on a tray; arrows + drag rotate, price/name update live.
2. **Set your own tray** — tap `+` to drop dishes on the tray, live ticket + total, “Order with my booking” carries the tray into booking.
3. **The kitchen** — full-width flame hero + 4 combo cards (Squad Box, Duo, Family Feast, Solo Meal).
4. **Inside the house** — expanding photo strips (hover on desktop, tap on mobile).
5. **Shake reel** — pinned section: vertical scroll → horizontal cards, typing headline, jelly ribbon, progress `01 / 08`.
6. **Offers** — promo slider (2-for-1 lunch, shake happy hour, family feast).
7. **Menu book** — scroll-driven 3D page turns with chapter chips.
8. **Flame & Frost** — two stations in one frame, drag handle wipes between grill and shake bar (auto-sweeps until touched).
9. **Every day has a mood** — endless auto-scrolling cards; hover/tap lifts a card and opens details.
10. **Booking** — date/time/seat/guests/name/phone with a live ticket.

Plus: sticky pill nav, marquee ticker, reveal-on-scroll, parallax glow, toast notifications.

## Run

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Images

- `assets/hero-*.png` — 8 AI-generated top-down dishes (consistent style, dark tray).
- `assets/combo-squad.jpg`, `assets/combo-duo.jpg` — AI-generated combos.
- Remaining photos (shakes, grill, venue, family/solo) are placeholders from web search — replace with generated images in the same style when ready.

## Edit content

Edit `data.js` only — dishes, prices, combos, shakes, offers, chapters, moods and zones all render from there.
