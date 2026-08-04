// prefs-script.js — external script for Zotero preferences pane
(function () {
  var Z = window.Zotero || window.opener && window.opener.Zotero || window.parent && window.parent.Zotero;
  var NS = "extensions.zotero-maps2.";

  function get(k)   { try { return Z && Z.Prefs.get(NS + k, true); } catch(_){ return null; } }
  function set(k,v) { try { Z && Z.Prefs.set(NS + k, v, true); }    catch(e){ flash("Error: " + e.message, "err"); } }

  function flash(msg, type) {
    var el = document.getElementById("zm2-status");
    if (!el) return;
    el.textContent = msg;
    el.className = type;
    setTimeout(function(){ el.className = ""; }, 2800);
  }

  function init() {
    var selects = {
      "p-engine":  { key: "mapEngine",   def: "leaflet"   },
      "p-view":    { key: "defaultView", def: "clusters"  },
      "p-geocoder":{ key: "geocoder",    def: "none"      },
      "p-speed":   { key: "animSpeed",   def: "600"       },
    };
    Object.keys(selects).forEach(function(id) {
      var cfg = selects[id];
      var el  = document.getElementById(id);
      if (!el) return;
      var v = get(cfg.key);
      el.value = (v !== null && v !== undefined) ? v : cfg.def;
      el.addEventListener("change", function() { set(cfg.key, el.value); flash("Saved", "ok"); });
    });

    var checks = {
      "p-tags":    { key: "checkTags", def: true },
      "p-autofit": { key: "autoFit",   def: true },
    };
    Object.keys(checks).forEach(function(id) {
      var cfg = checks[id];
      var el  = document.getElementById(id);
      if (!el) return;
      var v = get(cfg.key);
      el.checked = (v !== null && v !== undefined) ? (v === true || v === "true") : cfg.def;
      el.addEventListener("change", function() { set(cfg.key, el.checked); flash("Saved", "ok"); });
    });

    var clearBtn = document.getElementById("p-clear-cache");
    if (clearBtn) {
      clearBtn.addEventListener("click", function() {
        var n = 0;
        try {
          var branch = Components.classes["@mozilla.org/preferences-service;1"]
            .getService(Components.interfaces.nsIPrefService)
            .getBranch(NS + "geocache.");
          branch.getChildList("", {}).forEach(function(k) {
            try { branch.clearUserPref(k); n++; } catch(_) {}
          });
        } catch(e) {}
        flash("Cache cleared (" + n + " entries)", "ok");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
