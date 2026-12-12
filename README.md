# SMASH HOUSE · سماش هاوس — Constantine

One-page site for a smash-burger house in Constantine, Algeria: smash burgers, crispy chicken, French tacos, chawarma, shakes and mint tea.

**Stack:** plain HTML, CSS and vanilla JS. There is no framework and no build step. All content lives in `data.js`.

## Identity

- **Palette:** vibrant gradients. Fire `#FF2D6F → #FF4B2B → #FF8A1A`, sun `#FFC21A`, grape `#7B2FF7 → #D8338F`, mint `#2BD98A`, plum ink `#1E0B24`, all on a glowing peach/pink background.
- **Logo:** `assets/logo.svg` (horizontal), `assets/logo-mark.svg` (round mark), `assets/favicon.svg`. The same mark appears in the nav, the loader, the footer and the menu cover.
- **Type (Google Fonts):**
  - Bricolage Grotesque for display.
  - DM Sans for body text.
  - Shrikhand for script accents.
  - Lalezar for Arabic.
- **Branches:**
  - 14 Rue Larbi Ben M'hidi, Constantine centre.
  - UV 7, Nouvelle Ville Ali Mendjeli, El Khroub.
- **Contact:** +213 31 64 25 25 · @smashhouse.dz
- **Hours:**
  - Sat–Thu 11:00–00:00.
  - Friday 14:00–01:00 (opens after the prayer).
  - The open/closed pill runs on Africa/Algiers time.
- **Prices and payment:** prices are in DA. Payment is cash or CIB/Edahabia, and delivery is through Yassir. Phone validation accepts Algerian numbers.

## Sections

1. **Preloader** counts to 100, then the hero animates in.
2. **Hero tray:** 8 dishes on a rotating tray. You can drag, tap a plate, or use the arrows; it autoplays until you touch it.
3. **Stats:** animated counters, then a ticker whose speed follows how fast you scroll.
4. **Set your own tray:** menu tabs and `+` buttons. Dishes fly onto the gingham tray, and a live ticket keeps the total. "Order with my booking" attaches the tray to the booking.
5. **Kitchen:** a parallax hero with four combo cards that tilt in 3D.
6. **How we smash:** sticky stacked cards that shrink as the next one arrives.
7. **Inside the house:** expanding photo strips.
8. **Shake reel:** a pinned section where vertical scroll moves the cards sideways. It has a typing headline and a jelly skew effect.
9. **Offers:** a slider with autoplay and swipe.
10. **Menu book:** pages turn in 3D as you scroll, with chapter chips.
11. **Flame & Frost:** a drag wipe between the griddle and the shake bar.
12. **Gallery:** three parallax columns.
13. **Every day has a mood:** an endless marquee following the Algerian week (Sunday → Saturday).
14. **Find us:** Constantine hero image, then the two branches with maps, hours and directions.
15. **Booking:** branch, date, time, zone, guests, name and phone, with a live ticket.

The page still works without JS. Content stays visible, and the head script falls back gracefully.

## Run

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Images

- `assets/photos/` holds real food, kitchen, interior and Constantine photos picked from the web, resized to 1400 px max. Swap in your own shoot when it's ready.
- `assets/hero-*.jpg` are the 8 top-down tray dishes.
- `assets/combo-squad.jpg` and `assets/fire-grill.jpg` are used in the combo card and the flame wipe.

## Edit content

Edit `data.js` only. Dishes, prices, combos, shakes, offers, menu chapters, moods, branches and zones all render from it.
