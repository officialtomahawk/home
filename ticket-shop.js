(function () {
  "use strict";

  /* TicketDesk is a standalone public-event catalogue. It never reads TOMAHAWK's
     artist data, private show list or past-events archive. */
  var allEvents = Array.isArray(window.TICKETDESK_EVENTS) ? window.TICKETDESK_EVENTS : [];
  var events = allEvents.filter(function (event) {
    return event && event.published !== false && event.visibility === "public" && !event.private && !event.cancelled;
  });
  var byId = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(window.location.search);
  var wanted = params.get("event");
  /* Keep older TOMAHAWK show links working when their public show ID differs
     from TicketDesk's catalogue ID. Canonicalize the URL after resolving it. */
  var EVENT_ID_ALIASES = {
    "kleinwalsertal-2026-12-31": "kleinwalsertal-new-years-eve-2026"
  };
  /* Ticket sales are currently unavailable. Remove obsolete local checkout data
     from earlier site versions so old simulated orders cannot remain visible. */
  try {
    ["ticketdesk.cart.v3", "ticketdesk.demoOrders.v1", "ticketdesk.demoTickets.v1",
     "ticketdesk.orders.v1", "ticketdesk.tickets.v1", "ticketdesk.checkout.v1"].forEach(function (key) {
      localStorage.removeItem(key);
    });
  } catch (error) {}
  var KEYS = {
    saved: "ticketdesk.saved.v3",
    recent: "ticketdesk.recent.v3",
    searches: "ticketdesk.searches.v3",
    reminders: "ticketdesk.reminders.v3",
    theme: "ticketdesk.theme.v3"
  };

  function read(key, fallback) {
    try { var value = JSON.parse(localStorage.getItem(key)); return value == null ? fallback : value; }
    catch (error) { return fallback; }
  }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) {} }
  function safeText(value) { return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]; }); }
  function parseDate(iso) { return new Date(String(iso) + "T12:00:00Z"); }
  function isoToday(timeZone) {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: timeZone || "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    var values = {};
    parts.forEach(function (part) { if (part.type !== "literal") values[part.type] = part.value; });
    return values.year + "-" + values.month + "-" + values.day;
  }
  function isPast(event) { return !!event.date && event.date < isoToday(event.timeZone); }
  function isUpcoming(event) { return !!event.date && event.date >= isoToday(event.timeZone) && !event.cancelled; }
  function visibleEvents() { return events.filter(isUpcoming).sort(function (a, b) { return a.date.localeCompare(b.date); }); }
  function eventById(id) {
    var canonicalId = EVENT_ID_ALIASES[id] || id;
    return events.find(function (event) { return event.id === canonicalId; }) || null;
  }
  function formatDate(iso, options) {
    return new Intl.DateTimeFormat("de-DE", Object.assign({ day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }, options || {})).format(parseDate(iso));
  }
  function dayParts(iso) {
    var date = parseDate(iso);
    return { day: new Intl.DateTimeFormat("de-DE", { day: "2-digit", timeZone: "UTC" }).format(date), month: new Intl.DateTimeFormat("de-DE", { month: "short", timeZone: "UTC" }).format(date).replace(".", "").toUpperCase(), weekday: new Intl.DateTimeFormat("de-DE", { weekday: "short", timeZone: "UTC" }).format(date).toUpperCase(), year: date.getUTCFullYear() };
  }
  function location(event) { return [event.city, event.region, event.country].filter(Boolean).join(", "); }
  function title(event) { return event.title || "Live Event"; }
  /* Purchase is intentionally disabled across TicketDesk. Sold-out events remain
     discoverable, but never expose an active checkout. */
  function hasTickets(event) { return false; }
  function statusLabel(event) {
    if (event && event.status === "sold-out") return "SOLD OUT";
    return "TICKETS NICHT VERFÜGBAR";
  }
  function toast(message) {
    var el = byId("td-toast"); if (!el) return;
    el.textContent = message; el.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  var saved = read(KEYS.saved, []);
  var recent = read(KEYS.recent, []);
  var searches = read(KEYS.searches, []);
  var reminders = read(KEYS.reminders, []);
  if (!Array.isArray(saved)) saved = [];
  if (!Array.isArray(recent)) recent = [];
  if (!Array.isArray(searches)) searches = [];
  if (!Array.isArray(reminders)) reminders = [];
  saved = saved.filter(function (id) { return !!eventById(id) && isUpcoming(eventById(id)); });
  recent = recent.filter(function (id) { return !!eventById(id) && isUpcoming(eventById(id)); }).slice(0, 8);
  var compareIds = [];
  var activeFilter = "all";
  var currentEvent = null;
  var drawerTab = "saved";
  var currentView = "grid";

  function persistAll() {
    write(KEYS.saved, saved); write(KEYS.recent, recent); write(KEYS.searches, searches); write(KEYS.reminders, reminders);
    updateCounts();
  }
  function isSaved(id) { return saved.indexOf(id) !== -1; }
  function isReminder(id) { return reminders.indexOf(id) !== -1; }
  function updateCounts() {
    [["saved-count", saved.length], ["drawer-saved-count", saved.length], ["drawer-recent-count", recent.length], ["owned-ticket-count", 0], ["owned-ticket-count-drawer", 0]].forEach(function (pair) { if (byId(pair[0])) byId(pair[0]).textContent = pair[1]; });
    if (byId("upcoming-count")) byId("upcoming-count").textContent = visibleEvents().length;
  }
  function toggleSaved(id) {
    if (isSaved(id)) saved = saved.filter(function (item) { return item !== id; });
    else saved.unshift(id);
    persistAll(); renderEvents(); renderDrawer();
    if (currentEvent && currentEvent.id === id && byId("detail-save")) byId("detail-save").textContent = isSaved(id) ? "♥ Gespeichert" : "♡ Merken";
    toast(isSaved(id) ? "Event in deiner Merkliste gespeichert." : "Event aus der Merkliste entfernt.");
  }
  function rememberViewed(id) {
    recent = [id].concat(recent.filter(function (savedId) { return savedId !== id; })).slice(0, 8);
    persistAll();
  }
  function recordSearch(term) {
    var value = String(term || "").trim();
    if (!value) return;
    searches = [value].concat(searches.filter(function (item) { return item.toLowerCase() !== value.toLowerCase(); })).slice(0, 6);
    persistAll(); renderSearchHistory();
  }

  var searchInput = byId("event-search");
  var filterSearch = byId("filter-search");
  var grid = byId("ticket-event-grid");
  function fillSelect(select, values) {
    if (!select) return;
    values.filter(Boolean).sort().forEach(function (value) {
      var option = document.createElement("option"); option.value = value; option.textContent = value; select.appendChild(option);
    });
  }
  fillSelect(byId("country-filter"), Array.from(new Set(visibleEvents().map(function (event) { return event.country; }))));
  fillSelect(byId("category-filter"), Array.from(new Set(visibleEvents().map(function (event) { return event.category; }))));
  function activeQuery() { return String((filterSearch && filterSearch.value) || (searchInput && searchInput.value) || "").trim().toLowerCase(); }
  function dateWithinRange(event) {
    var range = byId("date-range") ? byId("date-range").value : "all";
    if (range === "all") return true;
    var days = Math.ceil((parseDate(event.date).getTime() - parseDate(isoToday(event.timeZone)).getTime()) / 86400000);
    return days >= 0 && days <= Number(range);
  }
  function filteredEvents() {
    var query = activeQuery();
    var country = byId("country-filter") ? byId("country-filter").value : "all";
    var category = byId("category-filter") ? byId("category-filter").value : "all";
    var result = visibleEvents().filter(function (event) {
      var searchHaystack = [event.title, event.subtitle, event.city, event.region, event.country, event.venue, event.category, event.organizer, (event.tags || []).join(" ")].join(" ").toLowerCase();
      if (query && searchHaystack.indexOf(query) === -1) return false;
      if (country !== "all" && event.country !== country) return false;
      if (category !== "all" && event.category !== category) return false;
      if (!dateWithinRange(event)) return false;
      if (activeFilter === "on-sale" && !hasTickets(event)) return false;
      if (activeFilter === "coming-soon" && (hasTickets(event) || event.status === "sold-out")) return false;
      if (activeFilter === "sold-out" && event.status !== "sold-out") return false;
      if (activeFilter === "saved" && !isSaved(event.id)) return false;
      return true;
    });
    var sort = byId("event-sort") ? byId("event-sort").value : "date-asc";
    result.sort(function (a, b) {
      if (sort === "date-desc") return b.date.localeCompare(a.date);
      if (sort === "city") return String(a.city || "").localeCompare(String(b.city || ""));
      return a.date.localeCompare(b.date);
    });
    return result;
  }
  function renderEvents() {
    if (!grid) return;
    var list = filteredEvents();
    grid.classList.toggle("list-view", currentView === "list");
    if (byId("result-count")) byId("result-count").textContent = list.length;
    if (byId("result-label")) byId("result-label").textContent = activeFilter === "saved" ? "Deine gespeicherten öffentlichen Events" : activeFilter === "sold-out" ? "Ausverkaufte öffentliche Events" : activeQuery() ? "Suchergebnisse" : "Alle kommenden öffentlichen Events";
    if (byId("active-filters")) {
      var summary = [];
      if (activeQuery()) summary.push("Suche: " + activeQuery());
      if (byId("date-range") && byId("date-range").value !== "all") summary.push("Nächste " + byId("date-range").value + " Tage");
      if (byId("country-filter") && byId("country-filter").value !== "all") summary.push(byId("country-filter").value);
      if (byId("category-filter") && byId("category-filter").value !== "all") summary.push(byId("category-filter").value);
      if (summary.length) byId("active-filters").textContent = summary.join(" · ");
      else byId("active-filters").textContent = "Alle öffentlichen Events";
    }
    if (byId("ticket-empty")) byId("ticket-empty").hidden = list.length > 0;
    grid.innerHTML = list.map(function (event, index) {
      var parts = dayParts(event.date);
      var detailHref = "tickets.html?event=" + encodeURIComponent(event.id);
      var ticketState = event.status === "sold-out" ? "sold-out" : (hasTickets(event) ? "available" : "soon");
      return '<article class="td-event-card" data-event-card="' + safeText(event.id) + '">' +
        '<a class="td-card-main" href="' + detailHref + '" data-view-event="' + safeText(event.id) + '">' +
          '<div class="td-card-top"><span class="td-card-category">' + safeText(event.category || "LIVE EVENT") + '</span><span class="td-card-status ' + ticketState + '">' + safeText(statusLabel(event)) + '</span></div>' +
          '<div class="td-card-date"><strong>' + parts.day + '</strong><span><b>' + parts.month + ' · ' + parts.year + '</b><small>' + parts.weekday + '</small></span></div>' +
          '<h3>' + safeText(title(event)) + '</h3><p class="td-card-subtitle">' + safeText(event.subtitle || event.description || "") + '</p>' +
          '<div class="td-card-location"><span aria-hidden="true">⌖</span><span>' + safeText(location(event)) + (event.venue && event.venue.indexOf("wird bekannt") === -1 ? " · " + safeText(event.venue) : "") + '</span></div>' +
        '</a><div class="td-card-footer"><span class="td-card-organizer">' + safeText(event.organizer || "VERANSTALTER") + '</span><div class="td-card-actions">' +
          '<button class="td-card-save ' + (isSaved(event.id) ? "saved" : "") + '" type="button" data-save="' + safeText(event.id) + '" aria-label="' + (isSaved(event.id) ? "Aus Merkliste entfernen" : "Event merken") + '" aria-pressed="' + isSaved(event.id) + '">' + (isSaved(event.id) ? "♥" : "♡") + '</button>' +
          '<label class="td-compare-check" title="Mit anderem Event vergleichen"><input type="checkbox" data-compare="' + safeText(event.id) + '" ' + (compareIds.indexOf(event.id) >= 0 ? "checked" : "") + '> <span>Vergleichen</span></label>' +
          '<button class="td-card-detail" type="button" data-view-event="' + safeText(event.id) + '">DETAILS ↗</button></div></div></article>';
    }).join("");
    updateCompareDock();
  }
  function renderSearchHistory() {
    var wrap = byId("recent-searches"), list = byId("recent-search-list"), datalist = byId("search-suggestions");
    if (wrap) wrap.hidden = searches.length === 0;
    if (list) list.innerHTML = searches.map(function (term) { return '<button class="td-search-term" type="button" data-search-term="' + safeText(term) + '">' + safeText(term) + '</button>'; }).join("");
    if (datalist) datalist.innerHTML = searches.map(function (term) { return '<option value="' + safeText(term) + '"></option>'; }).join("");
  }
  function setSearch(value, shouldRecord) {
    if (searchInput) searchInput.value = value;
    if (filterSearch) filterSearch.value = value;
    if (byId("search-clear")) byId("search-clear").hidden = !value;
    renderEvents();
    if (shouldRecord) recordSearch(value);
  }
  if (searchInput) searchInput.addEventListener("input", function () { setSearch(searchInput.value, false); });
  if (filterSearch) filterSearch.addEventListener("input", function () { if (searchInput) searchInput.value = filterSearch.value; if (byId("search-clear")) byId("search-clear").hidden = !filterSearch.value; renderEvents(); });
  if (byId("search-clear")) byId("search-clear").addEventListener("click", function () { setSearch("", false); searchInput.focus(); });
  if (byId("event-search-form")) byId("event-search-form").addEventListener("submit", function (event) { event.preventDefault(); setSearch(searchInput ? searchInput.value : "", true); byId("events").scrollIntoView({ behavior: "smooth" }); });
  ["date-range", "country-filter", "category-filter", "event-sort"].forEach(function (id) { if (byId(id)) byId(id).addEventListener("change", renderEvents); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-filter]"), function (button) {
    button.addEventListener("click", function () { activeFilter = button.getAttribute("data-filter"); document.querySelectorAll("[data-filter]").forEach(function (other) { other.classList.toggle("active", other === button); }); renderEvents(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-view]"), function (button) {
    button.addEventListener("click", function () { currentView = button.dataset.view; document.querySelectorAll("[data-view]").forEach(function (other) { other.classList.toggle("active", other === button); other.setAttribute("aria-pressed", String(other === button)); }); renderEvents(); });
  });
  function resetFilters() {
    activeFilter = "all"; setSearch("", false);
    ["date-range", "country-filter", "category-filter", "event-sort"].forEach(function (id) { if (byId(id)) byId(id).value = "all"; });
    if (byId("event-sort")) byId("event-sort").value = "date-asc";
    document.querySelectorAll("[data-filter]").forEach(function (button) { button.classList.toggle("active", button.dataset.filter === "all"); });
    renderEvents();
  }
  ["reset-filters", "empty-reset"].forEach(function (id) { if (byId(id)) byId(id).addEventListener("click", resetFilters); });
  if (byId("clear-search-history")) byId("clear-search-history").addEventListener("click", function () { searches = []; persistAll(); renderSearchHistory(); });
  if (byId("recent-search-list")) byId("recent-search-list").addEventListener("click", function (event) { var button = event.target.closest("[data-search-term]"); if (button) { setSearch(button.dataset.searchTerm, false); byId("events").scrollIntoView({ behavior: "smooth" }); } });

  /* Event cards: save, compare, and details. */
  if (grid) grid.addEventListener("click", function (event) {
    var saveButton = event.target.closest("[data-save]");
    var detailButton = event.target.closest("[data-view-event]");
    if (saveButton) { event.preventDefault(); event.stopPropagation(); toggleSaved(saveButton.dataset.save); return; }
    if (detailButton) { event.preventDefault(); openDetail(detailButton.dataset.viewEvent, true); }
  });
  if (grid) grid.addEventListener("change", function (event) {
    var checkbox = event.target.closest("[data-compare]");
    if (!checkbox) return;
    var id = checkbox.dataset.compare;
    if (checkbox.checked) {
      if (compareIds.length >= 3) { checkbox.checked = false; toast("Du kannst maximal drei Events vergleichen."); return; }
      if (compareIds.indexOf(id) < 0) compareIds.push(id);
    } else compareIds = compareIds.filter(function (item) { return item !== id; });
    updateCompareDock();
  });

  /* Side-by-side comparison (maximum three public upcoming events). */
  function updateCompareDock() {
    var dock = byId("compare-dock"); if (!dock) return;
    dock.hidden = compareIds.length === 0;
    if (byId("compare-count")) byId("compare-count").textContent = compareIds.length;
  }
  if (byId("compare-clear")) byId("compare-clear").addEventListener("click", function () { compareIds = []; renderEvents(); });
  if (byId("compare-open")) byId("compare-open").addEventListener("click", function () {
    var selected = compareIds.map(eventById).filter(function (event) { return event && isUpcoming(event); });
    if (selected.length < 2) { toast("Wähle mindestens zwei Events zum Vergleichen."); return; }
    byId("compare-content").innerHTML = selected.map(function (event) {
      return '<article class="td-compare-card"><span class="td-card-category">' + safeText(event.category || "LIVE") + '</span><h3>' + safeText(title(event)) + '</h3><p>' + safeText(formatDate(event.date)) + '<br>' + safeText(location(event)) + '<br>' + safeText(event.venue || "Venue folgt") + '</p><b>' + safeText(statusLabel(event)) + '</b></article>';
    }).join("");
    byId("compare-dialog").showModal();
  });
  document.querySelectorAll("[data-close-dialog]").forEach(function (button) { button.addEventListener("click", function () { var dialog = byId(button.dataset.closeDialog); if (dialog) dialog.close(); }); });

  /* Detail page / SPA-style navigation while preserving direct links. */
  var main = byId("td-main"), detailMain = byId("td-detail-main");
  function addToRecentlyViewed(event) { rememberViewed(event.id); }
  function renderDetail(event) {
    currentEvent = event;
    if (main) main.hidden = true;
    if (detailMain) detailMain.hidden = false;
    document.title = "TicketDesk — " + title(event);
    var parts = dayParts(event.date);
    if (byId("detail-breadcrumb")) byId("detail-breadcrumb").textContent = "EVENT / " + title(event).toUpperCase();
    if (byId("detail-status")) {
      byId("detail-status").textContent = statusLabel(event);
      byId("detail-status").classList.toggle("is-sold-out", event.status === "sold-out");
    }
    if (byId("detail-category")) byId("detail-category").textContent = event.category || "LIVE EVENT";
    if (byId("detail-title")) byId("detail-title").textContent = title(event);
    if (byId("detail-subtitle")) byId("detail-subtitle").textContent = event.subtitle || "";
    if (byId("detail-description")) byId("detail-description").textContent = event.description || "Weitere bestätigte Informationen werden ergänzt, sobald sie vorliegen.";
    if (byId("detail-facts")) {
      var facts = [
        ["DATUM", formatDate(event.date)],
        ["EINLASS", event.doorsTime ? "Ab " + event.doorsTime + " Uhr" : (event.time || "Noch nicht bekannt")],
        ["ENDE", event.endTime ? event.endTime + " Uhr · " + (event.endDate ? formatDate(event.endDate) : "Folgetag") : "Noch nicht bekannt"],
        ["ORT", location(event)],
        [event.venueStatus ? "VENUE-VORSCHLAG" : "VENUE", event.venue || "Noch nicht bekannt"]
      ];
      byId("detail-facts").innerHTML = facts.map(function (fact) { return '<div class="td-detail-fact"><small>' + safeText(fact[0]) + '</small><strong>' + safeText(fact[1]) + '</strong></div>'; }).join("");
    }
    if (byId("detail-meta")) byId("detail-meta").innerHTML = (event.tags || []).map(function (tag) { return '<span class="td-meta-tag">' + safeText(tag) + '</span>'; }).join("");
    if (byId("detail-lineup")) {
      var preActs = Array.isArray(event.preActs) ? event.preActs : [];
      if (preActs.length || event.headlineAct) {
        byId("detail-lineup").hidden = false;
        byId("detail-lineup").innerHTML = '<div class="td-lineup-head"><div><span class="td-overline">EVENT SCHEDULE</span><h2>Night <em>program.</em></h2></div><b>' + safeText(event.lineupLabel || "LINE-UP") + '</b></div>' +
          preActs.map(function (act, index) { var meta = [act.role || "Pre-Act", act.style || ""].filter(Boolean).join(" · "); return '<div class="td-lineup-row"><span class="td-lineup-number">0' + (index + 1) + '</span><div><strong>' + safeText(act.name) + '</strong><small>' + safeText(meta) + '</small></div><b>' + safeText(act.time || "Time TBA") + '</b></div>'; }).join("") +
          (event.headlineAct ? '<div class="td-lineup-row td-lineup-headliner"><span class="td-lineup-number">★</span><div><strong>' + safeText(event.headlineAct.name) + '</strong><small>' + safeText(event.headlineAct.role || "Headliner") + '</small></div><b>' + safeText(event.headlineAct.time || "Time TBA") + '</b></div>' : '') +
          (event.lineupNotice ? '<p class="td-lineup-notice">' + safeText(event.lineupNotice) + '</p>' : '');
      } else { byId("detail-lineup").hidden = true; byId("detail-lineup").innerHTML = ""; }
    }
    if (byId("detail-save")) byId("detail-save").textContent = isSaved(event.id) ? "♥ Gespeichert" : "♡ Merken";
    var soldOut = event.status === "sold-out";
    if (byId("ticket-info-title")) byId("ticket-info-title").textContent = soldOut ? "Diese Veranstaltung ist ausverkauft." : "Ticketverkauf derzeit nicht freigeschaltet.";
    if (byId("ticket-info-intro")) byId("ticket-info-intro").textContent = soldOut
      ? "Das Ticketkontingent ist ausgeschöpft. Ein Ticketkauf ist nicht möglich. Du kannst das Event weiterhin speichern, teilen oder in deinen Kalender übernehmen."
      : "Für diese Veranstaltung können aktuell keine Tickets erworben werden. Du kannst das Event speichern, teilen oder in deinen Kalender übernehmen.";
    if (byId("ticket-options")) {
      byId("ticket-options").innerHTML = soldOut
        ? '<div class="td-coming-soon td-sold-out-panel"><span>SOLD OUT</span><h3>Ausverkauft</h3><p>Das Ticketkontingent für diese Veranstaltung ist ausgeschöpft. Es sind keine Tickets verfügbar.</p></div>'
        : '<div class="td-coming-soon"><span>AKTUELL NICHT VERFÜGBAR</span><h3>Kein Ticketverkauf</h3><p>Für dieses Event sind derzeit keine Tickets freigeschaltet.</p></div>';
    }
    if (byId("ticket-note")) byId("ticket-note").textContent = soldOut ? "SOLD OUT · Kein Ticketkauf möglich." : "Der Ticketverkauf ist derzeit nicht freigeschaltet.";
    updateCountdown();
    renderReminderButton();
    addToRecentlyViewed(event);
  }
  function openDetail(id, push) {
    var event = eventById(id);
    if (!event || !isUpcoming(event)) { toast("Dieses Event ist nicht verfügbar."); return; }
    renderDetail(event);
    if (push) history.pushState({ event: id }, "", "tickets.html?event=" + encodeURIComponent(id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function showListing(push) {
    currentEvent = null;
    if (detailMain) detailMain.hidden = true;
    if (main) main.hidden = false;
    document.title = "TicketDesk — Find your next live experience";
    if (push) history.pushState({}, "", "tickets.html");
    renderEvents();
  }
  if (wanted) {
    var requestedEvent = eventById(wanted);
    if (requestedEvent && isUpcoming(requestedEvent)) {
      renderDetail(requestedEvent);
      if (requestedEvent.id !== wanted) {
        history.replaceState({ event: requestedEvent.id }, "", "tickets.html?event=" + encodeURIComponent(requestedEvent.id));
      }
    } else {
      if (main) main.hidden = false;
      if (detailMain) detailMain.hidden = true;
      toast("Dieses Event ist nicht mehr verfügbar.");
    }
  }
  window.addEventListener("popstate", function () {
    var id = new URLSearchParams(window.location.search).get("event");
    if (id) { var event = eventById(id); if (event && isUpcoming(event)) renderDetail(event); else showListing(false); }
    else showListing(false);
  });
  function navigateToSection(sectionId) {
    var target = byId(sectionId); if (!target) return;
    if (main && main.hidden) showListing(true);
    window.setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 40);
  }
  document.querySelectorAll("[data-section-link]").forEach(function (link) {
    link.addEventListener("click", function (event) { event.preventDefault(); navigateToSection(link.dataset.sectionLink); });
  });
  document.querySelectorAll('.td-footer-links a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) { event.preventDefault(); navigateToSection(link.getAttribute("href").slice(1)); });
  });
  document.addEventListener("click", function (event) {
    var back = event.target.closest(".td-detail-topline a");
    if (back) { event.preventDefault(); showListing(true); window.scrollTo({ top: 0, behavior: "smooth" }); }
  });

  if (byId("tickets-open")) byId("tickets-open").addEventListener("click", function () { openDrawer("owned"); });

    /* Calendar, maps, share, print and reminder controls. */
  function downloadCalendar(event) {
    var date = event.date.replace(/-/g, ""), next = new Date(parseDate(event.date).getTime() + 86400000);
    var end = next.getUTCFullYear() + String(next.getUTCMonth() + 1).padStart(2, "0") + String(next.getUTCDate()).padStart(2, "0");
    function escapeICS(value) { return String(value || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); }
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TicketDesk//Live Events//DE", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", "UID:" + encodeURIComponent(event.id) + "@ticketdesk", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), "DTSTART;VALUE=DATE:" + date, "DTEND;VALUE=DATE:" + end, "SUMMARY:" + escapeICS(title(event)), "LOCATION:" + escapeICS(location(event) + (event.venue ? " — " + event.venue : "")), "DESCRIPTION:" + escapeICS(event.description || "TicketDesk event information"), "END:VEVENT", "END:VCALENDAR"];
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob), anchor = document.createElement("a"); anchor.href = url; anchor.download = "ticketdesk-" + event.date + ".ics"; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
    toast("Kalenderdatei wurde erstellt.");
  }
  if (byId("calendar-button")) byId("calendar-button").addEventListener("click", function () { if (currentEvent) downloadCalendar(currentEvent); });
  function eventShareUrl(event) {
    return window.location.origin + window.location.pathname + "?event=" + encodeURIComponent(event.id);
  }
  function copyTextFallback(value) {
    var temp = document.createElement("textarea");
    temp.value = value; temp.setAttribute("readonly", ""); temp.style.position = "fixed"; temp.style.opacity = "0";
    document.body.appendChild(temp); temp.select(); temp.setSelectionRange(0, temp.value.length);
    var ok = false; try { ok = document.execCommand("copy"); } catch (error) {}
    temp.remove(); return ok;
  }
  async function copyShareLink() {
    var field = byId("share-url-field"); if (!field) return;
    var ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(field.value); ok = true; } } catch (error) {}
    if (!ok) ok = copyTextFallback(field.value);
    if (ok) toast("Event-Link kopiert."); else { field.focus(); field.select(); toast("Link markieren und kopieren."); }
  }
  function openShareDialog() {
    if (!currentEvent) return;
    var url = eventShareUrl(currentEvent);
    var message = title(currentEvent) + " — " + formatDate(currentEvent.date) + " · " + location(currentEvent) + " | " + url;
    if (byId("share-url-field")) byId("share-url-field").value = url;
    if (byId("share-whatsapp")) byId("share-whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(message);
    if (byId("share-email")) byId("share-email").href = "mailto:?subject=" + encodeURIComponent(title(currentEvent) + " | TicketDesk") + "&body=" + encodeURIComponent(message);
    if (byId("share-dialog") && typeof byId("share-dialog").showModal === "function") byId("share-dialog").showModal();
    else copyShareLink();
  }
  if (byId("share-button")) byId("share-button").addEventListener("click", openShareDialog);
  if (byId("share-copy-button")) byId("share-copy-button").addEventListener("click", copyShareLink);
  if (byId("share-native-button")) byId("share-native-button").addEventListener("click", async function () {
    if (!currentEvent) return;
    var url = eventShareUrl(currentEvent);
    if (navigator.share) { try { await navigator.share({ title: title(currentEvent) + " | TicketDesk", text: title(currentEvent) + " · " + location(currentEvent), url: url }); } catch (error) { if (error && error.name !== "AbortError") copyShareLink(); } }
    else copyShareLink();
  });
  if (byId("map-button")) byId("map-button").addEventListener("click", function () {
    if (!currentEvent) return;
    var query = currentEvent.mapQuery || location(currentEvent);
    window.open("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query), "_blank", "noopener,noreferrer");
  });
  function printOpen() { window.setTimeout(function () { window.print(); }, 180); }
  function printEventSummary(event) {
    if (!event) return;
    var preActs = (event.preActs || []).map(function (act) { return '<div class="td-print-program-row"><b>' + safeText(act.time || "TBA") + '</b><span><strong>' + safeText(act.name) + '</strong><small>' + safeText(act.role || "Pre-Act") + '</small></span></div>'; }).join("");
    var headline = event.headlineAct ? '<div class="td-print-program-row td-print-headliner"><b>' + safeText(event.headlineAct.time || "TBA") + '</b><span><strong>' + safeText(event.headlineAct.name) + '</strong><small>' + safeText(event.headlineAct.role || "Headliner") + '</small></span></div>' : '';
    byId("td-print-sheet").innerHTML = '<div class="td-print-brand"><img src="assets/ticketdesk-logo.png" alt="TicketDesk"><span>LIVE EXPERIENCES</span></div><div class="td-print-kicker">EVENT INFORMATION · TICKETDESK</div><h1>' + safeText(title(event)) + '</h1><p class="td-print-subtitle">' + safeText(event.subtitle || "") + '</p><div class="td-print-event-grid"><div><small>DATUM</small><b>' + safeText(formatDate(event.date)) + '</b></div><div><small>EINLASS</small><b>' + safeText(event.doorsTime ? "Ab " + event.doorsTime + " Uhr" : event.time || "TBA") + '</b></div><div><small>ENDE</small><b>' + safeText(event.endTime ? event.endTime + " Uhr" : "TBA") + '</b></div><div><small>LOCATION</small><b>' + safeText(location(event)) + '</b></div><div><small>VENUE</small><b>' + safeText(event.venue || "Wird bekannt gegeben") + '</b></div></div><p class="td-print-description">' + safeText(event.description || "") + '</p>' + (preActs || headline ? '<section class="td-print-program"><h2>PROGRAMM <small>' + safeText(event.lineupLabel || "") + '</small></h2>' + preActs + headline + '</section>' : '') + (event.lineupNotice ? '<p class="td-print-note">' + safeText(event.lineupNotice) + '</p>' : '') + '<div class="td-print-event-stamp">EVENT INFORMATION · TICKETVERKAUF NICHT FREIGESCHALTET</div><div class="td-print-footer"><span>TICKETDESK · DISCOVER · SAVE · EXPERIENCE</span><span>ticketdesk</span></div>';
    byId("td-print-sheet").hidden = false; printOpen();
  }
  if (byId("print-button")) byId("print-button").addEventListener("click", function () { if (currentEvent) printEventSummary(currentEvent); });
  window.addEventListener("afterprint", function () { var sheet = byId("td-print-sheet"); if (sheet) sheet.hidden = true; });
  if (byId("detail-save")) byId("detail-save").addEventListener("click", function () { if (currentEvent) toggleSaved(currentEvent.id); });
  if (byId("reminder-button")) byId("reminder-button").addEventListener("click", async function () {
    if (!currentEvent) return;
    if (!isReminder(currentEvent.id)) {
      if (!("Notification" in window)) { toast("Dieser Browser unterstützt keine Benachrichtigungen."); return; }
      var permission = Notification.permission;
      if (permission === "default") { try { permission = await Notification.requestPermission(); } catch (error) {} }
      if (permission !== "granted") { toast("Benachrichtigungen wurden nicht freigegeben."); return; }
      reminders.push(currentEvent.id); persistAll(); toast("Erinnerung aktiviert – TicketDesk muss geöffnet bleiben.");
    } else {
      reminders = reminders.filter(function (id) { return id !== currentEvent.id; }); persistAll(); toast("Erinnerung entfernt.");
    }
    renderReminderButton();
  });
  function renderReminderButton() {
    var button = byId("reminder-button"); if (button && currentEvent) button.textContent = isReminder(currentEvent.id) ? "✓ Erinnerung aktiv" : "◷ Erinnerung";
  }

  /* Browser reminders: deliberately foreground-only; no false background promise. */
  var notified = read("ticketdesk.notified.v1", []);
  if (!Array.isArray(notified)) notified = [];
  function checkReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted" || document.hidden) return;
    reminders.slice().forEach(function (id) {
      var event = eventById(id); if (!event || !isUpcoming(event)) return;
      var days = Math.ceil((parseDate(event.date).getTime() - parseDate(isoToday(event.timeZone)).getTime()) / 86400000);
      var notifyKey = id + "-" + days;
      if (days <= 1 && days >= 0 && notified.indexOf(notifyKey) < 0) {
        try { new Notification("TicketDesk · Erinnerung", { body: title(event) + " findet " + (days === 0 ? "heute" : "morgen") + " in " + location(event) + " statt." }); notified.push(notifyKey); write("ticketdesk.notified.v1", notified); } catch (error) {}
      }
    });
  }

  /* Saved events, recent views and personal lists. */
  var drawer = byId("td-drawer"), backdrop = byId("drawer-backdrop");
  function openDrawer(tab) { if (!drawer) return; drawerTab = tab || "saved"; renderDrawer(); drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); if (backdrop) backdrop.classList.add("open"); document.body.classList.add("td-no-scroll"); if (byId("drawer-close")) byId("drawer-close").focus(); }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); if (backdrop) backdrop.classList.remove("open"); document.body.classList.remove("td-no-scroll"); }
  function renderDrawer() {
    updateCounts();
    var content = byId("drawer-content"), footer = byId("drawer-footer"); if (!content) return;
    document.querySelectorAll("[data-drawer-tab]").forEach(function (button) { button.classList.toggle("active", button.dataset.drawerTab === drawerTab); });
    if (byId("drawer-title")) byId("drawer-title").textContent = drawerTab === "saved" ? "MEINE MERKLISTE" : drawerTab === "owned" ? "MEINE TICKETS" : "ZULETZT ANGESEHEN";
    if (drawerTab === "saved") {
      var savedEvents = saved.map(eventById).filter(function (event) { return event && isUpcoming(event); });
      content.innerHTML = savedEvents.length ? savedEvents.map(function (item) { return drawerEventItem(item, "saved"); }).join("") : '<div class="td-drawer-empty"><strong>NO SAVED EVENTS YET</strong>Speichere öffentliche Events über das Herz-Symbol. Sie bleiben in diesem Browser gespeichert.</div>';
      if (footer) footer.innerHTML = '<small>Deine Merkliste wird lokal auf diesem Gerät gespeichert. Du kannst sie exportieren oder auf einem anderen Gerät importieren.</small><button type="button" class="td-button td-button-outline" id="export-saved">Merkliste exportieren</button><button type="button" class="td-button td-button-outline" id="import-saved">Merkliste importieren</button><input id="import-saved-file" type="file" accept="application/json,.json" hidden>';
    } else if (drawerTab === "recent") {
      var recentEvents = recent.map(eventById).filter(function (event) { return event && isUpcoming(event); });
      content.innerHTML = recentEvents.length ? recentEvents.map(function (item) { return drawerEventItem(item, "recent"); }).join("") : '<div class="td-drawer-empty"><strong>NO RECENT EVENTS</strong>Events, die du dir angesehen hast, erscheinen hier.</div>';
      if (footer) footer.innerHTML = '<small>Zuletzt angesehene öffentliche Events werden nur lokal gespeichert.</small>';
    } else {
      content.innerHTML = '<div class="td-drawer-empty"><strong>NO TICKETS AVAILABLE</strong>Der Ticketverkauf ist derzeit nicht freigeschaltet. Sobald offizielle Tickets verfügbar sind, findest du hier deine Bestellungen und digitalen Tickets.</div>';
      if (footer) footer.innerHTML = '<small>Aktuell wurden über TicketDesk keine Tickets ausgestellt.</small>';
    }
    if (byId("export-saved")) byId("export-saved").addEventListener("click", exportSaved);
    if (byId("import-saved")) byId("import-saved").addEventListener("click", function () { if (byId("import-saved-file")) byId("import-saved-file").click(); });
    if (byId("import-saved-file")) byId("import-saved-file").addEventListener("change", importSaved);
  }
  function drawerEventItem(event, mode) {
    var parts = dayParts(event.date);
    var removeAttr = mode === "recent" ? "data-remove-recent=\"" + safeText(event.id) + "\"" : "data-remove-saved=\"" + safeText(event.id) + "\"";
    return '<div class="td-drawer-item"><div class="td-drawer-date">' + parts.day + '<small>' + parts.month + '</small></div><div class="td-drawer-item-copy"><strong>' + safeText(title(event)) + '</strong><small>' + safeText(location(event)) + '</small></div><a href="tickets.html?event=' + encodeURIComponent(event.id) + '" data-drawer-view="' + safeText(event.id) + '">DETAILS ↗</a><button type="button" class="td-drawer-remove" ' + removeAttr + ' aria-label="Entfernen">×</button></div>';
  }
  function exportSaved() {
    var data = saved.filter(function (id) { var event = eventById(id); return event && isUpcoming(event); });
    var blob = new Blob([JSON.stringify({ ticketDeskSavedEvents: data, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob), anchor = document.createElement("a"); anchor.href = url; anchor.download = "ticketdesk-merkliste.json"; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url); toast("Merkliste exportiert.");
  }
  function importSaved(event) {
    var file = event.target.files && event.target.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || "{}"));
        var ids = Array.isArray(parsed.ticketDeskSavedEvents) ? parsed.ticketDeskSavedEvents : [];
        var valid = ids.filter(function (id) { var item = eventById(id); return item && isUpcoming(item); });
        saved = Array.from(new Set(saved.concat(valid))); persistAll(); renderEvents(); renderDrawer(); toast(valid.length + " Events importiert.");
      } catch (error) { toast("Die Datei konnte nicht gelesen werden."); }
    };
    reader.readAsText(file); event.target.value = "";
  }
  if (byId("saved-open")) byId("saved-open").addEventListener("click", function () { openDrawer("saved"); });
  if (byId("drawer-close")) byId("drawer-close").addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);
  document.querySelectorAll("[data-drawer-tab]").forEach(function (button) { button.addEventListener("click", function () { drawerTab = button.dataset.drawerTab; renderDrawer(); }); });
  if (byId("drawer-content")) byId("drawer-content").addEventListener("click", function (event) {
    var removeSaved = event.target.closest("[data-remove-saved]");
    var removeRecent = event.target.closest("[data-remove-recent]");
    var openEvent = event.target.closest("[data-drawer-view]");
    if (removeSaved) { saved = saved.filter(function (id) { return id !== removeSaved.dataset.removeSaved; }); persistAll(); renderEvents(); renderDrawer(); return; }
    if (removeRecent) { recent = recent.filter(function (id) { return id !== removeRecent.dataset.removeRecent; }); persistAll(); renderDrawer(); return; }
    if (openEvent) { event.preventDefault(); closeDrawer(); openDetail(openEvent.dataset.drawerView, true); }
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { closeDrawer(); document.querySelectorAll("dialog[open]").forEach(function (dialog) { dialog.close(); }); }
    if (event.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { event.preventDefault(); if (searchInput) { searchInput.focus(); searchInput.select(); } }
  });

  /* Theme preference, view counts and browser tab synchronisation. */
  var theme = read(KEYS.theme, "light");
  document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
  if (byId("theme-toggle")) byId("theme-toggle").addEventListener("click", function () {
    theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme; write(KEYS.theme, theme);
    byId("theme-toggle").textContent = theme === "dark" ? "☼" : "◐";
    toast(theme === "dark" ? "Dunkles Design aktiviert." : "Helles Design aktiviert.");
  });
  if (byId("theme-toggle")) byId("theme-toggle").textContent = theme === "dark" ? "☼" : "◐";
  window.addEventListener("storage", function (event) {
    if ([KEYS.saved, KEYS.recent].indexOf(event.key) < 0) return;
    saved = read(KEYS.saved, []); recent = read(KEYS.recent, []);
    updateCounts(); renderEvents(); if (drawer && drawer.classList.contains("open")) renderDrawer();
  });
  if (byId("ticket-year")) byId("ticket-year").textContent = new Date().getFullYear();
  if (byId("hero-today")) byId("hero-today").textContent = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()).toUpperCase();
  if (byId("reminder-button")) renderReminderButton();
  function updateCountdown() {
    if (!currentEvent || !byId("event-countdown")) return;
    var target = parseDate(currentEvent.date).getTime() - Date.now();
    if (target <= 0) { byId("event-countdown").textContent = "Heute"; return; }
    var days = Math.floor(target / 86400000), hours = Math.floor((target % 86400000) / 3600000);
    byId("event-countdown").textContent = days > 0 ? days + " Tage · " + hours + " Std." : hours + " Stunden";
  }
  function refreshVisibility() {
    if (currentEvent && !isUpcoming(currentEvent)) showListing(true);
    else renderEvents();
  }
  persistAll(); renderSearchHistory(); updateCounts(); renderEvents(); renderDrawer();
  window.setInterval(function () { refreshVisibility(); updateCountdown(); checkReminders(); }, 60000);
  window.addEventListener("focus", function () { refreshVisibility(); checkReminders(); });
  document.addEventListener("visibilitychange", checkReminders);
})();
