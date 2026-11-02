// ── Zotero Maps 2 – bootstrap.js  v2.1 ────────────────────────────────────────
// CHANGES vs v2.0:
//   - _initCustomSelects / _initOneSelect ported verbatim from Cover Shelf
//   - Removed: toZoteroBtn, refreshBtn, showAllChk, timeline, animation
//   - View order: Markers → Clusters → Heatmap
//   - cs-select used for basemapSel and geocoderSel

var chromeHandle;
var _mapsWin = null;
const PREF_NS = "extensions.zotero-maps2.";

// ── Lifecycle ──────────────────────────────────────────────────────────────────

function startup({ id, version, rootURI }, reason) {
  var aomStartup = Components.classes["@mozilla.org/addons/addon-manager-startup;1"]
    .getService(Components.interfaces.amIAddonManagerStartup);
  var manifestURI = Services.io.newURI(rootURI + "manifest.json");
  chromeHandle = aomStartup.registerChrome(manifestURI, [
    ["content", "zotero-maps2", "chrome/content/"]
  ]);
  Zotero.PreferencePanes.register({
    pluginID: "zotero-maps2@vincent.nl",
    src:      rootURI + "chrome/content/prefs-pane.xhtml",
    label:    "Zotero Maps 2",
    image:    rootURI + "chrome/content/icons/icon.svg",
    scripts:  [rootURI + "chrome/content/prefs-script.js"],
  });
  _setDefaultPrefs();
  // Expose public API
  globalThis.ZoteroMaps2 = { migrateGeoSyntax: _migrateGeoSyntax };
  for (let win of Services.wm.getEnumerator("navigator:browser")) _addMenuAndToolbar(win);
}

function shutdown({ id, version, rootURI }, reason) {
  if (chromeHandle) { chromeHandle.destruct(); chromeHandle = null; }
  _mapsWin = null;
  for (let win of Services.wm.getEnumerator("navigator:browser")) _removeMenuAndToolbar(win);
}

function install(data, reason) {}
function uninstall(data, reason) {}
function onMainWindowLoad({ window: win })   { _addMenuAndToolbar(win); }
function onMainWindowUnload({ window: win }) { _removeMenuAndToolbar(win); }

function _setDefaultPrefs() {
  const D = { "geocoder": "none", "defaultView": "markers" };
  for (const [k, v] of Object.entries(D)) {
    const key = PREF_NS + k;
    try { if (Zotero.Prefs.get(key, true) === undefined) Zotero.Prefs.set(key, v, true); }
    catch (_) { try { Zotero.Prefs.set(key, v, true); } catch (_2) {} }
  }
}

// ── Menu + toolbar (exact Cover Shelf pattern) ────────────────────────────────

const ICON_URI = "chrome://zotero-maps2/content/icons/icon.svg";

function _addMenuAndToolbar(win) {
  const doc = win.document;
  if (!doc.getElementById("menu-view-zotero-maps2")) {
    const popup = doc.getElementById("menu_viewPopup");
    if (popup) {
      const sep = doc.createXULElement("menuseparator");
      sep.id = "menu-zotero-maps2-sep";
      popup.appendChild(sep);
      const item = doc.createXULElement("menuitem");
      item.id = "menu-view-zotero-maps2";
      item.setAttribute("label", "Zotero Maps 2");
      item.setAttribute("image", ICON_URI);
      item.setAttribute("class", "menuitem-iconic");
      item.addEventListener("command", () => _openMaps(win));
      popup.appendChild(item);
    }
  }
  if (!doc.getElementById("zotero-maps2-toolbar-btn")) {
    const btn = doc.createXULElement("toolbarbutton");
    btn.id = "zotero-maps2-toolbar-btn";
    btn.setAttribute("label", "Zotero Maps 2");
    btn.setAttribute("tooltiptext", "Open Zotero Maps 2");
    btn.setAttribute("image", ICON_URI);
    btn.setAttribute("class", "zotero-tb-button");
    btn.setAttribute("style", "-moz-context-properties: fill, fill-opacity; fill: currentColor; flex-shrink: 0;");
    btn.addEventListener("command", () => _openMaps(win));
    const noteBtn = doc.getElementById("zotero-tb-note-add") || doc.getElementById("zotero-tb-new-note");
    if (noteBtn?.parentNode) noteBtn.parentNode.insertBefore(btn, noteBtn.nextSibling);
    else {
      const tb = doc.getElementById("zotero-items-toolbar") || doc.getElementById("zotero-toolbar") || doc.querySelector("toolbar[id]");
      if (tb) tb.appendChild(btn);
    }
  }
}

function _removeMenuAndToolbar(win) {
  const doc = win.document;
  doc.getElementById("menu-view-zotero-maps2")?.remove();
  doc.getElementById("menu-zotero-maps2-sep")?.remove();
  doc.getElementById("zotero-maps2-toolbar-btn")?.remove();
}

// ── Window management (exact Cover Shelf pattern) ─────────────────────────────

function _openMaps(callerWin) {
  if (_mapsWin && !_mapsWin.closed) {
    try {
      const e = Services.wm.getEnumerator(null);
      while (e.hasMoreElements()) {
        const c = e.getNext();
        if (c === _mapsWin || (c.document && c.document.title === "Zotero Maps 2")) { _mapsWin = c; break; }
      }
    } catch(e) {}
    function _raise() {
      try { const bw = _mapsWin.docShell.treeOwner.QueryInterface(Ci.nsIBaseWindow); bw.visibility = true; bw.raise(); } catch(e) {}
      try { _mapsWin.docShell.treeOwner.QueryInterface(Ci.nsIAppWindow).raise(); } catch(e) {}
      try { _mapsWin.focus(); } catch(e) {}
    }
    _raise();
    try { _mapsWin.setTimeout(_raise, 80); } catch(e) { try { callerWin.setTimeout(_raise, 80); } catch(e2) {} }
    try { callerWin.setTimeout(() => { if (typeof _mapsWin._zm2Reload === "function") _mapsWin._zm2Reload(); }, 120); }
    catch(e) { if (typeof _mapsWin._zm2Reload === "function") _mapsWin._zm2Reload(); }
    return;
  }
  const w = callerWin.openDialog(
    "chrome://zotero-maps2/content/maps.html",
    "zotero-maps2-window",
    "chrome,dialog=no,resizable,centerscreen,width=1140,height=780"
  );
  _mapsWin = w;
  w.addEventListener("load",   () => _setupPage(callerWin, w), { once: true });
  w.addEventListener("unload", () => { _mapsWin = null; },      { once: true });
}

// ── Custom dropdown shim — VERBATIM from Cover Shelf ──────────────────────────

function _initCustomSelects(bdoc) {
  bdoc.querySelectorAll(".cs-select").forEach(el => _initOneSelect(bdoc, el));
}

function _initOneSelect(bdoc, el) {
  let _val = el.dataset.value || "";

  Object.defineProperty(el, "value", {
    get() { return _val; },
    set(v) {
      _val = String(v);
      el.dataset.value = _val;
      const li = el.querySelector(`.cs-select-list li[data-value="${CSS.escape(_val)}"]`);
      const labelEl = el.querySelector(".cs-select-label");
      if (labelEl) labelEl.textContent = li ? li.textContent : _val;
      el.querySelectorAll(".cs-select-list li").forEach(l =>
        l.classList.toggle("selected", l.dataset.value === _val));
    },
    configurable: true,
  });

  const list = el.querySelector(".cs-select-list");
  el.options    = { get length() { return list.querySelectorAll("li").length; } };
  el.remove     = function(idx) { const items = list.querySelectorAll("li"); if (items[idx]) items[idx].remove(); };
  el.appendChild = function(optEl) {
    const li = bdoc.createElement("li");
    li.dataset.value = optEl.value || optEl.textContent;
    li.textContent   = optEl.textContent;
    if (li.dataset.value === _val) li.classList.add("selected");
    list.appendChild(li);
    _bindLi(li);
  };

  el.addEventListener = function(type, fn, opts) {
    EventTarget.prototype.addEventListener.call(el, type, fn, opts);
  };

  function _fire() {
    const ev = (el.ownerDocument || bdoc).createEvent("Event");
    ev.initEvent("change", false, false);
    EventTarget.prototype.dispatchEvent.call(el, ev);
  }

  const btn = el.querySelector(".cs-select-btn");
  btn.addEventListener("click", e => {
    e.stopPropagation();
    const wasOpen = el.classList.contains("open");
    bdoc.querySelectorAll(".cs-select.open").forEach(o => o.classList.remove("open"));
    if (!wasOpen) {
      el.classList.add("open");
      const r    = btn.getBoundingClientRect();
      const listEl = el.querySelector(".cs-select-list");
      const winW   = bdoc.defaultView.innerWidth;
      const listW  = 150;
      const leftPos = r.right + 4;
      listEl.style.top  = r.top + "px";
      listEl.style.left = (leftPos + listW < winW ? leftPos : r.left - listW - 4) + "px";
    }
  });

  function _bindLi(li) {
    li.addEventListener("click", e => {
      e.stopPropagation();
      const prev = _val;
      el.value = li.dataset.value;
      el.classList.remove("open");
      if (_val !== prev) _fire();
    });
  }
  list.querySelectorAll("li").forEach(_bindLi);
  el.value = _val; // init label + highlight
}

// ── Page setup ─────────────────────────────────────────────────────────────────

function _setupPage(zoteroWin, mapsWin) {
  const bdoc = mapsWin.document;

  // Init custom dropdowns first
  _initCustomSelects(bdoc);

  // Close open dropdowns on outside click
  bdoc.addEventListener("click", () =>
    bdoc.querySelectorAll(".cs-select.open").forEach(el => el.classList.remove("open")));

  bdoc._zoteroWin  = zoteroWin;
  bdoc._zm2Items   = [];
  bdoc._zm2Overlays = {};

  // View mode buttons
  ["markers", "clusters"].forEach(mode => {
    bdoc.getElementById("btn-" + mode)?.addEventListener("click", () => {
      bdoc.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
      bdoc.getElementById("btn-" + mode).classList.add("active");
      _renderMap(bdoc, mode);
    });
  });

  // Geocoder — restore saved pref
  const geoSel = bdoc.getElementById("geocoderSel");
  try { const s = Zotero.Prefs.get(PREF_NS + "geocoder", true); if (s) geoSel.value = s; } catch(_) {}
  geoSel.addEventListener("change", e => {
    try { Zotero.Prefs.set(PREF_NS + "geocoder", e.target.value, true); } catch(_) {}
  });

  // Overlay import + exports
  bdoc.getElementById("importBtn").addEventListener("click",       () => _importOverlay(bdoc, zoteroWin));
  bdoc.getElementById("exportGeoJSONBtn").addEventListener("click",() => _exportGeoJSON(bdoc, zoteroWin));
  bdoc.getElementById("exportWebmapBtn").addEventListener("click", () => _exportWebmap(bdoc, zoteroWin));

  // Reload on focus (Cover Shelf pattern)
  mapsWin._zm2Reload = () => _loadItems(zoteroWin, mapsWin);
  mapsWin.addEventListener("focus", () => _loadItems(zoteroWin, mapsWin));

  _loadItems(zoteroWin, mapsWin);
}

// ── Data loading ───────────────────────────────────────────────────────────────

async function _loadItems(zoteroWin, mapsWin) {
  const bdoc = mapsWin.document;
  _setStatus(bdoc, "Loading…");
  let items = [];
  try {
    const zp = zoteroWin.ZoteroPane;
    items = zp.getSelectedItems();
    if (!items.length) { const col = zp.getSelectedCollection(); items = col ? await col.getChildItems() : []; }
    if (!items.length) items = await Zotero.Items.getAll(Zotero.Libraries.userLibraryID, true);
  } catch(e) { _setStatus(bdoc, "Error: " + e.message); return; }
  const regular = items.filter(i => i.isRegularItem?.());
  if (!regular.length) { _setStatus(bdoc, "No items."); return; }
  bdoc._zm2Items = regular;
  const activeBtn = bdoc.querySelector(".view-btn.active");
  const mode = activeBtn?.id?.replace("btn-", "") || "markers";
  _renderMap(bdoc, mode);
}

// ── Geo field helpers ──────────────────────────────────────────────────────────

// Format [lat, lon] as GeoJSON Point string
function _toGeoJSONPoint(lat, lon) {
  return '{"type": "Point", "coordinates": [' + lon + ', ' + lat + ']}';
}

// Format bbox [xmin,ymin,xmax,ymax] as GeoJSON Polygon string
function _bboxToGeoJSONPolygon(xmin, ymin, xmax, ymax) {
  return '{"type": "Polygon", "coordinates": [[[' +
    xmin+','+ymin+'],['+xmax+','+ymin+'],['+xmax+','+ymax+'],['+xmin+','+ymax+'],['+xmin+','+ymin+
  ']]]}';
}

// Parse GeoJSON Point from text → [lat, lon] or null
function _parseGeoJSONPoint(text) {
  if (!text) return null;
  const m = text.match(/\{\s*"type"\s*:\s*"Point"\s*,\s*"coordinates"\s*:\s*\[\s*([+-]?\d+\.?\d*(?:e[+-]?\d+)?)\s*,\s*([+-]?\d+\.?\d*(?:e[+-]?\d+)?)\s*\]/i);
  if (!m) return null;
  const lon = +m[1], lat = +m[2];
  if (!_vLL([lat, lon])) return null;
  return [lat, lon];
}

// Parse bbox: [...] from text → {xmin,ymin,xmax,ymax} or null
function _parseBbox(text) {
  if (!text) return null;
  const m = text.match(/\bbbox\s*:\s*\[\s*([+-]?\d+\.?\d*)\s*,\s*([+-]?\d+\.?\d*)\s*,\s*([+-]?\d+\.?\d*)\s*,\s*([+-]?\d+\.?\d*)\s*\]/i);
  if (!m) return null;
  return { xmin: +m[1], ymin: +m[2], xmax: +m[3], ymax: +m[4] };
}

// Build updated Extra field: remove legacy lines, keep everything else,
// ensure exactly one Point and/or one Polygon at the bottom.
function _rebuildExtra(extra, pointStr, polygonStr) {
  const lines = extra.split("\n").filter(line => {
    const t = line.trim();
    // Remove legacy geo/lat/coordinates lines
    if (_parseGeo(t)) return false;
    // Remove bbox lines (will be replaced by Polygon)
    if (_parseBbox(t)) return false;
    // Remove existing GeoJSON Point/Polygon (will be re-appended)
    if (t.match(/^\{\s*"type"\s*:\s*"(?:Point|Polygon)"/i)) return false;
    return true;
  });
  const base = lines.join("\n").trimEnd();
  const appended = [pointStr, polygonStr].filter(Boolean).join("\n");
  return (base ? base + "\n" : "") + appended;
}

// ── Coordinate extraction ──────────────────────────────────────────────────────

async function _extractCoordsFromGeoJSON(item) {
  try {
    const place = String(item.getField?.("place") || "")
      .trim().replace(/[/\\:*?"<>|]/g, "_").replace(/\s+/g, "_");
    const filename = item.id + (place ? "_" + place : "") + ".json";
    const attachments = item.getAttachments ? item.getAttachments() : [];
    for (const attID of attachments) {
      const att = await Zotero.Items.getAsync(attID);
      if (!att) continue;
      const attPath = att.getFilePath?.();
      if (!attPath) continue;
      const dir = attPath.substring(0, Math.max(attPath.lastIndexOf("/"), attPath.lastIndexOf("\\")) + 1);
      try {
        const text = await IOUtils.readUTF8(dir + filename);
        const gj = JSON.parse(text);
        let coords = null;
        if (gj.type === "FeatureCollection" && gj.features?.length) coords = gj.features[0].geometry?.coordinates;
        else if (gj.type === "Feature") coords = gj.geometry?.coordinates;
        else if (gj.type === "Point") coords = gj.coordinates;
        if (coords && coords.length >= 2) {
          const lat = +coords[1], lon = +coords[0];
          if (_vLL([lat, lon])) return [lat, lon];
        }
      } catch(_) {}
    }
  } catch(e) { Zotero.debug("[ZoteroMaps2] GeoJSON probe error: " + e); }
  return null;
}

function _extractCoords(item) {
  const extra = String(item.getField?.("extra") || "");
  // 1. GeoJSON Point (canonical)
  let c = _parseGeoJSONPoint(extra);
  if (c) return c;
  // 2. Legacy geo:/lat:/coordinates: syntax
  c = _parseGeo(extra);
  if (c) return c;
  // 3. Tags
  try { for (const t of (item.getTags?.() || [])) { c = _parseGeo(String(t.tag || "")); if (c) return c; } } catch(_) {}
  return null;
}

function _parseGeo(text) {
  if (!text) return null;
  let m;
  m = text.match(/geo:\s*([+-]?\d+\.?\d*)[,\s]+([+-]?\d+\.?\d*)/i);
  if (m) { const r=[+m[1],+m[2]]; if (_vLL(r)) return r; }
  const la = text.match(/\blat(?:itude)?:\s*([+-]?\d+\.?\d*)/i);
  const lo = text.match(/\blo?ng?(?:itude)?:\s*([+-]?\d+\.?\d*)/i);
  if (la && lo) { const r=[+la[1],+lo[1]]; if (_vLL(r)) return r; }
  m = text.match(/(?:coordinates?|location):\s*([+-]?\d+\.?\d*)[,\s]+([+-]?\d+\.?\d*)/i);
  if (m) { const r=[+m[1],+m[2]]; if (_vLL(r)) return r; }
  return null;
}
function _vLL([la,lo]) { return !isNaN(la)&&!isNaN(lo)&&la>=-90&&la<=90&&lo>=-180&&lo<=180; }
function _extractYear(item) {
  for (const src of [item.getField?.("date")||"", item.getField?.("extra")||""]) {
    const m=String(src).match(/(\d{4})/); if(m){const y=+m[1];if(y>=1000&&y<=2100)return y;}
  }
  return null;
}

// ── Geocoding ──────────────────────────────────────────────────────────────────

async function _ensureCoords(item) {
  // 1. Per-item GeoJSON file
  const gj = await _extractCoordsFromGeoJSON(item); if (gj) return gj;
  // 2. Extra field / Tags
  const ex = _extractCoords(item); if (ex) return ex;
  let gc = "none";
  try { gc = Zotero.Prefs.get(PREF_NS+"geocoder",true)||"none"; } catch(_) {}
  if (gc==="none") return null;
  const place = String(item.getField?.("place")||"").trim(); if (!place) return null;
  const res = await _geocode(place, gc); if (!res) return null;
  // Only write if no GeoJSON Point already present (prevents double-write on repeated renders)
  try {
    const existing = String(item.getField?.("extra")||"");
    if (!_parseGeoJSONPoint(existing)) {
      const bbox = _parseBbox(existing);
      const polygonStr = bbox ? _bboxToGeoJSONPolygon(bbox.xmin, bbox.ymin, bbox.xmax, bbox.ymax) : null;
      const pointStr = _toGeoJSONPoint(res[0], res[1]);
      item.setField("extra", _rebuildExtra(existing, pointStr, polygonStr));
      await item.saveTx();
      Zotero.debug("[ZoteroMaps2] saved GeoJSON Point to Extra for item " + item.id);
    }
  } catch(e) { Zotero.debug("[ZoteroMaps2] could not save to Extra: " + e); }
  return res;
}

async function _geocode(place, engine) {
  const ck=PREF_NS+"geocache."+place.toLowerCase().replace(/\W+/g,"_").slice(0,60);
  try { const v=Zotero.Prefs.get(ck,true); if(v) return JSON.parse(v); } catch(_) {}
  const url = engine==="nominatim"
    ? "https://nominatim.openstreetmap.org/search?q="+encodeURIComponent(place)+"&format=json&limit=1"
    : "https://photon.komoot.io/api/?q="+encodeURIComponent(place)+"&limit=1";
  try {
    const d=await (await fetch(url,{headers:{"User-Agent":"Zotero-Maps2/2.1"}})).json();
    if (!d?.length) return null;
    const lat=+(d[0].lat??d[0].geometry?.coordinates[1]);
    const lon=+(d[0].lon??d[0].geometry?.coordinates[0]);
    if (!_vLL([lat,lon])) return null;
    try { Zotero.Prefs.set(ck,JSON.stringify([lat,lon]),true); } catch(_) {}
    return [lat,lon];
  } catch(e) { return null; }
}

// Migrate legacy geo:/lat:/coordinates: and bbox: [...] to GeoJSON Point/Polygon syntax.
// ZoteroMaps2.migrateGeoSyntax()
async function _migrateGeoSyntax() {
  Zotero.debug("[ZoteroMaps2] starting geo syntax migration…");
  const items = await Zotero.Items.getAll(Zotero.Libraries.userLibraryID);
  let updated = 0, skipped = 0;
  for (const item of items) {
    if (!item.isRegularItem?.()) continue;
    const extra = String(item.getField?.("extra")||"");
    const hasPoint   = !!_parseGeoJSONPoint(extra);
    const hasBbox    = !!_parseBbox(extra);
    const hasLegacy  = !!_parseGeo(extra);
    // Already fully migrated: has Point (or no coords at all) and no bbox/legacy left
    if (hasPoint && !hasBbox && !hasLegacy) { skipped++; continue; }
    // Nothing to migrate
    if (!hasPoint && !hasBbox && !hasLegacy) { skipped++; continue; }
    // Determine Point string: keep existing GeoJSON Point, or convert legacy
    let pointStr = null;
    if (hasPoint) {
      // Re-extract to normalise formatting
      const c = _parseGeoJSONPoint(extra);
      pointStr = _toGeoJSONPoint(c[0], c[1]);
    } else if (hasLegacy) {
      const c = _parseGeo(extra);
      if (c) pointStr = _toGeoJSONPoint(c[0], c[1]);
    }
    // Determine Polygon string from bbox
    let polygonStr = null;
    if (hasBbox) {
      const b = _parseBbox(extra);
      if (b) polygonStr = _bboxToGeoJSONPolygon(b.xmin, b.ymin, b.xmax, b.ymax);
    }
    try {
      item.setField("extra", _rebuildExtra(extra, pointStr, polygonStr));
      await item.saveTx();
      updated++;
      Zotero.debug("[ZoteroMaps2] migrated item " + item.id);
    } catch(e) { Zotero.debug("[ZoteroMaps2] migration error item " + item.id + ": " + e); }
  }
  Zotero.debug("[ZoteroMaps2] migration complete: " + updated + " updated, " + skipped + " skipped");
  return { updated, skipped };
}

// ── Map rendering ──────────────────────────────────────────────────────────────

async function _renderMap(bdoc, mode) {
  const mapWin = bdoc.getElementById("mapFrame").contentWindow;
  if (!mapWin || typeof mapWin.zm2Render !== "function") {
    setTimeout(() => _renderMap(bdoc, mode), 300); return;
  }
  const filtered = [];
  for (const item of (bdoc._zm2Items||[])) {
    if (!item.isRegularItem?.()) continue;
    const coords = await _ensureCoords(item); if (!coords) continue;
    filtered.push({ coords, id:item.id, title:String(item.getField?.("title")||""),
      year:_extractYear(item), place:String(item.getField?.("place")||""),
      authors:String(item.getField?.("firstCreator")||"") });
  }
  _setStatus(bdoc, filtered.length+" items"+(bdoc._zm2Items.length!==filtered.length?" (of "+bdoc._zm2Items.length+")":""));
  mapWin.zm2Render(mode, filtered);
}

function _setStatus(bdoc,text) { const el=bdoc.getElementById("statusBar"); if(el) el.textContent=text; }
function _switchBasemap(bdoc,key) { const mw=bdoc.getElementById("mapFrame").contentWindow; if(mw?.zm2SwitchBasemap) mw.zm2SwitchBasemap(key); }

// ── Overlay ────────────────────────────────────────────────────────────────────

function _importOverlay(bdoc, zoteroWin) {
  try {
    const win = _fpWindow();
    const fp=Components.classes["@mozilla.org/filepicker;1"].createInstance(Components.interfaces.nsIFilePicker);
    fp.init(win.browsingContext,"Select a GeoJSON file",Components.interfaces.nsIFilePicker.modeOpen);
    fp.appendFilter("GeoJSON","*.geojson; *.json");
    fp.open(async rv => {
      if (rv!==Components.interfaces.nsIFilePicker.returnOK) return;
      try {
        const gj=JSON.parse(await IOUtils.readUTF8(fp.file.path));
        const name="layer_"+(Object.keys(bdoc._zm2Overlays||{}).length+1);
        const mw=bdoc.getElementById("mapFrame").contentWindow;
        if (mw?.zm2AddOverlay) mw.zm2AddOverlay(name,gj);
        bdoc._zm2Overlays=bdoc._zm2Overlays||{};
        bdoc._zm2Overlays[name]={gj,visible:true,color:"#ff5722"};
        _refreshOverlayList(bdoc);
      } catch(e) { _setStatus(bdoc,"Import error: "+e.message); }
    });
  } catch(e) { _setStatus(bdoc,"File picker error: "+e.message); }
}

function _refreshOverlayList(bdoc) {
  const listEl=bdoc.getElementById("overlayList"); if (!listEl) return;
  listEl.textContent="";
  const names=Object.keys(bdoc._zm2Overlays||{});
  if (!names.length) { const p=bdoc.createElement("span"); p.className="overlay-empty"; p.textContent="No layers"; listEl.appendChild(p); return; }
  names.forEach(name => {
    const ov=bdoc._zm2Overlays[name];
    const row=bdoc.createElement("div"); row.className="overlay-row";
    const chk=bdoc.createElement("input"); chk.type="checkbox"; chk.checked=ov.visible;
    chk.addEventListener("change",e=>{ ov.visible=e.target.checked; const mw=bdoc.getElementById("mapFrame").contentWindow; if(mw?.zm2ToggleOverlay) mw.zm2ToggleOverlay(name,ov.visible); });
    const lbl=bdoc.createElement("span"); lbl.className="overlay-name"; lbl.textContent=name;
    const col=bdoc.createElement("input"); col.type="color"; col.value=ov.color||"#ff5722";
    col.style.cssText="width:22px;height:20px;border:none;cursor:pointer;padding:0;flex-shrink:0;";
    col.addEventListener("input",()=>{ ov.color=col.value; const mw=bdoc.getElementById("mapFrame").contentWindow; if(mw?.zm2StyleOverlay) mw.zm2StyleOverlay(name,{color:ov.color}); });
    const del=bdoc.createElement("button"); del.textContent="✕"; del.className="overlay-del";
    del.addEventListener("click",()=>{ const mw=bdoc.getElementById("mapFrame").contentWindow; if(mw?.zm2RemoveOverlay) mw.zm2RemoveOverlay(name); delete bdoc._zm2Overlays[name]; _refreshOverlayList(bdoc); });
    [chk,lbl,col,del].forEach(e=>row.appendChild(e));
    listEl.appendChild(row);
  });
}

// ── Exports ────────────────────────────────────────────────────────────────────

async function _exportGeoJSON(bdoc, zoteroWin) {
  _setStatus(bdoc, "Exporting GeoJSON…");
  const features = [];
  for (const item of (bdoc._zm2Items || [])) {
    if (!item.isRegularItem?.()) continue;
    const coords = await _ensureCoords(item); if (!coords) continue;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [coords[1], coords[0]] },
      properties: {
        zoteroItemID: item.id,
        zoteroKey:    item.key,
        title:        String(item.getField?.("title") || ""),
        year:         _extractYear(item),
        place:        String(item.getField?.("place") || ""),
        authors:      String(item.getField?.("firstCreator") || ""),
      }
    });
  }
  const json = JSON.stringify({ type: "FeatureCollection", features }, null, 2);
  const saved = await _saveGeoJSONFile(json, "zotero-maps-export.geojson", zoteroWin);
  _setStatus(bdoc, saved ? features.length + " items exported as GeoJSON" : "Export cancelled");
}

async function _exportWebmap(bdoc, zoteroWin) {
  _setStatus(bdoc, "Building webmap…");
  const features = [];
  for (const item of (bdoc._zm2Items || [])) {
    if (!item.isRegularItem?.()) continue;
    const coords = await _ensureCoords(item);
    if (!coords) continue;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [coords[1], coords[0]] },
      properties: {
        zoteroItemID: item.id,
        zoteroKey:    item.key,
        title:        String(item.getField?.("title") || "[no title]"),
        year:         _extractYear(item),
        place:        String(item.getField?.("place") || ""),
        authors:      String(item.getField?.("firstCreator") || ""),
      }
    });
  }
  const dataJSON = JSON.stringify({ type: "FeatureCollection", features }, null, 2);
  await _saveFile(_buildWebmapHTML(dataJSON), "zotero-maps-webmap.html", zoteroWin);
  _setStatus(bdoc, "Webmap exported (" + features.length + " items)");
}

function _buildWebmapHTML(dataJSON) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Zotero Maps 2 — Export</title>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css"/>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;display:flex;flex-direction:column;height:100vh}
#tb{display:flex;align-items:center;gap:8px;padding:5px 12px;background:#2f6eb5;color:#fff;font-size:13px;flex-shrink:0}
#tb h1{margin:0;font-size:14px;font-weight:600}
#tb button{font-size:11px;padding:3px 11px;border:1px solid rgba(255,255,255,.4);border-radius:4px;
  background:rgba(255,255,255,.15);color:#fff;cursor:pointer}
#tb button.active{background:rgba(255,255,255,.35)}
#map{flex:1}
#st{font-size:11px;color:#888;padding:3px 10px;background:#fafafa;border-top:1px solid #eee;flex-shrink:0}
</style>
</head>
<body>
<div id="tb">
  <h1>&#x1F5FA;&#xFE0F; Zotero Maps</h1>
  <button id="bm" onclick="setM('markers')" class="active">&#x1F4CD; Markers</button>
  <button id="bc" onclick="setM('clusters')">&#x1F535; Clusters</button>
  <span style="flex:1"></span>
  <select onchange="swBm(this.value)" style="font-size:11px;padding:3px 6px;border-radius:4px;border:none;">
    <option value="carto_light">Carto Light</option>
    <option value="carto_dark">Carto Dark</option>
  </select>
</div>
<div id="map"></div>
<div id="st">Loading…</div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js"></script>
<script>
const D=${dataJSON};
const BM={
  carto_light:"https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  carto_dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
};
const map=L.map("map",{center:[20,0],zoom:2});
let tile=L.tileLayer(BM.carto_light,{maxZoom:19,attribution:"\\u00A9 CARTO / \\u00A9 OpenStreetMap"}).addTo(map);
let mode="markers",cg,ml;

function render(){
  if(cg){map.removeLayer(cg);cg=null;}
  if(ml){map.removeLayer(ml);ml=null;}
  const it=D.features;
  document.getElementById("st").textContent=it.length+" items";
  document.getElementById("bm").className=mode==="markers"?"active":"";
  document.getElementById("bc").className=mode==="clusters"?"active":"";
  if(mode==="clusters"){
    cg=L.markerClusterGroup({chunkedLoading:true,maxClusterRadius:60});
    it.forEach(f=>{
      const[lo,la]=f.geometry.coordinates,p=f.properties;
      L.marker([la,lo]).bindPopup(
        "<strong>"+(p.title||"?")+"</strong>"+
        (p.year?"<br><small>&#x1F4C5; "+p.year+"</small>":"")+
        (p.place?"<br><small>&#x1F4CD; "+p.place+"</small>":"")+
        (p.authors?"<br><small>&#x270D;&#xFE0F; "+p.authors+"</small>":"")
      ).addTo(cg);
    });
    cg.addTo(map);
  } else {
    ml=L.layerGroup();
    it.forEach(f=>{
      const[lo,la]=f.geometry.coordinates,p=f.properties;
      L.marker([la,lo]).bindPopup(
        "<strong>"+(p.title||"?")+"</strong>"+
        (p.year?"<br><small>&#x1F4C5; "+p.year+"</small>":"")+
        (p.place?"<br><small>&#x1F4CD; "+p.place+"</small>":"")+
        (p.authors?"<br><small>&#x270D;&#xFE0F; "+p.authors+"</small>":"")
      ).addTo(ml);
    });
    ml.addTo(map);
  }
}

function setM(m){mode=m;render();}
function swBm(k){
  map.removeLayer(tile);
  tile=L.tileLayer(BM[k]||BM.carto_light,{maxZoom:19,attribution:"\\u00A9 CARTO / \\u00A9 OpenStreetMap"}).addTo(map);
}

render();
if(D.features.length){
  try{
    map.fitBounds(
      L.latLngBounds(D.features.map(f=>[f.geometry.coordinates[1],f.geometry.coordinates[0]])).pad(0.1),
      {maxZoom:10}
    );
  }catch(_){}
}
</script>
</body>
</html>`;
}

// Returns the correct window reference for nsIFilePicker.init in Zotero 9
function _fpWindow() {
  return Services.wm.getMostRecentWindow("zotero:main")
      || Services.wm.getMostRecentWindow(null);
}

// Save a GeoJSON string via a native Save As dialog. Returns true on success.
async function _saveGeoJSONFile(content, defaultName, _unused) {
  return new Promise(resolve => {
    try {
      const win = _fpWindow();
      const fp = Components.classes["@mozilla.org/filepicker;1"]
                   .createInstance(Components.interfaces.nsIFilePicker);
      fp.init(win.browsingContext, "Save GeoJSON", Components.interfaces.nsIFilePicker.modeSave);
      fp.appendFilter("GeoJSON files", "*.geojson; *.json");
      fp.appendFilters(Components.interfaces.nsIFilePicker.filterAll);
      fp.defaultString = defaultName;
      fp.defaultExtension = "geojson";
      fp.open(async rv => {
        const OK = Components.interfaces.nsIFilePicker.returnOK;
        const REPLACE = Components.interfaces.nsIFilePicker.returnReplace;
        if (rv === OK || rv === REPLACE) {
          try {
            await IOUtils.writeUTF8(fp.file.path, content);
            resolve(true);
          } catch(e) {
            Zotero.debug("[ZoteroMaps2] GeoJSON write error: " + e);
            resolve(false);
          }
        } else {
          resolve(false);
        }
      });
    } catch(e) {
      Zotero.debug("[ZoteroMaps2] FilePicker error: " + e);
      resolve(false);
    }
  });
}

// Generic file save (used for webmap HTML export)
async function _saveFile(content, defaultName, _unused) {
  return new Promise(resolve => {
    try {
      const win = _fpWindow();
      const fp = Components.classes["@mozilla.org/filepicker;1"]
                   .createInstance(Components.interfaces.nsIFilePicker);
      fp.init(win.browsingContext, "Save as", Components.interfaces.nsIFilePicker.modeSave);
      fp.appendFilter("HTML files", "*.html");
      fp.appendFilters(Components.interfaces.nsIFilePicker.filterAll);
      fp.defaultString = defaultName;
      fp.defaultExtension = "html";
      fp.open(async rv => {
        const OK = Components.interfaces.nsIFilePicker.returnOK;
        const REPLACE = Components.interfaces.nsIFilePicker.returnReplace;
        if (rv === OK || rv === REPLACE) {
          try { await IOUtils.writeUTF8(fp.file.path, content); } catch(e) {
            Zotero.debug("[ZoteroMaps2] webmap write error: " + e);
          }
        }
        resolve();
      });
    } catch(e) {
      Zotero.debug("[ZoteroMaps2] FilePicker error: " + e);
      resolve();
    }
  });
}
