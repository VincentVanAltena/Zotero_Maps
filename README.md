# 🗺️ Zotero Maps 2

**Interactieve kaartvisualisatie voor Zotero 9** — Leaflet + OpenStreetMap, clustering, heatmaps, tijdlijn, animatie, GeoJSON-export en meer.

---

## ✨ Functies

| Functie | Beschrijving |
|---|---|
| **Kaartengine** | Leaflet (gebundeld, offline) of MapLibre GL (vector tiles) |
| **Markers** | Automatisch uit coördinaten in Extra-veld of Tags |
| **Clustering** | Leaflet.markercluster — automatisch schalen |
| **Heatmap** | Leaflet.heat — dichtheidskaart |
| **Basemaps** | OSM, Carto Light/Dark, Stamen, NL Kadaster, ESRI Imagery |
| **Collectie-sync** | Kaart synchroniseert automatisch met geselecteerde collectie |
| **Zoekresultaten** | Kaart toont altijd de gefilterde/gezochte items |
| **Tijdlijn** | Sparkline-histogram met klikbare balken |
| **Brush-selectie** | Sleep over de tijdlijn om een periode te filteren |
| **Animatie** | Play-button voor jaar-voor-jaar animatie |
| **Geocoding** | Automatisch via Nominatim (OSM) of Photon |
| **Overlay-import** | GeoJSON-bestanden importeren als extra kaartlagen |
| **Overlay-styling** | Kleur, lijndikte, transparantie, puntgrootte per laag |
| **GeoJSON-export** | Exporteer huidige weergave met Zotero-ID behoud |
| **Webkaart-export** | Standalone interactieve HTML-kaart |
| **Marker → Zotero** | Klik op marker → item selecteren in Zotero |

---

## 🚀 Installatie

### Stap 1: Afhankelijkheden downloaden

```bash
cd zotero-maps2/
bash download-deps.sh
```

Dit downloadt Leaflet 1.9.4, Leaflet.markercluster en Leaflet.heat naar `chrome/content/leaflet/`.

### Stap 2: XPI bouwen

```bash
zip -r zotero-maps2.xpi . \
  -x "download-deps.sh" \
  -x "*.md" \
  -x ".DS_Store" \
  -x "*.git*"
```

### Stap 3: Installeren in Zotero

1. Open Zotero → **Extra → Plug-ins**
2. Klik op het ⚙️-icoon → **"Add-on installeren vanuit bestand..."**
3. Selecteer `zotero-maps2.xpi`
4. Herstart Zotero indien gevraagd

### Stap 4: De kaart openen

**Extra → Zotero Maps 2** — de kaart verschijnt als dockable pane rechts in Zotero.

---

## 📍 Coördinaten toevoegen aan items

Zotero Maps 2 leest coördinaten uit het **Extra**-veld. Voeg één van deze formaten toe:

```
geo: 52.3728, 4.8936
lat: 52.3728 lon: 4.8936
coordinates: 52.3728, 4.8936
location: 52.3728, 4.8936
```

Of als **tag**: `geo:52.3728,4.8936`

### Automatische geocoding

Schakel geocoding in via **Instellingen → Geocoder → Nominatim**. Zotero Maps 2 zoekt dan automatisch coördinaten op voor items met een ingevuld **Locatie**-veld en slaat het resultaat op in het Extra-veld.

---

## ⚙️ Instellingen

Ga naar **Zotero → Instellingen → Zotero Maps 2**:

| Instelling | Opties |
|---|---|
| Kaartengine | Leaflet (aanbevolen) / MapLibre GL |
| Standaard weergave | Clusters / Markers / Heatmap |
| Standaard basemap | OSM / Carto / Stamen / Kadaster / ESRI |
| Geocoder | Geen / Nominatim / Photon |
| Animatiesnelheid | 100–5000 ms per jaar |
| Coördinaten uit tags | aan/uit |
| Automatisch inzoomen | aan/uit |

---

## 🗂️ Bestandsstructuur

```
zotero-maps2/
├── manifest.json              ← Plugin metadata (Zotero 9)
├── bootstrap.js               ← Lifecycle hooks (startup/shutdown)
├── download-deps.sh           ← Script om Leaflet te downloaden
├── chrome/
│   └── content/
│       ├── main.js            ← Hoofdklasse, UI-injectie per venster
│       ├── mapPane.xhtml      ← Kaartpaneel (iframe-content)
│       ├── mapPane.js         ← Alle kaartlogica
│       ├── prefs.xhtml        ← Instellingenpaneel
│       ├── prefs.js           ← Instellingen lezen/schrijven
│       ├── icons/
│       │   ├── icon.svg
│       │   └── icon.png
│       └── leaflet/           ← Leaflet bibliotheek (na download-deps.sh)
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

## 🧩 GeoJSON-formaat voor coördinaten

Bij export behoudt elk feature de Zotero-ID:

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
        "title": "Artikel over Amsterdam",
        "year": 1985,
        "place": "Amsterdam",
        "authors": "De Vries"
      }
    }
  ]
}
```

De geëxporteerde GeoJSON is direct te openen in QGIS, MapLibre Studio of elk ander GIS-pakket.

---

## 🌐 Webkaart-export

De geëxporteerde `zotero-maps-webkaart.html` is een volledig zelfstandige interactieve kaart die:

- Offline werkt (Leaflet via CDN, of pas aan voor offline gebruik)
- Alle markers toont met popup-informatie
- Clustering en heatmap-weergave biedt
- Een klikbare tijdlijn met brush-selectie heeft
- Gedeeld kan worden via e-mail of gepubliceerd op een website

---

## 🔧 Ontwikkeling

```bash
# Snel pakketje bouwen voor test
cd zotero-maps2/
zip -r ../zotero-maps2-dev.xpi . -x "*.sh" -x "*.md" -x ".DS_Store"

# Debuggen in Zotero
# Extra → Ontwikkelaar → JavaScript-console uitvoeren
Zotero.debug("ZoteroMaps2: " + ...)
```

---

## 📜 Licentie

MIT — vrij te gebruiken, aanpassen en verspreiden.

Leaflet is © Vladimir Agafonkin, BSD 2-Clause.  
OpenStreetMap-data © OpenStreetMap-bijdragers, ODbL.
