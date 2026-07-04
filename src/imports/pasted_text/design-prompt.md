# Bilis Tracker — Passenger App
## UI/UX Design Prompt for Designer

---

## Project Context

You are designing the **Bilis Tracker Passenger App** — a Flutter mobile application for students and staff of **UIN Syarif Hidayatullah Jakarta** to track campus shuttle buses in real time. Unlike the Driver App (a utility tool), this is a **daily-use consumer app** — it needs to feel approachable, calm, and immediately useful the moment it opens.

The app is map-first. There is no login screen, no onboarding wall, no dashboard. The user opens the app and sees the map. Everything else — bus details, stop info, route lists, notifications — surfaces as contextual bottom sheets layered over the map.

Design philosophy: **Notion's quietness + Google Maps' spatial clarity + the UIN light blue identity.**

---

## Design Direction

### Philosophy
> **"Open the app. See your bus. Done."**

Zero learning curve. The map is the UI. Interactions are contextual and progressive — information reveals itself when the user asks for it, not all at once. Surfaces are clean and light so the map always reads as the primary layer.

### Tone
Calm · Spatial · Helpful · Light · Campus-friendly

### Key Differences from the Driver App
The Driver App is a **tool** (functional, minimal, one job). The Passenger App is a **product** (slightly warmer, more visual, multiple use cases). It can afford slightly more character — but still no clutter, no decoration for its own sake.

---

## Brand Color System

Same UIN Syarif Hidayatullah blue foundation as the Driver App, with additions for the map context.

| Token | Hex | Usage |
|---|---|---|
| `--primary` | `#1A73C8` | Bus markers, route lines, active UI elements, CTAs |
| `--primary-light` | `#E8F3FC` | Bottom sheet accents, active stop highlight |
| `--primary-dark` | `#0D5AA7` | Pressed states, strong headings |
| `--surface` | `#FFFFFF` | Bottom sheets, floating cards |
| `--surface-2` | `#F7F9FB` | Secondary surfaces inside sheets |
| `--surface-overlay` | `rgba(255,255,255,0.92)` | Floating top bar over map (frosted/translucent) |
| `--border` | `#E2E8EE` | Dividers inside sheets |
| `--text-primary` | `#1A1F2E` | Headings, main labels |
| `--text-secondary` | `#6B7280` | Supporting text, metadata |
| `--text-disabled` | `#B0B8C1` | Empty states, placeholders |
| `--success` | `#16A34A` | AVAILABLE badge |
| `--warning` | `#D97706` | FILLING UP badge |
| `--danger` | `#DC2626` | FULL badge |
| `--marker-signal-lost` | `rgba(26,115,200,0.4)` | Dimmed bus marker on signal loss |
| `--map-route-line` | `#1A73C8` | Active route polyline |
| `--map-route-inactive` | `rgba(26,115,200,0.35)` | Inactive route segments |

---

## Typography

| Role | Typeface | Weight | Size |
|---|---|---|---|
| Bottom sheet headings | **Plus Jakarta Sans** | Bold (700) | 20–22sp |
| Section labels / route names | Plus Jakarta Sans | SemiBold (600) | 15–16sp |
| Body / stop list rows | **Inter** | Regular (400) | 14sp |
| ETA numbers (prominent) | Plus Jakarta Sans | Bold (700) | 28sp |
| Supporting metadata | Inter | Regular (400) | 12–13sp |
| Badge text | Inter | SemiBold (600) | 11sp |
| Floating top bar text | Inter | Medium (500) | 13sp |

---

## Map Style

The Google Maps layer must be **quiet** — a backdrop, not a feature. Apply a custom map style JSON with these rules:

- Roads: Light grey `#E0E6EE`, thin strokes.
- Water: Soft blue `#C9DFF0`.
- Green areas / parks: Muted sage `#D4E8D0`.
- Buildings: Light warm grey `#EDE9E4`.
- Hide: transit lines, business POIs, attraction labels, restaurant/shop icons.
- Keep visible: road names (small, grey), major landmarks, campus buildings.
- Text labels: Inter or Roboto, grey, small — never competing with bus markers.

The map must feel like a **clean campus illustration**, not a city navigation tool.

---

## Screens & Components to Design

Deliver high-fidelity mockups for the following. All at 390 × 844px (iPhone 14 baseline) in light mode. Dark mode is a v2 item.

---

### Screen 1 — Map Screen (Default / No buses active)

The base state when the app opens and no buses are currently on shift.

**Layout:**
- Full-bleed map taking the entire screen.
- Floating top bar (over the map, not above it).
- Floating recenter FAB at bottom right.
- No bottom sheet open.

**Floating Top Bar:**
- Positioned 16px from top safe area, 20px from left and right edges.
- Shape: rounded rectangle, 14px radius, `--surface-overlay` background (slightly frosted), subtle shadow (`0 2px 8px rgba(0,0,0,0.10)`).
- Height: 52px.
- Left: small bus icon (20px, `--primary`) + `"Bilis Tracker"` in Inter Medium 14sp `--text-primary`.
- Right: status pill — grey dot + `"No buses active"` in Inter Regular 13sp `--text-secondary`.
- Entire bar is tappable → opens Route List Sheet.

**Recenter FAB:**
- 52 × 52px circle.
- `--surface` background, `--border` 1px border, shadow `0 2px 8px rgba(0,0,0,0.12)`.
- Compass/location icon in `--primary`, 24px.
- Positioned 24px from right edge, 32px above bottom safe area.

**Map State:**
- UIN campus visible, route polylines drawn in `--map-route-inactive` (no active buses).
- Stop markers visible as small dots.
- No bus markers.

---

### Screen 2 — Map Screen (Buses Active)

Same layout as Screen 1 with active buses on the map.

**Top Bar changes:**
- Right pill: pulsing green dot + `"3 buses active"` in `--text-primary` SemiBold.
- Pulse animation: soft scale `1.0 → 1.4 → 1.0`, 1.5s loop, green `#16A34A`.

**Bus Markers (design as custom Flutter marker):**

Design a custom marker asset for the developer to implement:
- Shape: rounded rectangle, 14px radius, 48 × 32px.
- Fill: `--primary` (`#1A73C8`).
- Icon: small white bus icon (16px) centered.
- Below the shape: a small downward triangle pointer (like a map pin tail) in `--primary`.
- Seat badge: small pill overlaid at top-right corner of the marker. 8px radius, 12sp text, SemiBold.
  - AVAILABLE: green fill `#16A34A`, white text.
  - FILLING UP: amber fill `#D97706`, white text.
  - FULL: red fill `#DC2626`, white text.
- Route label: `"Route A"` in Inter SemiBold 11sp white, inside the marker below the bus icon.
- Signal lost state: entire marker at 40% opacity, badge replaced with a grey `"···"` pill.

**Route Polylines:**
- Active segment (bus has passed): `--primary` at 100% opacity, 4dp stroke.
- Upcoming segment (bus hasn't reached yet): `--primary` at 35% opacity, 4dp stroke.
- Multiple routes: use `--primary` for Route A. If Route B exists, use a teal variant `#0D9488` to distinguish.

**Stop Markers:**
- Default: 10dp circle, `--primary` fill, white 2px border.
- Highlighted (tapped): 14dp circle, `--primary-dark` fill, white 3px border, subtle shadow.

---

### Screen 3 — Bus Info Bottom Sheet

Triggered by tapping a bus marker. Partial-height bottom sheet (~45% screen height).

**Layout:**
- White background, top corners 20px radius.
- Drag handle: 4 × 36px rounded pill, `#D1D5DB`, centered, 12px from top.
- 20px internal horizontal padding.

**Contents (top to bottom):**

1. **Header row** — route name left-aligned (`"Route A — Gate 1 → Library"`, Plus Jakarta Sans Bold 18sp), dismiss X button right-aligned (24px, `--text-secondary`).

2. **Seat status row** — large seat badge (pill, 14sp SemiBold) on the left. On the right: `"12 / 20 seats"` in Inter Regular 14sp `--text-secondary`. Put these side by side with a 12px gap.

3. **Divider** — 1px `--border`.

4. **Next stop highlight card** — `--primary-light` background, 12px radius, 16px padding.
   - Left: clock icon (`--primary`, 20px).
   - Center: stop name in Plus Jakarta Sans SemiBold 16sp + `"Next stop"` label above in Inter 11sp uppercase `--text-secondary`.
   - Right: ETA in Plus Jakarta Sans Bold 28sp `--primary` (e.g. `"3 min"`).

5. **Upcoming stops list** — label `"UPCOMING STOPS"` in 11sp uppercase Inter `--text-secondary` with a `--border` divider.
   Each row:
   - Stop name in Inter Regular 14sp `--text-primary`.
   - ETA on the right in Inter SemiBold 13sp `--primary`.
   - Light `--border` divider between rows.

6. **Speed row** — small metadata row at the bottom: speedometer icon + `"28 km/h"` in Inter Regular 13sp `--text-secondary`.

---

### Screen 4 — Stop Info Bottom Sheet

Triggered by tapping a stop marker. Partial-height (~40% screen).

Same sheet structure (drag handle, 20px padding, white background, 20px top radius).

**Contents:**

1. **Stop name** — Plus Jakarta Sans Bold 20sp, full width.

2. **"BUSES APPROACHING" label** — 11sp uppercase Inter `--text-secondary` with divider.

3. **Bus rows** — one row per approaching bus:
   - Left: route color dot (12px circle in `--primary` or teal for Route B) + route name Inter SemiBold 14sp.
   - Right: ETA pill — `--primary-light` background, `--primary` text, Inter SemiBold 13sp, 8px radius (e.g. `"4 min"`). When `"Arriving now"`: green fill, white text.
   - Seat badge below route name (small, 11sp).
   - `--border` divider between rows.

4. **Notify me row** — at the bottom, separated by a divider:
   - Bell icon (20px, `--primary`) + `"Notify me when arriving"` Inter Regular 14sp `--text-primary`.
   - Toggle switch on the right. Active state: `--primary` fill.
   - When toggled ON: show a quiet confirmation below — `"We'll alert you 2 min before arrival."` 12sp `--text-secondary`.

---

### Screen 5 — Route List Sheet

Full-height bottom sheet. Triggered by tapping the floating top bar.

**Layout:**
- Full height, 20px top radius.
- Drag handle at top.
- `"Routes"` title in Plus Jakarta Sans Bold 20sp, 20px padding, with a close X button.
- Scrollable list of route cards below.

**Route Card:**
- `--surface` background, `--border` 1px border, 12px radius, 16px padding, 12px gap between cards.
- Left: color dot (14px, `--primary` for Route A / teal for Route B) + route name Plus Jakarta Sans SemiBold 16sp.
- Status row below name: active indicator (pulsing green dot + `"Active — 1 bus running"`) or `"Inactive"` in `--text-secondary`.
- Stops list below status: ordered horizontal scroll of stop name pills — `--surface-2` background, `--border` border, 8px radius, 12sp Inter, 8px horizontal padding. Show max 4, then `"+2 more"` pill.
- Entire card tappable → closes sheet, pans map to show the full route.

---

### Screen 6 — Empty State (No Buses / Off Hours)

Shown as a centered overlay on the map when no buses are active and the user has been on the map for 5+ seconds.

**Layout:**
- Semi-transparent bottom card (not full screen — map stays visible above).
- White background, 20px top radius, 24px padding.
- Illustration: simple flat bus icon or custom campus illustration (32 × 32px `--primary` icon, no complex art).
- Title: `"No buses running right now"` Plus Jakarta Sans SemiBold 18sp.
- Body: `"Shuttle services are typically active on weekdays, 7 AM – 5 PM."` Inter Regular 14sp `--text-secondary`, centered.
- This card does NOT have a dismiss button — it auto-hides when a bus comes online.

---

### Screen 7 — Connection Error Banner

Non-blocking. Slides in from top, sits below the floating top bar.

- `--surface` background, amber left border 4px, `--border` right/top/bottom border.
- 16px padding, 12px radius.
- Warning icon (16px `--warning`) + `"Reconnecting to server…"` Inter Regular 14sp.
- Auto-dismisses when reconnected. No close button.

---

### Screen 8 — Notification (Push — for reference only, not a screen)

Design a reference mockup of the FCM push notification appearance:

- **iOS style:**
  - App icon + `"Bilis Tracker"` title.
  - Title: `"Bus arriving soon 🚌"`.
  - Body: `"Route A is 2 minutes away from Main Gate."`

- **Android style:**
  - Same content, expanded notification with the route name as a subtitle.

---

## Spacing & Layout System

Same 8px base grid as the Driver App.

| Token | Value |
|---|---|
| Screen edge padding | 20px |
| Bottom sheet internal padding | 20px |
| Gap between sheet sections | 16px |
| Card internal padding | 16px |
| Gap between list rows | 0 (use dividers instead) |
| Floating top bar height | 52px |
| Floating top bar from screen edge | 16px top, 20px left/right |
| Recenter FAB size | 52 × 52px |
| Bottom sheet top radius | 20px |
| Drag handle size | 4 × 36px |
| ETA number size | 28sp (prominent), 14sp (list rows) |

---

## Component Rules

### Bottom Sheets
- Always 20px top border radius.
- White background, no shadow on the sheet itself (rely on the map dimming slightly behind it).
- Drag handle: `#D1D5DB` 4 × 36px pill, 12px from top edge.
- Dismiss: swipe down, or tap X icon if one is provided.
- Partial height sheets leave the map visible above — never full-screen except Route List.
- Do not stack multiple bottom sheets — closing one and opening another is the pattern.

### Floating Top Bar
- Always `--surface-overlay` (`rgba(255,255,255,0.92)`), never solid white — it must feel like it's floating over the map.
- Subtle shadow only. No border.
- Stays fixed at top — does not scroll or move.

### Bus Marker
- Provide as a design asset (PNG or SVG) at 2× and 3× for the developer to use as a Flutter custom marker.
- Design all 4 states: AVAILABLE, FILLING UP, FULL, SIGNAL LOST.
- Keep marker compact — max 56 × 44px at 1× to avoid cluttering the map.

### ETA Display
- When ETA < 1 minute: change to `"Arriving now"` in `--success` green, not a countdown.
- When ETA is unknown / signal lost: show `"—"` in `--text-disabled`.

### Seat Badge (same system as Driver App)

| State | Label | Background | Text |
|---|---|---|---|
| 0–49% full | `AVAILABLE` | `#DCFCE7` | `#16A34A` |
| 50–89% full | `FILLING UP` | `#FEF3C7` | `#D97706` |
| 90–100% full | `FULL` | `#FEE2E2` | `#DC2626` |

---

## Motion & Microinteractions

| Interaction | Animation |
|---|---|
| Bottom sheet open | Slide up, 300ms ease-out cubic |
| Bottom sheet close | Slide down, 220ms ease-in |
| Bus marker added to map | Fade in + scale from 0.7 → 1.0, 250ms |
| Bus marker removed (offline) | Fade out, 300ms |
| Bus marker position update | Interpolated glide, 800ms ease-in-out (handled by developer) |
| Status pill pulse (active buses) | Scale 1.0 → 1.4 → 1.0, 1.5s loop |
| ETA countdown | Text updates every 1 second, no animation — just number change |
| Notify toggle ON | Spring bounce on the toggle thumb, 180ms |
| Route card tap | Brief scale press 0.97, 100ms |

---

## Accessibility Requirements

- Minimum tap target: **48 × 48dp** — bus markers, stop markers, and FAB must all meet this even if visually smaller (use invisible hit area padding).
- Color contrast: **≥ 4.5:1** for all text inside bottom sheets.
- Map markers must not rely on color alone — the route label text inside the marker also identifies the bus.
- Seat badge always includes a text label — never color only.
- ETA displayed as text (not icon-only).

---

## Deliverables Expected from Designer

| Deliverable | Format |
|---|---|
| Component library | Figma (Auto Layout, design tokens, variants) |
| All 8 screens / states — light mode | Figma frames at 390 × 844px |
| Android adaptation | 360 × 800px variant for key screens (Map + Bus Info Sheet) |
| Bus marker assets | All 4 states as SVG/PNG at 1×, 2×, 3× |
| Stop marker assets | Default + highlighted states |
| Interactive prototype | Figma — Map → tap bus → Bus Info Sheet → tap stop → Stop Info Sheet → Notify toggle |
| Custom map style JSON | Google Maps style JSON for the quiet campus map look |
| Design tokens file | JSON or Figma Tokens plugin export |
| Handoff notes | Spacing, radius, shadow, animation timing per component |

---

## What to Avoid

- No splash screen or loading animation beyond a subtle map tile fade-in.
- No bottom navigation bar — the map is always the root.
- Do not cover the map with full-screen sheets except the Route List (and even that is a last resort).
- No decorative illustrations beyond the empty state icon.
- Do not use blue on the map background or non-interactive surfaces — it competes with the route polylines.
- Do not make the floating top bar a full app bar (it must feel lightweight, floating, not docked).
- No auto-opening bottom sheets — all sheets are user-initiated.
- No tooltip bubbles or popups on the map — use the bottom sheet pattern consistently.
- Do not crowd bus markers with too much text — route label + badge only.

---

## Reference & Inspiration

| Source | What to borrow |
|---|---|
| **Notion** | Quiet surface, typographic hierarchy, clean sheets |
| **Google Maps** | Map-first layout, contextual bottom sheets, marker design language |
| **Citymapper** | ETA clarity, transit-focused information density |
| **Moovit** | Stop info layout, approaching buses list |
| **Linear** | Subtle card shadows, status indicators |
| **UIN Jakarta website** (uinjkt.ac.id) | Official light blue `#1A73C8`, institutional identity |

---

*Bilis Tracker · Passenger App UI/UX Spec v1.0 · UIN Syarif Hidayatullah Jakarta*