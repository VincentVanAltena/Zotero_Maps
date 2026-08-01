# Zotero Maps 2 — Functional Description

**Version 1.2 · Zotero 9.0+ · May 2026**

---

## Table of Contents

1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Coordinate System](#3-coordinate-system)
4. [Map Engine](#4-map-engine)
5. [View Modes](#5-view-modes)
6. [Basemaps](#6-basemaps)
7. [Collection and Search Synchronisation](#7-collection-and-search-synchronisation)
8. [Timeline and Date Filtering](#8-timeline-and-date-filtering)
9. [Animation](#9-animation)
10. [Geocoding](#10-geocoding)
11. [GeoJSON Overlay Layers](#11-geojson-overlay-layers)
12. [GeoJSON Export](#12-geojson-export)
13. [Interactive Webmap Export](#13-interactive-webmap-export)
14. [Item Selection](#14-item-selection)
15. [Preferences](#15-preferences)
16. [File Structure](#16-file-structure)

---

## 1. Overview

Zotero Maps 2 is a bootstrap plugin for Zotero 9 that adds a geospatial dimension to your reference library. It reads geographic coordinates stored in item fields, plots them on an interactive map inside a dockable panel, and provides tools for filtering, animating, exporting, and enriching the geographic metadata.

The plugin is self-contained: the Leaflet map library is bundled locally so the map works without an internet connection. Only tile images, geocoding requests, and webmap CDN resources require network access.

### Key characteristics

| Property | Value |
|---|---|
| Plugin type | Bootstrap (Zotero 7/9 model) |
| Map engine | Leaflet 1.9.4 (bundled locally) |
| Coordinate storage | Item Extra field or Tags |
| Geocoding | Optional — Nominatim or Photon |
| Export formats | GeoJSON, standalone HTML webmap |
| Zotero versions | 9.0+ (tested on 9.0.3, macOS ARM64) |
| Offline capability | Full — except tile loading and geocoding |

---

## 2. Architecture

The plugin consists of four runtime layers:

```
Zotero main window (XUL/HTML)
│
├── bootstrap.js          Lifecycle: install, startup, shutdown
│   └── Enumerates open windows at startup; registers prefs pane
│
├── main.js               UI injection per window
│   ├── Injects floating HTML panel (position: fixed)
│   ├── Adds Tools → Zotero Maps 2 menu item
│   ├── Registers Zotero Notifier observer
│   └── Bridges calls to the map iframe
│
└── <iframe>              chrome://zotero-maps2/content/mapPane.xhtml
    └── mapPane.js        All map logic
        ├── Leaflet map initialisation
        ├── Coordinate extraction and geocoding
        ├── Marker / cluster / heatmap rendering
        ├── Timeline sparkline and brush selection
        ├── Year animation
        ├── GeoJSON overlay management
        └── GeoJSON and webmap export
```

The panel is injected as an absolutely-positioned HTML `div` appended to `document.documentElement`, avoiding all XUL layout conflicts. The map itself runs inside a `chrome://` iframe so Leaflet has a clean HTML document to work in.

Communication from the main window to the iframe uses a retry loop (`_callWithRetry`) that polls `iframe.contentWindow[methodName]` every 250 ms until the function is available, up to 20 attempts.

---

## 3. Coordinate System

### 3.1 Storage format

Coordinates are stored in the **Extra** field of any Zotero item. The following formats are all recognised, case-insensitively:

```
geo: 52.3728, 4.8936
lat: 52.3728  lon: 4.8936
latitude: 52.3728  longitude: 4.8936
coordinates: 52.3728, 4.8936
location: 52.3728, 4.8936
```

Coordinates may also be stored as **tags** in the format `geo:52.3728,4.8936` (no spaces).

### 3.2 Parsing priority

For each item, the plugin checks sources in this order:

1. Extra field — first matching format wins
2. Tags — iterated in tag order
3. Geocoding (if enabled) — Place field sent to geocoder

### 3.3 Validation

Coordinates are validated: latitude must be in `[−90, 90]` and longitude in `[−180, 180]`. Items with invalid or missing coordinates are silently skipped.

### 3.4 Geocoding write-back

When geocoding produces a result, it is written back to the item's Extra field as a `geo:` line. This means the coordinate is preserved across Zotero cloud sync and the geocoder is not called again for that item.

---

## 4. Map Engine

Zotero Maps 2 uses **Leaflet 1.9.4** with two companion plugins:

| Library | Version | Purpose |
|---|---|---|
| Leaflet | 1.9.4 | Core map rendering, tile layers, markers, popups |
| Leaflet.markercluster | 1.5.3 | Automatic marker clustering |
| Leaflet.heat | 0.2.0 | Heatmap density layer |

All three are bundled locally in `chrome/content/leaflet/` and loaded via `chrome://` URIs. No CDN is contacted for map rendering.

---

## 5. View Modes

Three mutually exclusive view modes are available, selectable at any time from the toolbar:

### 📍 Markers

Each item with coordinates is displayed as an individual Leaflet marker pin. Clicking a pin opens a popup showing:

- Item title (bold)
- Publication year (if available)
- Place field (if available)
- "Open in Zotero" button — selects the item in the Zotero item list

### 🔵 Clusters

Items within geographic proximity are grouped into numbered cluster circles using `L.markerClusterGroup`. The number on each circle shows how many items it contains. Clicking a cluster zooms in and expands it. This is the recommended mode for libraries with more than ~50 geocoded items.

Cluster radius: 60 px. Chunked loading is enabled so large datasets do not block the UI.

### 🔥 Heatmap

All item coordinates are rendered as a density heatmap using `L.heatLayer`. Colour ranges from blue (sparse) through yellow to red (dense). Useful for identifying which geographic regions are most represented in the current collection or search result.

Heatmap parameters: radius 25, blur 15, maxZoom 17.

---

## 6. Basemaps

Eight basemaps are available from the dropdown in the panel header:

| Name | Provider | Best for |
|---|---|---|
| OSM Standaard | OpenStreetMap | General use, detailed street maps |
| OSM Humanitarian | OpenStreetMap HOT | Field maps, humanitarian data |
| Carto Light | CARTO | Clean background, data-heavy views |
| Carto Dark | CARTO | Dark theme, colourful markers |
| Stamen Toner | Stamen Design | High-contrast black and white |
| Stamen Watercolor | Stamen Design | Artistic/historical aesthetic |
| NL Kadaster BRT | Dutch Land Registry (PDOK) | Netherlands topographic detail |
| ESRI World Imagery | ESRI | Satellite/aerial photography |

All basemaps are raster tile layers loaded on demand. Switching basemap removes the previous tile layer and adds the new one without reloading markers.

---

## 7. Collection and Search Synchronisation

The map always reflects what Zotero is currently showing in the item list. Synchronisation happens through two mechanisms:

### 7.1 Zotero Notifier

A `Zotero.Notifier` observer is registered for the `collection`, `item`, `search`, and `tag` event types. When any of these fire, a 400 ms debounced refresh is triggered. This covers:

- Selecting a different collection in the left panel
- Adding or editing items
- Applying or removing tag filters
- Creating or modifying saved searches

### 7.2 Manual refresh

Clicking `Tools → Zotero Maps 2` when the panel is already open closes it. Reopening it triggers a fresh item fetch.

### 7.3 Item source priority

When fetching items for display, the plugin uses the first available source:

1. **Selected collection** — `collection.getChildItems()` (Zotero 7+ API)
2. **Current items view** — `ZoteroPane.itemsView._rows` (respects active search and filters)
3. **Entire user library** — `Zotero.Items.getAll(libraryID)` as a fallback

---

## 8. Timeline and Date Filtering

### 8.1 Sparkline histogram

A compact SVG bar chart is drawn above the animation controls. Each bar represents one year; bar height is proportional to the number of items in that year. The chart rebuilds automatically whenever the item set changes.

Year values are extracted from:

1. The item's **Date** field (first 4-digit year found)
2. The item's **Extra** field (first 4-digit year in range 1000–2100)

Items without a parseable year are included in the map but excluded from the sparkline.

### 8.2 Click filtering

Clicking a bar filters the map to show only items from that year. The selected bar turns blue; all others turn light blue. The current filter is shown as a label above the sparkline.

### 8.3 Brush selection

Click and drag horizontally across the sparkline to select a date range. Releasing the mouse applies the filter. The selected range is highlighted with a translucent blue overlay.

### 8.4 Reset

Clicking **↺ Reset** removes the date filter and shows all items in the current collection or search.

### 8.5 Interaction with exports

The active date filter is respected by both GeoJSON export and webmap export — only items within the filter range are included.

---

## 9. Animation

The animation steps through each year represented in the current dataset, one year at a time, updating the map to show only items from that year.

### Controls

| Control | Function |
|---|---|
| ▶ Play / ⏸ Pause | Start or pause the animation |
| Speed slider | Controls pause duration between steps: 100 ms (fast) to 2000 ms (slow) |
| Year label | Shows the currently displayed year in blue next to the play button |

### Behaviour

- Animation iterates only years that have at least one item with coordinates
- The active bar in the sparkline turns orange during animation and moves with each step
- Pausing leaves `timelineStart` and `timelineEnd` at the last displayed year, so the map stays filtered at that year
- Clicking Reset after pausing restores all items

---

## 10. Geocoding

Geocoding converts place names from the item's **Place** field into coordinates, without requiring the user to add `geo:` lines manually.

### Providers

| Provider | URL | Notes |
|---|---|---|
| None (default) | — | No geocoding; coordinates must be added manually |
| Nominatim | `nominatim.openstreetmap.org` | Free, OSM-based; rate-limited; requires User-Agent header |
| Photon | `photon.komoot.io` | Free, OSM-based; faster for European places |

### Caching

Geocoding results are cached in Zotero preferences under the key `extensions.zotero-maps2.geocache.<normalised_place_name>`. Cached results are used immediately on subsequent renders without network requests. The cache can be cleared from the preferences pane.

### Write-back

When a geocoding result is obtained, a `geo: lat, lon` line is appended to the item's Extra field. This ensures the coordinate persists after Zotero cloud sync and the geocoder is not called again.

### Privacy note

Enabling geocoding sends place name strings to the selected geocoding server. Do not enable geocoding if your library contains sensitive or confidential place names.

---

## 11. GeoJSON Overlay Layers

External geographic data can be imported as additional layers on top of the basemap.

### Supported geometry types

- **Point** — rendered as circle markers
- **LineString** / **MultiLineString** — rendered as polylines
- **Polygon** / **MultiPolygon** — rendered as filled polygons
- **FeatureCollection** — all features processed regardless of type

### Import

Clicking **📂 Importeer** opens a native file picker. Selecting a `.geojson` or `.json` file adds it as a new overlay layer. Multiple overlays can be active simultaneously.

### Per-layer styling

Each overlay in the overlay list has:

| Control | Effect |
|---|---|
| Visibility checkbox | Show or hide the layer without removing it |
| Colour picker | Sets line colour and fill colour |
| Opacity slider | Controls transparency (0.05–1.0) |
| Delete button (✕) | Permanently removes the layer |

Style changes apply immediately via `layer.setStyle()`.

### Feature popups

If GeoJSON features have a `properties` object, clicking the feature shows a popup listing all property key–value pairs.

---

## 12. GeoJSON Export

Clicking **💾 GeoJSON** opens a native save dialog and writes a GeoJSON `FeatureCollection` file.

### Output schema

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [4.8936, 52.3728]
      },
      "properties": {
        "zoteroItemID": 42,
        "zoteroKey": "ABCD1234",
        "title": "Article title",
        "year": 1985,
        "place": "Amsterdam",
        "authors": "De Vries"
      }
    }
  ]
}
```

Note that GeoJSON uses `[longitude, latitude]` coordinate order (OGC standard).

### Filtering

Only items that have extractable coordinates **and** pass the active date filter are included. Items from the current collection or search scope are used.

### Compatibility

The exported file can be opened directly in QGIS, ArcGIS, MapLibre Studio, Kepler.gl, or any other GIS application. The `zoteroItemID` and `zoteroKey` fields allow round-tripping: a processed GeoJSON can be matched back to Zotero items by ID or key.

---

## 13. Interactive Webmap Export

Clicking **🌐 Webkaart** generates a standalone HTML file that can be opened in any modern browser without installing anything.

### Contents

The exported file is fully self-contained:

- Leaflet 1.9.4, Leaflet.markercluster, and Leaflet.heat loaded from CDN (requires internet when opening in a browser)
- All item coordinates embedded as inline JSON
- Complete UI: toolbar, basemap selector, timeline sparkline, map canvas

### Features of the exported webmap

| Feature | Available |
|---|---|
| Markers view | ✅ |
| Clusters view | ✅ |
| Heatmap view | ✅ |
| Basemap selector (OSM, Carto Light, Carto Dark) | ✅ |
| Timeline sparkline with click and brush filter | ✅ |
| Reset filter | ✅ |
| Zotero item IDs in popup | ✅ |
| Overlay layers | ❌ (not exported) |
| Animation | ❌ (not exported) |

### Sharing

Share the `.html` file by email, USB, or web server. Recipients need only a browser — no Zotero, no plugin.

---

## 14. Item Selection

Clicking the **↗ Open in Zotero** button in a marker popup calls `ZoteroPane.selectItem(itemID)`, which:

1. Switches the Zotero item list to the item's library if needed
2. Scrolls the item list to the item
3. Selects the item, triggering the item detail panel to update

This provides bidirectional navigation: from map to library and back.

---

## 15. Preferences

The preferences pane is accessible at **Zotero → Settings → Zotero Maps 2** (macOS) or **Edit → Preferences → Zotero Maps 2** (Windows/Linux).

| Setting | Options | Default | Notes |
|---|---|---|---|
| Map engine | Leaflet / MapLibre | Leaflet | MapLibre is a future option; Leaflet recommended |
| Default view mode | Clusters / Markers / Heatmap | Clusters | Applied on next panel open |
| Default basemap | 8 options | OSM Standaard | Applied on next panel open |
| Geocoder | None / Nominatim / Photon | None | None = privacy-friendly |
| Coordinates from tags | On / Off | On | Read `geo:lat,lon` tags |
| Auto-fit on load | On / Off | On | Zoom map to fit all markers |
| Animation speed | 100–5000 ms | 600 ms | Per-year pause duration |
| Clear geocoding cache | Button | — | Removes all cached geocoding results |

All preferences are stored under the `extensions.zotero-maps2.*` namespace in Zotero's preference system and persist across restarts.

---

## 16. File Structure

```
zotero-maps2.xpi
├── manifest.json                   Plugin metadata (id, version, Zotero compatibility)
├── bootstrap.js                    Lifecycle entry point
├── chrome.manifest                 Registers chrome://zotero-maps2/content/
├── chrome/
│   └── content/
│       ├── main.js                 UI injection, menu item, Notifier observer
│       ├── mapPane.xhtml           XHTML iframe document (no DOCTYPE)
│       ├── mapPane.js              All map logic (629 lines)
│       ├── prefs.xhtml             Self-contained preferences pane
│       ├── prefs.js                Stub (logic is inline in prefs.xhtml)
│       ├── icons/
│       │   ├── icon.png
│       │   ├── icon@2x.png
│       │   └── icon.svg
│       └── leaflet/                Bundled map libraries
│           ├── leaflet.js
│           ├── leaflet.css
│           ├── leaflet.markercluster.js
│           ├── MarkerCluster.css
│           ├── MarkerCluster.Default.css
│           └── leaflet-heat.js
└── locale/
    └── en-US/
        └── zotero-maps2.properties
```

---

*Zotero Maps 2 · Functional Description · Version 1.2 · May 2026*
