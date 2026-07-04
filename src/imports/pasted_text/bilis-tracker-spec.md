# Bilis Tracker — Passenger App
## Developer Specification Prompt

---

## Overview

Build the **Bilis Tracker Passenger App** — a Flutter mobile application (iOS & Android) for students and staff at UIN Syarif Hidayatullah Jakarta. The app shows a live Google Maps view of all active campus shuttle buses, their routes, bus stops, ETA to each stop, and real-time seat availability. It is a read-only, consume-only app — passengers do not interact with the bus; they only observe.

---

## Platform & Stack

| Item | Decision |
|---|---|
| Framework | Flutter (Dart) — single codebase for iOS and Android |
| State Management | Riverpod or BLoC |
| Maps | Google Maps Flutter SDK (`google_maps_flutter`) |
| Real-time | WebSocket (`web_socket_channel`) — subscribe to live bus telemetry |
| HTTP | `dio` for REST calls (routes, stops, schedules) |
| Notifications | Firebase Cloud Messaging (FCM) for arrival alerts |
| Local Storage | `shared_preferences` for user preferences (saved stops, notification opt-in) |
| Auth | Optional / anonymous — no login required for v1 pilot |

---

## Authentication

- **No login required** for v1. The app is open to anyone on campus.
- App opens directly to the map screen.
- User preferences (saved stops, notification settings) are stored locally on device only.
- Future versions may add UIN SSO login for personalized features — design with this extensibility in mind but do not implement it in v1.

---

## Core Screens

### 1. Map Screen *(primary screen — app opens here)*

This is the only screen the user spends most of their time on. It must be fast, clear, and require zero learning curve.

#### 1a. Map View
- Full-screen Google Maps view.
- Center on UIN Syarif Hidayatullah Jakarta campus on first load (`lat: -6.3067, lng: 106.7561`), zoom level ~15.
- Map style: use a **custom light map style** (muted roads, no POI clutter) so bus markers and route lines stand out. Use the Google Maps JSON styling API to reduce noise — hide default transit, business labels, and points of interest except campus landmarks.
- Tile provider: Google Maps Platform (standard).

#### 1b. Bus Markers
Each active bus appears as a custom animated marker on the map.

- Marker shape: rounded rectangle or circle with a bus icon inside.
- Color: UIN blue (`#1A73C8`) when active.
- Label: bus route short code below the marker (e.g. `"Route A"`).
- Seat badge: small pill overlaid on the marker — `AVAILABLE` (green) / `FILLING UP` (amber) / `FULL` (red).
- Marker animates smoothly to new coordinates on every GPS update (interpolated movement — do NOT snap/jump).
- Inactive buses (OFF SHIFT) are immediately removed from the map.
- Tapping a bus marker opens the **Bus Info Bottom Sheet** (see Section 1e).

#### 1c. Route Polylines
- Draw predefined route paths as polylines on the map.
- Color: `#1A73C8` with 40% opacity for inactive segments, 100% opacity for the segment the bus is currently on.
- Line weight: 4dp.
- Routes are loaded once from the REST API on app start and cached locally.
- Multiple routes should be visually distinguishable if more than one route is active (use route color variants or dashed lines for secondary routes).

#### 1d. Bus Stop Markers
- Custom stop markers: small solid circle (10dp diameter) in UIN blue with a white border.
- Tapping a stop marker opens the **Stop Info Bottom Sheet** (see Section 1f).
- Stop labels: show stop name on tap only — do not render all labels simultaneously (too cluttered).

#### 1e. Bus Info Bottom Sheet
Triggered by tapping a bus marker. Slides up from the bottom, partial height (~40% screen).

**Contents:**
- Bus/route name (e.g. `"Route A — Gate 1 → Library"`).
- Seat status badge (AVAILABLE / FILLING UP / FULL) — large, prominent.
- Seat count: `"12 / 20 seats taken"`.
- Current speed: `"28 km/h"`.
- Next stop: stop name + ETA in minutes (e.g. `"Next: Main Library — 3 min"`).
- List of upcoming stops on the route with individual ETAs.
- Dismiss by swiping down or tapping outside.

#### 1f. Stop Info Bottom Sheet
Triggered by tapping a stop marker. Slides up from the bottom, partial height (~35% screen).

**Contents:**
- Stop name (large heading).
- List of buses approaching this stop, each row showing:
  - Route name.
  - ETA (e.g. `"Arriving in 4 min"`).
  - Seat status badge.
- "Notify me when arriving" toggle — enables a push notification when the next bus is 2 minutes away from this stop.
- Dismiss by swiping down or tapping outside.

#### 1g. Top Search / Info Bar
A floating card at the top of the map (not a full app bar — it floats over the map).

**Contents:**
- Left: `"Bilis Tracker"` wordmark or small bus icon.
- Center/right: A compact status indicator — `"3 buses active"` or `"No buses active"` with a pulsing dot.
- Tapping the bar opens the **Route List Sheet** (full list of routes and their statuses).

#### 1h. Recenter Button
- Floating action button (FAB) at the bottom right.
- Tapping re-centers the map to the campus center at default zoom.
- Icon: a location/compass icon.

---

### 2. Route List Sheet *(accessible from top bar)*

Full-height bottom sheet. Shows all routes.

**Contents:**
- Each route as a card:
  - Route name and color indicator.
  - Status: `"Active — 1 bus running"` or `"Inactive"`.
  - List of stops in order (scrollable if long).
- Tapping a route card pans the map to show the full route and highlights its polyline.

---

### 3. Notifications / Alerts *(no separate screen — managed via Stop Info Sheet)*

- Notification opt-in is per stop, toggled from the Stop Info Bottom Sheet.
- Stored locally in `shared_preferences`.
- When a bus is within 2 minutes of the subscribed stop, the backend sends an FCM push.
- Push notification payload:

```json
{
  "title": "Bus arriving soon",
  "body": "Route A is 2 minutes away from Main Gate.",
  "data": {
    "stop_id": "string",
    "route_id": "string",
    "bus_id": "string",
    "eta_seconds": 120
  }
}
```

- Tapping the notification deep-links back to the map with the relevant stop's bottom sheet open.

---

## Real-Time Data: WebSocket

### Connection
- **Endpoint:** `wss://<host>/ws/passenger`
- No auth header required for v1 (public channel).
- Connect on app foreground, disconnect on app background (passengers do not need background updates).
- Send a `PING` frame every 20 seconds; expect `PONG`.

### Incoming Telemetry Frame
The server pushes a frame for each active bus every 5 seconds:

```json
{
  "bus_id": "string",
  "route_id": "string",
  "driver_id": "string",
  "latitude": 0.000000,
  "longitude": 0.000000,
  "speed_kmh": 0.0,
  "seats_taken": 0,
  "seats_capacity": 0,
  "next_stop_id": "string",
  "next_stop_eta_seconds": 0,
  "timestamp": "ISO8601"
}
```

### Incoming Event Frames
In addition to telemetry, the server pushes event frames:

```json
{ "event": "BUS_ONLINE",  "bus_id": "string", "route_id": "string" }
{ "event": "BUS_OFFLINE", "bus_id": "string" }
{ "event": "SIGNAL_LOST", "bus_id": "string" }
```

- `BUS_ONLINE` → add marker to map.
- `BUS_OFFLINE` → remove marker from map immediately.
- `SIGNAL_LOST` → dim the bus marker (50% opacity) and show `"Signal lost"` in the Bus Info Sheet until signal recovers.

### Marker Animation (Smooth Movement)
When a new coordinate arrives for a bus, do NOT snap the marker. Interpolate position:
- Duration: 800ms
- Easing: ease-in-out
- Use a `Timer`-based animation loop updating the marker position every 16ms (60fps target).

---

## REST API Endpoints (consumed by Passenger App)

| Method | Endpoint | Purpose | Cache |
|---|---|---|---|
| `GET` | `/routes` | All routes with metadata | On app start, 1 hour TTL |
| `GET` | `/routes/:id/stops` | Ordered list of stops for a route | On app start, 1 hour TTL |
| `GET` | `/stops` | All stops with coordinates and names | On app start, 1 hour TTL |
| `GET` | `/buses/active` | Snapshot of all currently active buses | On WebSocket connect (fallback) |

All responses are JSON. Cache aggressively — routes and stops change rarely. Bust cache on app foreground if TTL expired.

---

## ETA Computation (Client-Side)

ETA is provided by the backend in `next_stop_eta_seconds` per telemetry frame. The client must:

1. Store the `eta_seconds` and the `timestamp` of the frame.
2. Count down locally every second: `displayed_eta = eta_seconds - (now - timestamp)`.
3. On the next frame (5 seconds later), reset with the new server value.
4. Display format:
   - `< 60 seconds` → `"Arriving now"`
   - `1–59 minutes` → `"3 min"` or `"12 min"`
   - `≥ 60 minutes` → `"1h 4m"`

For stops beyond the next stop on the route, ETA is calculated as:
`next_stop_eta + sum of estimated segment times to target stop`

Segment times are provided by the backend in the `/routes/:id/stops` response as `estimated_seconds_to_next`.

---

## Seat Status Logic (Client-Side)

Computed from `seats_taken / seats_capacity` on each telemetry frame:

| Occupancy | Badge Label | Badge Style |
|---|---|---|
| 0 – 49% | `AVAILABLE` | Green background `#DCFCE7`, text `#16A34A` |
| 50 – 89% | `FILLING UP` | Amber background `#FEF3C7`, text `#D97706` |
| 90 – 100% | `FULL` | Red background `#FEE2E2`, text `#DC2626` |

---

## Permissions

| Permission | When | Reason shown to user |
|---|---|---|
| Notifications | On first "Notify me" toggle | "To alert you when your bus is 2 minutes away." |
| Location (optional, foreground only) | On first map open (optional prompt) | "To show your position on the campus map." |

Location is **optional** — the app fully works without it. If denied, no user location dot is shown on map. Do not block any functionality behind location permission.

---

## Error & Edge Case Handling

| Scenario | Behavior |
|---|---|
| No internet on launch | Show full-screen error: `"No connection. Check your network."` with a Retry button. |
| WebSocket disconnects | Attempt silent reconnect every 3 seconds. Show subtle top banner: `"Reconnecting…"` after 10 seconds. |
| No active buses | Map is still shown. Top bar reads: `"No buses active right now"`. No markers on map. |
| GPS signal lost on a bus | Dim that bus's marker to 50% opacity. Show `"Signal lost"` in Bus Info Sheet. Auto-recover when signal resumes. |
| Route/stops data fails to load | Show toast: `"Couldn't load route data. Pull to refresh."` Map still shows any live buses from WebSocket. |
| Notification permission denied | Do not ask again. Remove "Notify me" toggle from Stop Info Sheet. Show a quiet note: `"Enable notifications in Settings to use this feature."` |

---

## Performance Requirements

| Metric | Target |
|---|---|
| App cold start to map visible | < 2.5 seconds |
| WebSocket message to marker update | < 100ms |
| Marker animation frame rate | 60fps |
| REST data load (routes + stops) | < 1 second on campus WiFi |
| Memory usage (active tracking, 5 buses) | < 120MB |

- Dispose WebSocket and map listeners on app background.
- Remove off-screen marker objects when bus goes offline — do not accumulate stale markers.
- Use `const` widgets and `RepaintBoundary` around the map widget to avoid unnecessary rebuilds.

---

## Google Maps Configuration

- **Map type:** `MapType.normal`
- **Custom style JSON:** Apply a minimal map style to reduce clutter. Remove transit, business, and attraction labels. Keep road network and building footprints. (Designer to provide the JSON; developer to apply via `mapStyle` property.)
- **Initial camera:** `CameraPosition(target: LatLng(-6.3067, 106.7561), zoom: 15.5)`
- **Gestures:** All default gestures enabled (pinch zoom, pan, rotate, tilt).
- **Compass:** Hidden (use custom recenter FAB instead).
- **My Location button:** Hidden (use custom recenter FAB).
- **My Location layer:** Enabled only if location permission is granted.
- **Traffic layer:** Disabled.
- **Indoor map:** Disabled.

---

## Deep Link Handling

Support the following deep link scheme for FCM notification taps:

```
bilistracker://stop?stop_id=<id>
```

On receiving this deep link:
1. Open the app (or bring to foreground).
2. Navigate to the Map screen.
3. Pan map to the stop's coordinates.
4. Open the Stop Info Bottom Sheet for that stop.

Use `go_router` or `uni_links` package for deep link handling.

---

## Out of Scope (Passenger App v1)

- User accounts, login, or profile pages.
- Trip history or favorites sync across devices.
- In-app chat or feedback to driver.
- Accessibility features beyond standard Flutter a11y (screen reader support is a v2 item).
- Offline map tiles.
- Multi-language support (Bahasa Indonesia added in v2).

---

## Definition of Done

- [ ] App opens directly to map screen, no login required.
- [ ] Google Maps loads centered on UIN campus with custom quiet style.
- [ ] Active buses appear as custom markers with seat badge and route label.
- [ ] Bus markers animate smoothly (interpolated, not snapping) on position update.
- [ ] Route polylines are drawn on the map with correct opacity.
- [ ] Bus stop markers are visible; tapping opens Stop Info Bottom Sheet.
- [ ] Tapping a bus marker opens Bus Info Bottom Sheet with ETA and seat info.
- [ ] ETA counts down live between server frames.
- [ ] Seat status badge updates reactively on each telemetry frame.
- [ ] `BUS_OFFLINE` event removes marker from map immediately.
- [ ] `SIGNAL_LOST` event dims marker and shows status in bottom sheet.
- [ ] "Notify me" toggle sends FCM subscription and triggers notification at 2-minute ETA.
- [ ] Deep link from FCM notification opens correct stop bottom sheet.
- [ ] Reconnect logic works silently on WebSocket drop.
- [ ] All error states show appropriate non-blocking UI feedback.
- [ ] Location permission is optional — full app functionality without it.
- [ ] App tested on Android 10+ and iOS 15+.
- [ ] Cold start to map visible in under 2.5 seconds on mid-range device.

---

*Bilis Tracker · Passenger App Spec v1.0 · UIN Syarif Hidayatullah Jakarta*