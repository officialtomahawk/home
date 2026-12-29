(function () {
  "use strict";
  var shows = (window.TOMAHAWK && window.TOMAHAWK.shows) || [];
  var list = document.getElementById("archive-list");
  var search = document.getElementById("archive-search");
  var yearSelect = document.getElementById("archive-year");
  var sortSelect = document.getElementById("archive-sort");
  var empty = document.getElementById("archive-empty");
  function berlinTodayISO() {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    var values = {}; parts.forEach(function (p) { if (p.type !== "literal") values[p.type] = p.value; });
    return values.year + "-" + values.month + "-" + values.day;
  }
  function esc(value) { return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function idOf(show) { return show.id || show.date; }
  function titleOf(show) { return show.title || "TOMAHAWK LIVE"; }
  function locationOf(show) { return [show.city, show.country === "Austria" ? "Österreich" : show.country, show.region].filter(Boolean).join(" · "); }
  function getPast() { var today = berlinTodayISO(); return shows.filter(function (s) { return s.date && s.date < today; }); }
  function buildYearFilter() {
    if (!yearSelect) return;
    var selected = yearSelect.value || "all";
    var years = Array.from(new Set(getPast().map(function (s) { return s.date.slice(0, 4); }))).sort().reverse();
    yearSelect.innerHTML = '<option value="all">ALL YEARS</option>' + years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join("");
    if (years.indexOf(selected) !== -1) yearSelect.value = selected;
  }
  function render() {
    if (!list) return;
    buildYearFilter();
    var query = (search && search.value || "").trim().toLowerCase();
    var year = yearSelect ? yearSelect.value : "all";
    var items = getPast().filter(function (s) {
      var haystack = [titleOf(s), s.city, s.country, s.region, s.venue, s.type].join(" ").toLowerCase();
      return (!query || haystack.indexOf(query) !== -1) && (year === "all" || s.date.slice(0, 4) === year);
    });
    items.sort(function (a, b) { return sortSelect && sortSelect.value === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date); });
    var total = getPast().length;
    var counter = document.getElementById("archive-total"); if (counter) counter.textContent = total + (total === 1 ? " SHOW ARCHIVED" : " SHOWS ARCHIVED");
    if (empty) empty.hidden = items.length > 0;
    list.innerHTML = items.map(function (show) {
      var d = new Date(show.date + "T12:00:00");
      var day = d.toLocaleDateString("de-DE", { day: "2-digit" });
      var mon = d.toLocaleDateString("de-DE", { month: "short" }).replace(".", "").toUpperCase();
      var full = d.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
      var tag = show.private ? "PRIVATE SHOW" : "PUBLIC SHOW";
      return '<article class="archive-show-row"><div class="archive-date"><strong>' + day + '</strong><span>' + mon + '</span></div><div class="archive-show-main"><small>' + esc(full.toUpperCase()) + '</small><h3>' + esc(titleOf(show)) + '</h3><p>' + esc(locationOf(show)) + (show.venue ? ' · ' + esc(show.venue) : '') + '</p></div><a class="archive-show-tag" href="event.html?id=' + encodeURIComponent(idOf(show)) + '">' + tag + ' ↗</a></article>';
    }).join("");
  }
  if (search) search.addEventListener("input", render);
  if (yearSelect) yearSelect.addEventListener("change", render);
  if (sortSelect) sortSelect.addEventListener("change", render);
  var footerYear = document.getElementById("archive-footer-year"); if (footerYear) footerYear.textContent = new Date().getFullYear();
  render();
  window.setInterval(render, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) render(); });
})();
