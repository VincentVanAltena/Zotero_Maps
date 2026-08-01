# Zotero Maps 2 — User Manual

**Version 1.2 · Zotero 9.0+ · May 2026**

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Opening and Closing the Map](#2-opening-and-closing-the-map)
3. [The Map Panel at a Glance](#3-the-map-panel-at-a-glance)
4. [Adding Locations to Your Items](#4-adding-locations-to-your-items)
5. [Navigating the Map](#5-navigating-the-map)
6. [Choosing a View Mode](#6-choosing-a-view-mode)
7. [Choosing a Basemap](#7-choosing-a-basemap)
8. [Filtering by Collection or Search](#8-filtering-by-collection-or-search)
9. [Filtering by Year — the Timeline](#9-filtering-by-year--the-timeline)
10. [Animating Through Time](#10-animating-through-time)
11. [Automatic Geocoding](#11-automatic-geocoding)
12. [Importing Geographic Overlays](#12-importing-geographic-overlays)
13. [Exporting Your Map](#13-exporting-your-map)
14. [Jumping from Map to Library](#14-jumping-from-map-to-library)
15. [Settings and Preferences](#15-settings-and-preferences)
16. [Frequently Asked Questions](#16-frequently-asked-questions)

---

## 1. Getting Started

### 1.1 What Zotero Maps 2 does

Zotero Maps 2 adds an interactive map panel to Zotero. Every item in your library that has geographic coordinates attached to it appears as a marker on the map. You can:

- See at a glance where your sources come from geographically
- Filter the map by collection, search query, or date range
- Watch your sources appear year by year with the animation feature
- Import additional geographic data layers (historical boundaries, routes, etc.)
- Export the map as a GeoJSON file or as a standalone interactive web page to share with others

### 1.2 Installation

Before using the plugin for the first time, you need to download the map library files and build the installable plugin file. This is a one-time step.

**On macOS or Linux:**

1. Place `zotero-maps2.xpi` and `repackage.sh` in the same folder (e.g. your Downloads folder)
2. Open a terminal and run:

```bash
bash repackage.sh
```

3. The script downloads the Leaflet library and produces `zotero-maps2-ready.xpi` in the same folder

**On Windows:**

Follow the manual steps in the separate Installation Guide document, or use Git Bash to run the script above.

**Installing the XPI in Zotero:**

1. Open Zotero
2. Go to **Zotero → Settings → Plugins** (macOS) or **Edit → Preferences → Plugins** (Windows/Linux)
3. Click the **⚙️ gear icon** → **Install Add-on From File...**
4. Select `zotero-maps2-ready.xpi`
5. Click **Install Now** in the confirmation dialog
6. Restart Zotero when prompted

After restarting, the **Tools** menu will contain a new entry: **Zotero Maps 2**.

---

## 2. Opening and Closing the Map

**To open the map panel:**
Click **Tools → Zotero Maps 2** in the menu bar.

The map panel slides in on the right side of the Zotero window. If your Zotero library has items with coordinates, they will appear on the map automatically within a few seconds.

**To close the map panel:**
- Click the **✕** button in the top-right corner of the map panel header, or
- Click **Tools → Zotero Maps 2** again

> 💡 The map panel is resizable. Drag the left edge of the panel inward or outward to make it wider or narrower.

---

## 3. The Map Panel at a Glance

The panel is organised from top to bottom:

```
┌─────────────────────────────────────────────────┐
│ 🗺️ Zotero Maps 2   [Basemap ▾]            [✕] │  ← Header
├─────────────────────────────────────────────────┤
│ 📍Markers  🔵Clusters  🔥Heatmap  │ 📂 💾 🌐  │  ← Toolbar
├─────────────────────────────────────────────────┤
│ Tijdlijn  1850–2010  ↺ Reset                    │  ← Timeline label
│ ▉▉▁▁▉▁▁▁▁▁▁▁▉▁▉▁▁▁▁▉ (sparkline bars)         │
├─────────────────────────────────────────────────┤
│ ▶ Play  Snelheid: ────●──  2010                 │  ← Animation bar
├─────────────────────────────────────────────────┤
│ Geen overlay-lagen                              │  ← Overlay list
├─────────────────────────────────────────────────┤
│ 42 items                                        │  ← Status bar
├─────────────────────────────────────────────────┤
│                                                 │
│              [ Interactive Map ]                │  ← Map canvas
│                                                 │
└─────────────────────────────────────────────────┘
```

| Section | Purpose |
|---|---|
| **Header** | Title, basemap selector, close button |
| **Toolbar** | View mode buttons and import/export actions |
| **Timeline** | Year histogram — click or drag to filter by date |
| **Animation bar** | Play/pause animation and control speed |
| **Overlay list** | Manage imported GeoJSON layers |
| **Status bar** | Shows current item count and operation status |
| **Map canvas** | The interactive Leaflet map |

---

## 4. Adding Locations to Your Items

Zotero Maps 2 reads coordinates from your items automatically. You do not need to use a separate import tool — just add coordinates to the **Extra** field of any item.

### 4.1 Finding coordinates

The quickest ways to get coordinates for a location:

- **Google Maps:** Right-click any location on the map → the coordinates appear at the top of the context menu (e.g. `52.3728, 4.8936`)
- **OpenStreetMap:** Right-click any location → **Show address** → coordinates shown in the search box
- **Wikipedia:** Most place articles have coordinates in the top-right corner

### 4.2 Adding coordinates to an item

1. Select the item in your Zotero library
2. In the item detail panel on the right, click the **Extra** field
3. Add a line with the coordinates in any of these formats:

```
geo: 52.3728, 4.8936
lat: 52.3728  lon: 4.8936
coordinates: 52.3728, 4.8936
location: 52.3728, 4.8936
```

All formats are equivalent. The `geo:` format is recommended for readability.

> ⚠️ The coordinate format is **latitude, longitude** (in that order). Latitude is the north-south value (positive = north, negative = south). Longitude is the east-west value (positive = east, negative = west).

### 4.3 Using tags for coordinates

If you prefer to use Zotero tags, add a tag in this format (no spaces):

```
geo:52.3728,4.8936
```

Tags with coordinates are recognised automatically when the "Coordinates from tags" setting is enabled (it is on by default).

### 4.4 Multiple coordinates per item

If an item has multiple `geo:` lines in its Extra field, only the **first** one is used.

### 4.5 When the map refreshes

The map refreshes automatically within about half a second whenever you:

- Edit an item's Extra field and click away
- Add or remove a tag
- Select a different collection

---

## 5. Navigating the Map

The map works like any standard web map:

| Action | Result |
|---|---|
| **Scroll wheel** | Zoom in or out |
| **Click and drag** | Pan the map |
| **+ / − buttons** (bottom left) | Zoom in or out |
| **Click a marker** | Open the item popup |
| **Click a cluster circle** | Zoom in and expand the cluster |
| **Double-click** | Zoom in to that location |

The map automatically zooms to fit all visible markers when it first loads or when the item set changes. You can disable this behaviour in Settings if you prefer to control the zoom manually.

---

## 6. Choosing a View Mode

Use the three buttons at the left of the toolbar to switch between view modes:

### 📍 Markers — individual pins

Each item is shown as a separate map pin. This mode works best when you have fewer than about 50 items or when items are spread far apart.

Click any pin to open a popup with:
- The item's **title**
- The **year** of publication (if available)
- The **place** from the item's Place field (if available)
- An **↗ Open in Zotero** button

### 🔵 Clusters — grouped by proximity

Items that are geographically close are combined into numbered circles. The number tells you how many items are in the group. Click a cluster to zoom in; the cluster expands into smaller clusters or individual markers as you get closer.

This is the **recommended mode for large libraries**. It keeps the map readable even with hundreds of items.

### 🔥 Heatmap — density gradient

Instead of individual markers, the map shows a colour gradient: blue where items are sparse, yellow where they are moderate, and red where they are dense. This is useful for answering questions like "which countries or cities appear most often in my bibliography?"

---

## 7. Choosing a Basemap

The **basemap** is the background map on which your markers are displayed. Use the dropdown in the blue header bar to switch:

| Basemap | Best used for |
|---|---|
| **OSM Standaard** | Everyday use — detailed street maps in most of the world |
| **OSM Humanitarian** | Field research, development studies — softer colours |
| **Carto Light** | Data-heavy maps — minimal, light grey style that lets markers stand out |
| **Carto Dark** | Presentations — dark background makes bright markers very visible |
| **Stamen Toner** | Clean, high-contrast black-and-white look |
| **Stamen Watercolor** | Historical or artistic context — painterly, map-like style |
| **NL Kadaster BRT** | Research focused on the Netherlands — detailed Dutch topographic map |
| **ESRI World Imagery** | Physical geography research — satellite and aerial photography |

Switching basemap has no effect on your markers or filters.

---

## 8. Filtering by Collection or Search

The map always shows the same items that Zotero is currently displaying in the item list. This means filtering in Zotero automatically filters the map.

### By collection

Click any collection in the left panel. The map updates within about half a second to show only items from that collection.

Click **My Library** (the root) to show all items from your entire library that have coordinates.

### By search

Type in the Zotero search bar at the top. As Zotero filters the item list, the map updates to match. This works with:

- Title/author/year quick search
- Full-text search
- Tag filters (click a tag in the tag pane)
- Advanced search queries (Edit → Advanced Search)

### By saved search

Saved searches work the same way — select one in the left panel and the map shows only matching items.

---

## 9. Filtering by Year — the Timeline

The **timeline sparkline** is a compact bar chart that appears below the toolbar. Each bar represents one year; taller bars mean more items from that year.

### Clicking a single year

Click any bar to filter the map to that year only. The bar turns bright blue. The label above the sparkline shows the active year.

Click **↺ Reset** to remove the filter and show all years again.

### Selecting a date range by dragging

Click and drag horizontally across the sparkline to select a range of years:

1. Click at the start year and hold the mouse button down
2. Drag to the end year — a blue highlight shows the selection
3. Release the mouse to apply the filter

The label shows the selected range (e.g. "1920–1975").

### What the filter affects

The year filter applies to **everything**:

- The markers visible on the map
- The item count in the status bar
- The GeoJSON export
- The webmap export

Items without a recognisable year are included in the map but excluded from the sparkline and treated as outside any active date filter.

---

## 10. Animating Through Time

The animation steps through each year in your current collection, one year at a time, showing only the items from that year. This is a powerful way to present how your sources are distributed across time.

### Controls

| Button/Slider | Function |
|---|---|
| **▶ Play** | Start the animation |
| **⏸ Pause** | Pause at the current year |
| **Speed slider** | Drag left for faster, right for slower (100 ms to 2 seconds per step) |
| **Year label** | Shows the currently displayed year in blue |

### How it works

1. Click **▶ Play**
2. The map shows items from the first year, the active bar in the sparkline turns orange, and the year label updates
3. After the configured speed delay, the map advances to the next year
4. This continues until all years have been shown, then loops back to the start
5. Click **⏸ Pause** to stop at any year

### Tips for presentations

- Set the speed to **800–1200 ms** for a comfortable viewing pace
- Use **🔵 Clusters** or **🔥 Heatmap** mode — these show the accumulation of items more clearly than individual pins
- Switch to **Carto Dark** basemap for a more dramatic visual contrast

After pausing, the map stays filtered to the last animated year. Click **↺ Reset** to return to all years.

---

## 11. Automatic Geocoding

If your items have a **Place** field filled in but no coordinates in the Extra field, you can ask Zotero Maps 2 to look up the coordinates automatically.

### Enabling geocoding

1. Go to **Zotero → Settings → Zotero Maps 2**
2. Set **Geocoder** to **Nominatim (OSM)**

Nominatim is a free geocoding service provided by OpenStreetMap. No account or API key is needed.

### How it works

When the map loads an item that has a Place field but no coordinates, it sends the Place field text to Nominatim and receives coordinates back. The coordinates are:

- **Displayed on the map immediately** for this session
- **Saved to the item's Extra field** as a `geo:` line, so they are available offline in future and synchronised via Zotero's cloud sync

### Caching

Once a place name has been geocoded, the result is saved locally. The same place name will never need to be geocoded again, even across restarts.

### Clearing the cache

Go to **Settings → Zotero Maps 2 → Cache wissen** to clear all cached geocoding results.

### Privacy

Geocoding sends the Place field text over the internet to `nominatim.openstreetmap.org`. If your library contains sensitive place names, use the **None** option and add coordinates manually.

### When geocoding does not find a result

Nominatim works best with well-known city and country names. Very specific locations (street addresses, archaeological sites, historical place names) may not be found. In that case, add coordinates manually using the formats described in Section 4.

---

## 12. Importing Geographic Overlays

You can add additional geographic layers on top of the basemap — for example, historical borders, trade routes, archaeological site distributions, or any other geographic data you have in GeoJSON format.

### What is GeoJSON?

GeoJSON is a standard file format for geographic data. Many open data portals, GIS tools, and research datasets provide data in GeoJSON format. Files usually have the extension `.geojson` or `.json`.

### Importing a layer

1. Click **📂 Importeer** in the toolbar
2. Select a `.geojson` or `.json` file in the file picker
3. The layer appears on the map immediately

You can import multiple layers — each gets its own entry in the overlay list.

### Styling a layer

Each layer in the **Overlay list** has four controls:

| Control | What it does |
|---|---|
| Checkbox | Show or hide the layer without removing it |
| Colour picker (small coloured square) | Change the line and fill colour |
| Opacity slider | Make the layer more or less transparent |
| **✕** button | Permanently remove the layer |

Changes take effect immediately — you do not need to click Save.

### Supported geometry types

GeoJSON layers can contain points, lines, and polygons (or any mix). All are displayed:
- **Points** → orange/red circle markers
- **Lines** → coloured polylines
- **Polygons** → filled shapes with a coloured border

If features have a `properties` object, clicking a feature on the map opens a popup listing all the properties.

---

## 13. Exporting Your Map

### GeoJSON export — for GIS software

Click **💾 GeoJSON** to export all currently visible items (respecting the active date filter) as a GeoJSON file.

The exported file can be opened directly in:
- **QGIS** — open as a vector layer
- **ArcGIS** — add as a data layer
- **Kepler.gl** — drag and drop into the browser
- **geojson.io** — paste the file content for a quick preview
- Any other GIS or mapping tool that supports GeoJSON

Each feature in the exported file includes the **Zotero item ID** and **Zotero key**, so you can always trace a geographic feature back to its source item in Zotero.

### Webmap export — for sharing

Click **🌐 Webkaart** to generate a standalone HTML file. This file:

- Opens in any modern browser — no installation required
- Contains its own interactive map with full controls
- Includes all your items as markers with popups
- Has its own timeline sparkline with click and drag filtering
- Can be shared by email, uploaded to a website, or saved to a USB drive

The webmap requires an internet connection to load the background map tiles. The item data itself is embedded in the file and works offline.

> 💡 To share your research geographically with a colleague who does not use Zotero, the webmap export is the easiest option — send them the single `.html` file.

---

## 14. Jumping from Map to Library

When viewing markers, click any marker pin to open a popup. At the bottom of the popup is an **↗ Open in Zotero** button.

Clicking this button:
1. Selects the item in the Zotero item list (scrolls to it if needed)
2. Updates the item detail panel on the right to show that item's metadata

This is useful when you spot an interesting item on the map and want to read its details, open an attachment, or edit its metadata.

---

## 15. Settings and Preferences

Open the preferences pane at:
- **macOS:** Zotero → Settings → Zotero Maps 2
- **Windows / Linux:** Edit → Preferences → Zotero Maps 2

### All settings

| Setting | Options | Default | When to change |
|---|---|---|---|
| **Map engine** | Leaflet / MapLibre | Leaflet | Leave as Leaflet — MapLibre is experimental |
| **Default view mode** | Clusters / Markers / Heatmap | Clusters | Change if you always use a specific mode |
| **Default basemap** | 8 options | OSM Standaard | Change to your preferred background map |
| **Geocoder** | None / Nominatim / Photon | None | Enable if your items have Place fields but no coordinates |
| **Coordinates from tags** | On / Off | On | Turn off if you do not use tags for coordinates |
| **Auto-fit on load** | On / Off | On | Turn off to keep the map at a fixed zoom/position |
| **Animation speed** | 100–5000 ms | 600 ms | Lower = faster animation |
| **Cache wissen** | Button | — | Click to force re-geocoding of all places |

All changes save immediately. Most take effect the next time the map panel is opened or the next time a collection is selected.

---

## 16. Frequently Asked Questions

**Q: My items don't appear on the map even though I added coordinates to the Extra field.**

Check the format. The most common mistake is putting the coordinates on a line without a recognised prefix. Make sure your Extra field line starts with `geo:`, `lat:`, `coordinates:`, or `location:`. Check that latitude comes first (e.g. `52.37`, not `4.89` for Amsterdam).

---

**Q: The map appears blank — just a grey area.**

The Leaflet library files were not included in the XPI. Run `repackage.sh` again and reinstall the resulting `zotero-maps2-ready.xpi`. If this happens after repackaging, open the Error Console (Tools → Developer → Error Console) and look for a message about a missing script or stylesheet.

---

**Q: The Tools menu does not have a "Zotero Maps 2" entry after installation.**

This can happen if the plugin was installed while a secondary Zotero window was open. Close all Zotero windows, reopen Zotero, and check again. If the problem persists, go to Settings → Plugins and verify the plugin is listed as Enabled.

---

**Q: Geocoding found the wrong city.**

Nominatim matches the first result for the Place field text. If your Place field contains an ambiguous name (e.g. "Springfield"), it may return the wrong location. Add coordinates manually using the `geo:` format, or make the Place field more specific (e.g. "Springfield, Illinois").

---

**Q: The map is very slow with a large library.**

Switch to **🔵 Clusters** mode — this is significantly more efficient than rendering individual markers for large datasets. You can also filter to a specific collection or apply a date filter to reduce the number of items being processed.

---

**Q: Can I use Zotero Maps 2 offline?**

The map markers work fully offline — coordinates are read from your local Zotero database and the Leaflet library is bundled with the plugin. What requires internet:
- **Background map tiles** — the map will show a grey grid without connectivity
- **Geocoding** — Nominatim and Photon require internet access
- **Webmap CDN** — the exported webmap loads Leaflet from a CDN when opened in a browser

---

**Q: My exported GeoJSON file shows coordinates in the wrong order in QGIS.**

GeoJSON uses `[longitude, latitude]` order (this is the GeoJSON standard). QGIS handles this correctly automatically. If another tool shows them reversed, check whether that tool expects `[latitude, longitude]` — in that case the tool does not follow the GeoJSON standard and you may need to reorder columns after importing.

---

**Q: Can I have coordinates for multiple locations in one item?**

Not directly — only the first recognised coordinate in the Extra field is used. As a workaround, create separate child items (attachments or notes) with different coordinates, or split the item into separate entries.

---

**Q: The preferences pane tab is there but the pane is empty.**

This was a known issue in version 1.0.0. Update to version 1.2.0. If you are already on 1.2.0 and the pane is still empty, open the Error Console and look for JavaScript errors referencing `prefs.xhtml`.

---

**Q: Can I export just the items visible after a date filter?**

Yes — both the GeoJSON export and the webmap export always use the currently filtered item set. Apply your date filter first using the timeline, then click 💾 or 🌐.

---

*Zotero Maps 2 · User Manual · Version 1.2 · May 2026 · MIT Licence*
*Map data © OpenStreetMap contributors, ODbL · Leaflet © Vladimir Agafonkin, BSD 2-Clause*
