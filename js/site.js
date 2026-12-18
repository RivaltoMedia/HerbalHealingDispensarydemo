(function () {
  "use strict";
  var T = window.HH;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  /* ---------- Age gate ---------- */
  var AGE_KEY = "hh-age-ok";
  function ageOk() { try { return localStorage.getItem(AGE_KEY) === "1"; } catch (e) { return false; } }
  function initAgeGate() {
    var gate = $("#age-gate");
    if (!gate) return;
    if (ageOk()) { gate.remove(); return; }
    document.documentElement.classList.add("gated");
    if (gate.showModal) gate.showModal(); else gate.setAttribute("open", "");
    /* Escape must not dismiss the gate. Newer Chrome can close a modal on
       Escape even when "cancel" is prevented, so reopen it if that happens. */
    var accepted = false;
    gate.addEventListener("cancel", function (e) { e.preventDefault(); });
    gate.addEventListener("keydown", function (e) { if (e.key === "Escape") e.preventDefault(); });
    gate.addEventListener("close", function () {
      if (!accepted && gate.isConnected && gate.showModal) gate.showModal();
    });
    $("[data-age-yes]", gate).addEventListener("click", function () {
      accepted = true;
      try { localStorage.setItem(AGE_KEY, "1"); } catch (e) {}
      document.documentElement.classList.remove("gated");
      gate.classList.add("leaving");
      setTimeout(function () { if (gate.close) gate.close(); gate.remove(); }, 260);
    });
    $("[data-age-no]", gate).addEventListener("click", function () {
      $(".gate-ask", gate).hidden = true;
      var no = $(".gate-no", gate); no.hidden = false; no.focus();
    });
  }

  /* ---------- Time in Pueblo West ---------- */
  function nowLocal() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: T.timeZone, weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
    var h = parseInt(o.hour, 10) % 24;
    return { day: day, mins: h * 60 + parseInt(o.minute, 10) };
  }
  function fmt(h) {
    var ap = h >= 12 ? "pm" : "am";
    var hh = h % 12 === 0 ? 12 : h % 12;
    return hh + ap;
  }
  function range(d) { var r = T.hours[d]; return r ? fmt(r[0]) + " to " + fmt(r[1]) : "Closed"; }
  function status() {
    var n = nowLocal(), r = T.hours[n.day];
    if (r && n.mins >= r[0] * 60 && n.mins < r[1] * 60) {
      var left = r[1] * 60 - n.mins;
      return { open: true, text: left <= 60 ? "Open now, closing soon at " + fmt(r[1]) : "Open now until " + fmt(r[1]) };
    }
    if (r && n.mins < r[0] * 60) return { open: false, text: "Closed now, opens today at " + fmt(r[0]) };
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7;
      if (T.hours[d]) return { open: false, text: "Closed now, opens " + (i === 1 ? "tomorrow" : DAYS[d]) + " at " + fmt(T.hours[d][0]) };
    }
    return { open: false, text: "Closed" };
  }
  function renderStatus() {
    var s = status();
    $$("[data-status]").forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle("is-open", s.open);
      el.classList.toggle("is-closed", !s.open);
    });
    var n = nowLocal();
    $$("[data-today]").forEach(function (el) { el.textContent = range(n.day); });
    $$("[data-hours]").forEach(function (tbody) {
      tbody.textContent = "";
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
        var tr = document.createElement("tr");
        if (d === n.day) { tr.className = "today"; tr.setAttribute("aria-current", "date"); }
        var th = document.createElement("th"); th.scope = "row"; th.textContent = DAYS[d];
        var td = document.createElement("td"); td.textContent = range(d);
        if (d === n.day) { var t = document.createElement("span"); t.className = "today-tag"; t.textContent = "Today"; th.appendChild(t); }
        tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr);
      });
    });
  }

  /* ---------- Links from config ---------- */
  function wire() {
    $$("[data-phone]").forEach(function (a) { a.href = T.phoneHref; if (!a.textContent.trim()) a.textContent = T.phone; });
    $$("[data-email]").forEach(function (a) { a.href = "mailto:" + T.email; if (!a.textContent.trim()) a.textContent = T.email; });
    $$("[data-map-google]").forEach(function (a) { a.href = T.maps.google; });
    $$("[data-map-apple]").forEach(function (a) { a.href = T.maps.apple; });
    $$("[data-instagram]").forEach(function (a) { a.href = T.instagram; });
    $$("[data-menu-link]").forEach(function (a) { a.href = T.menuUrl; a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-reviews-link]").forEach(function (a) { a.href = T.reviewsUrl; a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-cutoff]").forEach(function (el) { el.textContent = T.orderCutoff; });
    /* Highlight today's daily deal (Colorado time). */
    var today = nowLocal().day;
    $$("[data-deal-day]").forEach(function (el) {
      var on = Number(el.getAttribute("data-deal-day")) === today;
      el.classList.toggle("is-today", on);
      if (on) el.setAttribute("aria-current", "date");
    });
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- Mobile nav ---------- */
  function initNav() {
    var btn = $(".nav-toggle"), nav = $("#site-nav");
    if (!btn || !nav) return;
    function set(open) {
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
      document.body.classList.toggle("nav-open", open);
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); }
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
  }

  /* ---------- Menu page chips: highlight current category ---------- */
  function initChips() {
    var chips = $$(".chip-row a");
    if (!chips.length || !("IntersectionObserver" in window)) return;
    var map = {};
    chips.forEach(function (c) { map[c.getAttribute("href").slice(1)] = c; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          chips.forEach(function (c) { c.removeAttribute("aria-current"); });
          map[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(function (e) { e.classList.add("in"); }); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  function init() {
    initAgeGate(); wire(); renderStatus(); initNav(); initChips(); initReveal();
    setInterval(renderStatus, 60000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
