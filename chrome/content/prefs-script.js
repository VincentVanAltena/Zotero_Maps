// prefs-script.js — geladen via scripts[] in PreferencePanes.register()
// Draait in de preferences window scope; gebruikt MutationObserver om te wachten op pane DOM.

(function () {
  "use strict";

  var NS = "extensions.zotero-maps2.";

  function getPref(key, fallback) {
    try {
      var b = Services.prefs.getBranch(NS);
      var t = b.getPrefType(key);
      if (t === 32)  return b.getStringPref(key, String(fallback != null ? fallback : ""));
      if (t === 128) return b.getBoolPref(key, false);
      if (t === 64)  return b.getIntPref(key, 0);
      return fallback != null ? fallback : "";
    } catch (e) { Zotero.debug("[ZoteroMaps2] getPref err: " + e); return fallback != null ? fallback : ""; }
  }

  function setPref(key, val) {
    try {
      Services.prefs.getBranch(NS).setStringPref(key, String(val));
    } catch (e) { Zotero.debug("[ZoteroMaps2] setPref err: " + e); }
  }

  function flash(msg, ok) {
    var el = document.getElementById("zm2-status");
    if (!el) return;
    el.textContent = msg;
    el.style.cssText = ok
      ? "margin-top:10px;padding:5px 10px;border-radius:4px;font-size:12px;background:#e8f5e9;color:#2e7d32;"
      : "margin-top:10px;padding:5px 10px;border-radius:4px;font-size:12px;background:#fce4ec;color:#c62828;";
    setTimeout(function () { el.style.cssText = "margin-top:10px;padding:5px 10px;border-radius:4px;font-size:12px;"; el.textContent = ""; }, 2800);
  }

  function initForm() {
    var selects = {
      "zm2-view":    { key: "defaultView",  def: "clusters" },
      "zm2-geocoder":{ key: "geocoder",     def: "none"     },
    };
    Object.keys(selects).forEach(function (id) {
      var cfg = selects[id];
      var el  = document.getElementById(id);
      if (!el) return;
      var v = getPref(cfg.key, cfg.def);
      el.value = v;
      el.addEventListener("change", function () { setPref(cfg.key, el.value); flash("Saved", true); });
    });

    var speedEl = document.getElementById("zm2-speed");
    if (speedEl) {
      speedEl.value = getPref("animSpeed", "600");
      speedEl.addEventListener("change", function () { setPref("animSpeed", speedEl.value); flash("Saved", true); });
    }

    var checks = {
      "zm2-tags":    { key: "checkTags", def: true },
      "zm2-autofit": { key: "autoFit",   def: true },
    };
    Object.keys(checks).forEach(function (id) {
      var cfg = checks[id];
      var el  = document.getElementById(id);
      if (!el) return;
      var v = getPref(cfg.key, cfg.def);
      el.checked = (v === true || v === "true");
      el.addEventListener("change", function () { setPref(cfg.key, String(el.checked)); flash("Saved", true); });
    });

    var migrateBtn = document.getElementById("zm2-migrate");
    if (migrateBtn) {
      migrateBtn.addEventListener("click", async function () {
        migrateBtn.disabled = true;
        migrateBtn.textContent = "Running…";
        try {
          var result = await globalThis.ZoteroMaps2?.migrateGeoSyntax();
          if (result) {
            flash("Migration done: " + result.updated + " updated, " + result.skipped + " already GeoJSON", true);
          } else {
            flash("Migration not available", false);
          }
        } catch(e) {
          flash("Migration error: " + e.message, false);
        }
        migrateBtn.disabled = false;
        migrateBtn.textContent = "Run migration";
      });
    }

    var clearBtn = document.getElementById("zm2-clear-cache");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        var n = 0;
        try {
          var branch = Services.prefs.getBranch(NS + "geocache.");
          branch.getChildList("", {}).forEach(function (k) {
            try { branch.clearUserPref(k); n++; } catch (_) {}
          });
        } catch (e) { Zotero.debug("[ZoteroMaps2] clear cache err: " + e); }
        flash("Cache cleared (" + n + " entries)", true);
      });
    }

    Zotero.debug("[ZoteroMaps2] prefs pane initialized");
  }

  // Wacht op pane DOM via MutationObserver
  var obs = new MutationObserver(function (_, o) {
    if (document.getElementById("zm2-geocoder")) {
      o.disconnect();
      initForm();
    }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  // Check meteen voor het geval de DOM er al is
  if (document.getElementById("zm2-geocoder")) {
    obs.disconnect();
    initForm();
  }
})();
