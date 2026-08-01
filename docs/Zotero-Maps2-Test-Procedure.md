# Zotero Maps 2 — Test Procedure

**Version 1.2 · Zotero 9.0+ · May 2026**

> This document provides a step-by-step procedure to verify that every feature of Zotero Maps 2 works correctly after installation. Tests are ordered from foundational to advanced. Run them in sequence — later tests assume earlier ones have passed.

---

## Prerequisites

Before starting, ensure:

- [ ] Zotero 9.0 or newer is installed and running
- [ ] The plugin is installed as `zotero-maps2-ready.xpi` (with real Leaflet files, not placeholders)
- [ ] You have at least 5 items in your library with coordinates in their Extra field
- [ ] You have at least one item with a Place field value and no coordinates (for geocoding tests)
- [ ] An internet connection is available (for tile loading, geocoding, and webmap tests)

### Sample test data

Add these items to a test collection called **ZM2 Test**. Use any item type (Journal Article works well).

| Title | Extra field value | Date | Place |
|---|---|---|---|
| Amsterdam Test | `geo: 52.3728, 4.8936` | 1850 | Amsterdam |
| Berlin Test | `lat: 52.5200  lon: 13.4050` | 1920 | Berlin |
| Paris Test | `coordinates: 48.8566, 2.3522` | 1975 | Paris |
| London Test | `geo: 51.5074, -0.1278` | 1990 | London |
| New York Test | `location: 40.7128, -74.0060` | 2010 | New York |
| Tag Test | *(no Extra coords)* | 1965 | Rome |
| No Coords | *(no coordinates)* | 2005 | Tokyo |

For **Tag Test**, add a tag with value `geo:41.9028,12.4964` (Rome coordinates).

---

## Test Suite

---

### T01 — Plugin Installation

**Purpose:** Verify the plugin loads without errors.

**Steps:**

1. Open Zotero → **Settings → Plugins** (macOS: **Zotero → Settings**; Windows/Linux: **Edit → Preferences**)
2. Check that **Zotero Maps 2** appears in the plugin list with version `1.2.0` and status `Enabled`
3. Open the **Error Console** (macOS: `Tools → Developer → Error Console`)
4. Look for any lines containing `ZoteroMaps2` with severity `ERROR`

**Expected result:**

- [ ] Plugin listed as version 1.2.0, Enabled
- [ ] Debug log contains `ZoteroMaps2: startup complete`
- [ ] No `ERROR`-level lines mentioning `ZoteroMaps2` in the Error Console
- [ ] No `XML Parsing Error` lines in the Error Console

**Fail indicators:** Plugin listed as `Incompatible`, `Disabled`, or missing entirely; any `ERROR` line from ZoteroMaps2.

---

### T02 — Menu Item

**Purpose:** Verify the Tools menu entry is present and functional.

**Steps:**

1. Click the **Tools** menu in the Zotero menu bar
2. Look for the entry **Zotero Maps 2**

**Expected result:**

- [ ] `Zotero Maps 2` menu item is present in the Tools menu
- [ ] Clicking it opens the map panel on the right side of the Zotero window
- [ ] Clicking it again closes the panel

**Fail indicators:** Menu item absent; clicking produces no visible result.

---

### T03 — Preferences Pane

**Purpose:** Verify the preferences pane loads and displays all controls.

**Steps:**

1. Open Zotero Settings / Preferences
2. Click **Zotero Maps 2** in the left panel list

**Expected result:**

- [ ] The pane loads without a blank white area
- [ ] The following controls are visible:
  - Map engine dropdown (Leaflet / MapLibre)
  - Default view mode dropdown
  - Default basemap dropdown
  - Geocoder dropdown
  - "Coordinates from tags" checkbox
  - "Auto-fit on load" checkbox
  - Animation speed number field
  - "Cache wissen" (Clear cache) button
- [ ] Changing a dropdown saves immediately (no Save button needed)
- [ ] Reopening the pane shows the saved values

**Fail indicators:** Pane shows empty white space; controls missing; values reset on close.

---

### T04 — Map Panel Layout

**Purpose:** Verify all UI sections render inside the panel.

**Steps:**

1. Open the map panel via Tools → Zotero Maps 2
2. Inspect the panel from top to bottom

**Expected result:**

- [ ] **Header bar** — blue, shows "🗺️ Zotero Maps 2", basemap dropdown, and ✕ close button
- [ ] **Toolbar** — shows: 📍 Markers, 🔵 Clusters, 🔥 Heatmap, 📂 Importeer, 💾 GeoJSON, 🌐 Webkaart
- [ ] **Timeline area** — shows "Tijdlijn" label, ↺ Reset button, and an SVG area
- [ ] **Animation bar** — shows ▶ Play button and Speed slider
- [ ] **Overlay panel** — shows "Geen overlay-lagen"
- [ ] **Status bar** — shows a short text message
- [ ] **Map canvas** — shows a rendered map with OpenStreetMap tiles

**Fail indicators:** Any section missing or collapsed; map canvas blank or showing an error.

---

### T05 — Coordinate Parsing: Extra Field Formats

**Purpose:** Verify all supported coordinate formats in the Extra field are recognised.

**Steps:**

1. Select the **ZM2 Test** collection in the left panel
2. Open the map panel — it should auto-refresh

**Expected result:**

- [ ] A marker or cluster appears near **Amsterdam** (52.37°N, 4.89°E)
- [ ] A marker appears near **Berlin** (52.52°N, 13.41°E) — tests `lat:/lon:` format
- [ ] A marker appears near **Paris** (48.86°N, 2.35°E) — tests `coordinates:` format
- [ ] A marker appears near **London** (51.51°N, −0.13°E) — tests `geo:` format
- [ ] A marker appears near **New York** (40.71°N, −74.01°W) — tests `location:` format
- [ ] **No Coords** item produces no marker
- [ ] Status bar shows "5 items" or "6 items" (depending on geocoding/tag settings)

**Fail indicators:** Any of the 5 coordinate-bearing items not appearing on the map.

---

### T06 — Coordinate Parsing: Tags

**Purpose:** Verify coordinates stored as tags are recognised.

**Steps:**

1. Ensure **Tag Test** item has the tag `geo:41.9028,12.4964`
2. Ensure Settings → Zotero Maps 2 → "Coordinates from tags" is **On**
3. Refresh the map (reselect the ZM2 Test collection)

**Expected result:**

- [ ] A marker appears near **Rome** (41.90°N, 12.50°E)
- [ ] Status bar item count increases by 1 compared to T05

**Fail indicators:** Rome marker absent; count unchanged.

---

### T07 — View Modes

**Purpose:** Verify all three view modes render correctly and switch cleanly.

**Steps:**

1. With markers visible, click **🔵 Clusters** in the toolbar
2. Zoom out so all markers are visible — look for cluster circles
3. Click **🔥 Heatmap**
4. Click **📍 Markers** to return to individual pins

**Expected result:**

- [ ] **Clusters mode:** Multiple markers within proximity merge into a numbered circle; circle shows correct count; clicking a cluster zooms in
- [ ] **Heatmap mode:** A colour gradient appears at each marker location; no individual pins visible
- [ ] **Markers mode:** Individual pins return; previous layers are cleanly removed (no ghost layers)
- [ ] Switching modes never leaves both a heatmap and cluster layer visible simultaneously

**Fail indicators:** Old layer remains after switching; heatmap or cluster never appears; switching crashes the panel.

---

### T08 — Basemap Switching

**Purpose:** Verify all 8 basemaps load correctly.

**Steps:**

1. Open the basemap dropdown in the panel header
2. Select each option in turn and wait 2–3 seconds for tiles to load

**Expected result:**

- [ ] **OSM Standaard** — standard OpenStreetMap tile style
- [ ] **OSM Humanitarian** — softer, pink-accented HOT style
- [ ] **Carto Light** — minimal light grey style
- [ ] **Carto Dark** — dark background style
- [ ] **Stamen Toner** — black-and-white graphic style
- [ ] **Stamen Watercolor** — watercolour painterly style
- [ ] **NL Kadaster BRT** — Dutch topographic style (most detail visible at zoom 10+)
- [ ] **ESRI World Imagery** — satellite/aerial photography
- [ ] Switching basemap does not remove markers or clusters
- [ ] Previous basemap tile layer is removed when new one loads

**Fail indicators:** Any basemap shows only grey tiles after 5 seconds; markers disappear when switching.

---

### T09 — Collection Synchronisation

**Purpose:** Verify the map updates automatically when the selected collection changes.

**Steps:**

1. Create a second test collection called **ZM2 Test 2** containing only the Amsterdam Test and Berlin Test items
2. Select **ZM2 Test** in the left panel — note the marker count
3. Select **ZM2 Test 2** in the left panel — wait 1–2 seconds

**Expected result:**

- [ ] Map updates automatically when ZM2 Test 2 is selected
- [ ] Only 2 markers are visible (Amsterdam and Berlin)
- [ ] Status bar shows "2 items"
- [ ] Selecting **ZM2 Test** again restores all markers

**Fail indicators:** Map does not update; count stays the same; extra markers visible.

---

### T10 — Search Synchronisation

**Purpose:** Verify the map respects the Zotero search bar filter.

**Steps:**

1. Select **ZM2 Test** collection
2. Type `Amsterdam` in the Zotero search bar
3. Wait 1–2 seconds for the map to update
4. Clear the search bar

**Expected result:**

- [ ] Map shows only the Amsterdam Test marker while search is active
- [ ] Status bar shows "1 item"
- [ ] Clearing the search restores all markers

**Fail indicators:** Map ignores the search filter.

---

### T11 — Timeline Sparkline

**Purpose:** Verify the sparkline renders correctly and reflects the current item set.

**Steps:**

1. Select **ZM2 Test** collection with all 7 items
2. Inspect the sparkline above the animation controls

**Expected result:**

- [ ] Bars appear for each year represented in the collection (1850, 1920, 1965, 1975, 1990, 2010)
- [ ] Bar heights differ proportionally to item count (all should be equal height since each year has 1 item)
- [ ] Hovering over a bar shows a tooltip: `year: N items`

**Fail indicators:** Sparkline empty despite items having dates; all bars the same height when counts differ.

---

### T12 — Timeline Click Filter

**Purpose:** Verify clicking a bar filters the map to that year.

**Steps:**

1. Click the bar for **1850** in the sparkline

**Expected result:**

- [ ] Map shows only the Amsterdam Test marker
- [ ] Status bar shows "1 item"
- [ ] The 1850 bar turns bright blue; all other bars turn light blue
- [ ] The label above the sparkline shows "1850"

**Steps (reset):**

2. Click **↺ Reset**

**Expected result:**

- [ ] All markers return
- [ ] All bars return to their previous colours
- [ ] Label clears

**Fail indicators:** Filter not applied; wrong item shown; Reset does not restore all items.

---

### T13 — Timeline Brush Selection

**Purpose:** Verify drag-select on the sparkline applies a date range filter.

**Steps:**

1. Click and drag from the **1920** bar to the **1975** bar on the sparkline
2. Release the mouse

**Expected result:**

- [ ] Map shows only items from 1920, 1965, and 1975 (Berlin, Tag Test/Rome, Paris)
- [ ] Status bar shows "3 items"
- [ ] Label shows "1920–1975"
- [ ] Selected range is highlighted with a blue overlay while dragging

**Fail indicators:** Brush has no effect; wrong year range applied; drag overlay not visible.

---

### T14 — Animation

**Purpose:** Verify the year animation plays through all years correctly.

**Steps:**

1. Click **▶ Play**
2. Observe the map and sparkline for at least 6 steps
3. Click **⏸ Pause**

**Expected result:**

- [ ] Button label changes to "⏸ Pause" when playing, "▶ Play" when paused
- [ ] Year label next to the button updates each step
- [ ] Map shows only items from the current animation year
- [ ] Active bar in sparkline turns orange and moves with each step
- [ ] All years with items are visited in ascending order
- [ ] Animation loops back to the first year after the last

**Steps (speed test):**

4. Move the Speed slider to the far left (fastest, ~100 ms)
5. Verify the animation cycles faster
6. Move to the far right (slowest, ~2000 ms)
7. Verify the animation slows down

**Expected result:**

- [ ] Speed slider visibly affects animation pace

**Fail indicators:** Play button has no effect; year label does not change; animation does not loop; speed slider does nothing.

---

### T15 — Geocoding (Nominatim)

**Purpose:** Verify automatic geocoding from the Place field.

> ⚠️ This test requires an internet connection and will modify the **No Coords** item's Extra field.

**Steps:**

1. Open Settings → Zotero Maps 2 → Geocoder → select **Nominatim**
2. Close Settings
3. Open (or close and reopen) the map panel
4. Wait up to 10 seconds for geocoding to complete
5. Check the **No Coords** item's Extra field in Zotero

**Expected result:**

- [ ] A marker appears near **Tokyo** (35.68°N, 139.69°E)
- [ ] The No Coords item's Extra field now contains a `geo:` line
- [ ] Status bar count increases by 1
- [ ] Reopening the map uses the cached coordinate (no new network request)

**Cleanup:**

6. Set Geocoder back to **None** in Settings
7. Optionally remove the `geo:` line from the No Coords item's Extra field

**Fail indicators:** No Tokyo marker; Extra field unchanged; repeated geocoding requests (cache not working).

---

### T16 — GeoJSON Overlay Import

**Purpose:** Verify GeoJSON overlay import and per-layer styling.

**Steps:**

1. Create a minimal GeoJSON file called `test-overlay.geojson` with this content:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": { "type": "Point", "coordinates": [10.0, 53.5] },
      "properties": { "name": "Hamburg", "note": "Test overlay point" }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "LineString",
        "coordinates": [[4.89, 52.37], [13.41, 52.52], [2.35, 48.86]]
      },
      "properties": { "name": "Test route" }
    }
  ]
}
```

2. Click **📂 Importeer** in the panel toolbar
3. Select `test-overlay.geojson` in the file picker
4. Check the Overlay panel below the animation controls

**Expected result:**

- [ ] A circle marker appears near Hamburg (53.5°N, 10.0°E) in orange/red
- [ ] A line appears connecting Amsterdam, Berlin, and Paris
- [ ] The overlay panel shows an entry "laag_1" with colour, opacity, and delete controls
- [ ] Clicking the Hamburg circle shows a popup with `name: Hamburg` and `note: Test overlay point`

**Steps (styling):**

5. Click the colour picker for laag_1 and select a bright green
6. Move the opacity slider to 0.3
7. Click the visibility checkbox to uncheck it

**Expected result:**

- [ ] Colour change applies immediately to both point and line
- [ ] Opacity change applies immediately
- [ ] Unchecking visibility hides the layer; rechecking shows it

**Steps (delete):**

8. Click the **✕** button next to laag_1

**Expected result:**

- [ ] Overlay removed from map and from the overlay list
- [ ] Overlay panel shows "Geen overlay-lagen" again

**Fail indicators:** File picker does not open; no overlay appears on map; styling controls missing; delete leaves overlay on map.

---

### T17 — GeoJSON Export

**Purpose:** Verify GeoJSON export produces a valid, complete file.

**Steps:**

1. Apply no date filter (Reset if needed)
2. Click **💾 GeoJSON** in the toolbar
3. Save the file as `zm2-export.geojson`
4. Open the file in a text editor

**Expected result:**

- [ ] File is valid JSON (no parse errors)
- [ ] Top-level `type` is `"FeatureCollection"`
- [ ] Number of features matches the item count shown in the status bar
- [ ] Each feature has:
  - `geometry.type` = `"Point"`
  - `geometry.coordinates` = `[longitude, latitude]` (note: lon first)
  - `properties.zoteroItemID` (integer)
  - `properties.zoteroKey` (string)
  - `properties.title` (string)
  - `properties.year` (integer or null)
  - `properties.place` (string)
  - `properties.authors` (string)

**Optional validation:**

5. Open the file in [geojson.io](https://geojson.io) — all points should appear in correct locations

**Fail indicators:** File not created; JSON parse error; missing properties; coordinates in wrong order (lat, lon instead of lon, lat).

---

### T18 — GeoJSON Export Respects Date Filter

**Purpose:** Verify that an active date filter is reflected in the export.

**Steps:**

1. Click the **1850** bar in the sparkline to filter to 1850
2. Click **💾 GeoJSON** and save as `zm2-1850.geojson`
3. Open the file

**Expected result:**

- [ ] File contains exactly **1 feature** (Amsterdam Test)
- [ ] `properties.year` = 1850

**Fail indicators:** File contains all items regardless of filter.

---

### T19 — Interactive Webmap Export

**Purpose:** Verify the standalone HTML webmap export is functional.

**Steps:**

1. Reset any date filter
2. Click **🌐 Webkaart** in the toolbar
3. Save the file as `zm2-webmap.html`
4. Open the file in a web browser (Chrome, Firefox, or Safari)

**Expected result:**

- [ ] Page loads without JavaScript errors (check browser console)
- [ ] Map renders with OSM tiles
- [ ] All geocoded items appear as cluster markers
- [ ] Clicking **📍 Markers** shows individual pins with popups
- [ ] Clicking **🔥 Heatmap** shows the density layer
- [ ] Basemap selector dropdown works (OSM / Carto Light / Carto Dark)
- [ ] Timeline sparkline renders at the bottom of the toolbar
- [ ] Clicking a sparkline bar filters the map
- [ ] Brush drag on the sparkline selects a range
- [ ] ↺ Reset button restores all items

**Fail indicators:** Blank page; JavaScript errors; markers missing; sparkline not visible; filters have no effect.

---

### T20 — Item Selection from Marker Popup

**Purpose:** Verify clicking "Open in Zotero" in a popup selects the item in Zotero.

**Steps:**

1. Switch to **📍 Markers** view
2. Click the Amsterdam Test marker to open its popup
3. Click **↗ Open in Zotero** in the popup

**Expected result:**

- [ ] The **Amsterdam Test** item becomes selected in the Zotero item list
- [ ] The item detail panel on the right updates to show Amsterdam Test's metadata

**Fail indicators:** Button has no effect; wrong item selected; Zotero item list does not scroll to the item.

---

### T21 — Close and Reopen Panel

**Purpose:** Verify the panel can be closed and reopened cleanly without errors.

**Steps:**

1. Click the **✕** button in the panel header to close it
2. Reopen via Tools → Zotero Maps 2
3. Switch to a different collection and back

**Expected result:**

- [ ] Panel closes cleanly — map canvas disappears
- [ ] Reopening shows the map with the current collection's items
- [ ] Switching collection updates the map correctly

**Fail indicators:** Close button produces an error; panel cannot be reopened; reopening shows stale data.

---

### T22 — Plugin Disable and Re-enable

**Purpose:** Verify the plugin cleans up correctly on disable and reinitialises on re-enable.

**Steps:**

1. Go to Settings → Plugins → find Zotero Maps 2 → click **Disable**
2. Restart Zotero when prompted
3. Verify the Tools menu no longer contains "Zotero Maps 2"
4. Go back to Settings → Plugins → Enable Zotero Maps 2
5. Restart Zotero

**Expected result:**

- [ ] After disable + restart: no ZM2 menu item; no panel
- [ ] After re-enable + restart: menu item returns; panel opens normally; all features work

**Fail indicators:** Menu item persists after disable; Error Console shows errors on disable; features broken after re-enable.

---

## Test Results Summary

| Test | Description | Result | Notes |
|---|---|---|---|
| T01 | Plugin installation | ⬜ | |
| T02 | Menu item | ⬜ | |
| T03 | Preferences pane | ⬜ | |
| T04 | Panel layout | ⬜ | |
| T05 | Extra field coord formats | ⬜ | |
| T06 | Tag coordinates | ⬜ | |
| T07 | View modes | ⬜ | |
| T08 | Basemap switching | ⬜ | |
| T09 | Collection sync | ⬜ | |
| T10 | Search sync | ⬜ | |
| T11 | Timeline sparkline | ⬜ | |
| T12 | Timeline click filter | ⬜ | |
| T13 | Brush selection | ⬜ | |
| T14 | Animation | ⬜ | |
| T15 | Geocoding (Nominatim) | ⬜ | |
| T16 | GeoJSON overlay import | ⬜ | |
| T17 | GeoJSON export | ⬜ | |
| T18 | Export respects filter | ⬜ | |
| T19 | Webmap export | ⬜ | |
| T20 | Item selection from popup | ⬜ | |
| T21 | Close and reopen panel | ⬜ | |
| T22 | Disable and re-enable | ⬜ | |

Replace ⬜ with ✅ (pass), ❌ (fail), or ⚠️ (partial/known issue).

---

## Troubleshooting Failed Tests

| Test fails | Likely cause | Action |
|---|---|---|
| T01 — plugin not listed | XPI not properly built | Run `repackage.sh` again; check that Leaflet files are >1 KB |
| T01 — XML Parsing Error | `<!DOCTYPE html>` in mapPane.xhtml | This version has been fixed; ensure you installed v1.2.0 |
| T02 — no menu item | `onMainWindowLoad` timing issue | Close and reopen Zotero completely; check Debug Output for `addToWindow` |
| T04 — map canvas blank | Leaflet placeholder files installed | Run `repackage.sh` to replace placeholders with real library files |
| T04 — map canvas blank | `chrome.manifest` missing | Verify `chrome.manifest` is inside the XPI at root level |
| T05 — markers missing | Items not in selected collection | Select "My Library" root to show all items |
| T15 — geocoding fails | No internet / rate limited | Nominatim rate-limits to 1 req/s; wait and retry |
| T17 — export fails silently | `IOUtils` not available | Ensure Zotero 9.0+; check Error Console for the specific error |
| T19 — webmap blank | Leaflet CDN blocked | Open browser console; check for blocked script errors |

---

*Zotero Maps 2 · Test Procedure · Version 1.2 · May 2026*
