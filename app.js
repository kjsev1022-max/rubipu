/* Rubipu official website — language switcher + product catalogue */
(function () {
  "use strict";

  var I18N = window.RUBIPU_I18N || {};
  var LANGS = window.RUBIPU_LANGS || [{ code: "en", label: "EN", htmlLang: "en" }];
  var DEFAULT_LANG = "en";
  var STORAGE_KEY = "rubipu_lang";

  var state = {
    lang: DEFAULT_LANG,
    products: [],
    filter: "all",
    loaded: false
  };

  var els = {};

  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function isSupported(code) {
    return LANGS.some(function (l) { return l.code === code; });
  }

  function normalizeLang(raw) {
    var q = String(raw || "").trim().toLowerCase();
    if (!q) return null;
    if (isSupported(q)) return q;
    if (q.indexOf("zh") === 0) return "zh";
    if (q.indexOf("ko") === 0) return "ko";
    if (q.indexOf("ja") === 0) return "ja";
    if (q.indexOf("es") === 0) return "es";
    if (q.indexOf("en") === 0) return "en";
    return null;
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = normalizeLang(params.get("lang"));
      if (fromUrl) return fromUrl;
    } catch (e) { /* ignore */ }

    try {
      var saved = normalizeLang(window.localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (e) { /* storage may be disabled */ }

    var navLangs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    for (var i = 0; i < navLangs.length; i++) {
      var n = normalizeLang(navLangs[i]);
      if (n) return n;
    }
    return DEFAULT_LANG;
  }

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N[DEFAULT_LANG] || {};
    var fallback = I18N[DEFAULT_LANG] || {};
    var str = dict[key];
    if (str == null) str = fallback[key];
    if (str == null) str = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
      });
    }
    return str;
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function localized(obj, lang) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj[DEFAULT_LANG] || obj.en || "";
  }

  /* ------------------------------------------------------------------ */
  /* Static text                                                         */
  /* ------------------------------------------------------------------ */
  function translateStatic() {
    document.title = t("meta.title");

    var md = $('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.description"));
    var ogt = $('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", t("meta.title"));
    var ogd = $('meta[property="og:description"]');
    if (ogd) ogd.setAttribute("content", t("meta.description"));
    var twt = $('meta[name="twitter:title"]');
    if (twt) twt.setAttribute("content", t("meta.title"));
    var twd = $('meta[name="twitter:description"]');
    if (twd) twd.setAttribute("content", t("meta.description"));

    $all("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    $all("[data-i18n-alt]").forEach(function (el) {
      el.setAttribute("alt", t(el.getAttribute("data-i18n-alt")));
    });
    $all("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });

    var langMeta = LANGS.filter(function (l) { return l.code === state.lang; })[0];
    document.documentElement.lang = langMeta ? langMeta.htmlLang : "en";
  }

  /* ------------------------------------------------------------------ */
  /* Language switcher                                                   */
  /* ------------------------------------------------------------------ */
  function buildLangSwitch() {
    if (!els.langSwitch) return;
    els.langSwitch.innerHTML = "";
    LANGS.forEach(function (lang, index) {
      if (index > 0) {
        var sep = document.createElement("span");
        sep.className = "lang-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "|";
        els.langSwitch.appendChild(sep);
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-lang", lang.code);
      btn.setAttribute("lang", lang.htmlLang);
      btn.textContent = lang.label;
      btn.addEventListener("click", function () { setLang(lang.code, true); });
      els.langSwitch.appendChild(btn);
    });
    updateLangSwitch();
  }

  function updateLangSwitch() {
    if (!els.langSwitch) return;
    var buttons = els.langSwitch.querySelectorAll("button[data-lang]");
    Array.prototype.forEach.call(buttons, function (btn) {
      var active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    var langMeta = LANGS.filter(function (l) { return l.code === state.lang; })[0];
    els.langSwitch.setAttribute("aria-label", t("lang.aria"));
    if (langMeta) els.langSwitch.setAttribute("data-current", langMeta.code);
  }

  function updateUrl(lang) {
    try {
      var url = new URL(window.location.href);
      if (lang === DEFAULT_LANG) url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      var search = url.searchParams.toString();
      var next = url.pathname + (search ? "?" + search : "") + url.hash;
      window.history.replaceState(null, "", next);
    } catch (e) { /* ignore */ }
  }

  function setLang(code, writeUrl) {
    var next = normalizeLang(code) || DEFAULT_LANG;
    state.lang = next;
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* ignore */ }
    if (writeUrl) updateUrl(next);
    translateStatic();
    updateLangSwitch();
    renderStats();
    renderProducts();
  }

  /* ------------------------------------------------------------------ */
  /* Stats                                                               */
  /* ------------------------------------------------------------------ */
  function renderStats() {
    var total = state.products.length;
    var freeCount = state.products.filter(function (p) { return p.free || p.price === 0; }).length;
    var pEl = $('[data-stat="products"]');
    var fEl = $('[data-stat="free"]');
    if (pEl) pEl.textContent = t("stats.products", { n: total });
    if (fEl) fEl.textContent = t("stats.free", { n: freeCount });
  }

  /* ------------------------------------------------------------------ */
  /* Filters & catalogue                                                 */
  /* ------------------------------------------------------------------ */
  function matches(product, filter) {
    if (filter === "all") return true;
    return Array.isArray(product.filters) && product.filters.indexOf(filter) >= 0;
  }

  function renderFilterCounts() {
    $all("#filters .filter").forEach(function (btn) {
      var filter = btn.getAttribute("data-filter");
      var countEl = btn.querySelector(".count");
      if (!countEl) return;
      var count = state.products.filter(function (p) { return matches(p, filter); }).length;
      countEl.textContent = state.loaded ? String(count) : "";
      countEl.hidden = !state.loaded;
    });
  }

  function renderProducts() {
    if (!els.grid) return;
    var lang = state.lang;
    var products = state.products;

    if (!state.loaded) {
      els.grid.innerHTML = "";
      if (els.empty) els.empty.hidden = true;
      if (els.count) els.count.textContent = "";
      return;
    }

    var visibleCount = 0;

    els.grid.innerHTML = products.map(function (p) {
      var isFree = !!p.free || p.price === 0;
      var desc = localized(p.desc, lang);
      var age = localized(p.age, lang);
      var genre = localized(p.genre, lang);
      var alt = localized(p.alt, lang) || p.title;
      var pagesText = p.pages === 1 ? t("card.pageOne") : t("card.pages", { n: p.pages });
      var priceText = p.priceLabel || (isFree ? "$0" : ("$" + Number(p.price).toFixed(2)));
      var btnText = isFree ? t("card.download") : t("card.buy");
      var visible = matches(p, state.filter);
      if (visible) visibleCount++;
      var filters = Array.isArray(p.filters) ? p.filters.join(" ") : "";

      return (
        '<article class="product-card" data-id="' + escapeHTML(p.id) + '" data-filters="' + escapeHTML(filters) + '"' +
        (visible ? "" : " hidden") + ">" +
          '<div class="product-media' + (p.fit === "contain" ? " fit-contain" : "") + '">' +
            '<img src="' + escapeHTML(p.image) + '" alt="' + escapeHTML(alt) + '" width="720" height="720" loading="lazy" decoding="async">' +
            (isFree ? '<span class="product-flag">' + escapeHTML(t("card.free")) + "</span>" : "") +
          "</div>" +
          '<div class="product-body">' +
            '<div class="badges">' +
              '<span class="badge badge-age">' + escapeHTML(age) + "</span>" +
              '<span class="badge badge-level">' + escapeHTML(localized(p.level, lang)) + "</span>" +
              '<span class="badge badge-genre">' + escapeHTML(genre) + "</span>" +
            "</div>" +
            '<h3 class="product-title">' + escapeHTML(p.title) + "</h3>" +
            '<p class="product-desc">' + escapeHTML(desc) + "</p>" +
            '<span class="product-meta">' + escapeHTML(pagesText) + "</span>" +
            '<div class="product-foot">' +
              '<span class="product-price' + (isFree ? " is-free" : "") + '">' + escapeHTML(priceText) + "</span>" +
              '<a class="product-btn' + (isFree ? " is-free" : "") + '" href="' + escapeHTML(p.url) + '" target="_blank" rel="noopener noreferrer">' +
                escapeHTML(btnText) + ' <span aria-hidden="true">→</span>' +
              "</a>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    if (els.count) {
      els.count.textContent = t("catalog.count", { shown: visibleCount, total: products.length });
    }
    if (els.empty) {
      els.empty.hidden = visibleCount > 0 || products.length === 0;
      els.empty.textContent = t("catalog.empty");
    }
    renderFilterCounts();
    updateFilterButtons();
  }

  function updateFilterButtons() {
    $all("#filters .filter").forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === state.filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setFilter(filter) {
    state.filter = filter || "all";
    updateFilterButtons();
    if (!els.grid) return;
    var cards = els.grid.querySelectorAll(".product-card");
    var shown = 0;
    Array.prototype.forEach.call(cards, function (card) {
      var list = (card.getAttribute("data-filters") || "").split(/\s+/).filter(Boolean);
      var visible = state.filter === "all" || list.indexOf(state.filter) >= 0;
      card.hidden = !visible;
      if (visible) shown++;
    });
    if (els.count) {
      els.count.textContent = t("catalog.count", { shown: shown, total: state.products.length });
    }
    if (els.empty) els.empty.hidden = shown > 0 || state.products.length === 0;
  }

  function bindFilters() {
    $all("#filters .filter").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setFilter(btn.getAttribute("data-filter"));
      });
    });

    if (els.ctaFree) {
      els.ctaFree.addEventListener("click", function () {
        setFilter("free");
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Data                                                                */
  /* ------------------------------------------------------------------ */
  function loadProducts() {
    return fetch("products.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        state.products = Array.isArray(data) ? data : (Array.isArray(data.products) ? data.products : []);
        state.loaded = true;
      })
      .catch(function (err) {
        if (window.console) console.error("Rubipu: could not load products.json", err);
        state.products = [];
        state.loaded = true;
        state.loadError = true;
      })
      .then(function () {
        renderStats();
        renderProducts();
        if (state.loadError && els.empty) {
          els.empty.hidden = false;
          els.empty.textContent = t("catalog.empty");
        }
      });
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    els = {
      langSwitch: $("#langSwitch"),
      grid: $("#productGrid"),
      empty: $("#catalogEmpty"),
      count: $("#catalogCount"),
      ctaFree: $("#ctaFree")
    };

    state.lang = detectInitialLang();
    buildLangSwitch();
    translateStatic();
    renderStats();
    bindFilters();
    renderProducts();
    loadProducts();

    window.addEventListener("popstate", function () {
      var params = new URLSearchParams(window.location.search);
      var lang = normalizeLang(params.get("lang")) || DEFAULT_LANG;
      setLang(lang, false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
