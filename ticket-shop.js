(function () {
  "use strict";
  var data = window.TOMAHAWK || {};
  var shows = Array.isArray(data.shows) ? data.shows : [];
  var params = new URLSearchParams(window.location.search);
  var wanted = params.get("event");
  var savedKey = "ticketdesk.savedEvents.v2";
  var cartKey = "ticketdesk.cart.v2";
  var activeFilter = "all";
  var drawerTab = "saved";
  var selectedTypes = {};
  var byId = function (id) { return document.getElementById(id); };
  var safeRead = function (key, fallback) {
    try { var value = JSON.parse(localStorage.getItem(key)); return value == null ? fallback : value; }
    catch (e) { return fallback; }
  };
  var safeWrite = function (key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };
  var saved = safeRead(savedKey, []);
  var cart = safeRead(cartKey, []);
  if (!Array.isArray(saved)) saved = [];
  if (!Array.isArray(cart)) cart = [];
  var currentShow = null;

  function berlinTodayISO() {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    var out = {};
    parts.forEach(function (p) { if (p.type !== "literal") out[p.type] = p.value; });
    return out.year + "-" + out.month + "-" + out.day;
  }
  function dateObj(iso) { return new Date(iso + "T12:00:00+01:00"); }
  function dateLong(iso) { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date(iso + "T12:00:00")); }
  function dateShort(iso) { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "short" }).format(new Date(iso + "T12:00:00")); }
  function fmtMoney(value) { return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value); }
  function esc(value) { return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function idOf(show) { return show.id || show.date; }
  function showLocation(show) { return [show.city, show.country === "Austria" ? "Österreich" : show.country].filter(Boolean).join(", "); }
  function isPast(show) { return String(show.date || "") < berlinTodayISO(); }
  function upcomingShows() { return shows.filter(function (show) { return show.date && !isPast(show) && !show.cancelled; }).sort(function (a, b) { return a.date.localeCompare(b.date); }); }
  function showById(id) { return shows.find(function (show) { return idOf(show) === id; }); }
  function showTitle(show) { return show.title || (show.city ? "TOMAHAWK · " + show.city : "TOMAHAWK LIVE"); }
  function toast(message) {
    var el = byId("td-toast"); if (!el) return;
    el.textContent = message; el.classList.add("show");
    window.clearTimeout(toast.timer); toast.timer = window.setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
  function saveState() { safeWrite(savedKey, saved); safeWrite(cartKey, cart); updateCounts(); }
  function isSaved(id) { return saved.indexOf(id) !== -1; }
  function toggleSaved(id) {
    if (isSaved(id)) saved = saved.filter(function (item) { return item !== id; });
    else saved.push(id);
    saveState(); renderEvents(); renderDrawer();
  }
  function updateCounts() {
    var totalCart = cart.reduce(function (sum, item) { return sum + (Number(item.qty) || 0); }, 0);
    ["saved-count", "saved-hero-count", "drawer-saved-count"].forEach(function (id) { if (byId(id)) byId(id).textContent = saved.length; });
    ["cart-count", "drawer-cart-count"].forEach(function (id) { if (byId(id)) byId(id).textContent = totalCart; });
  }

  /* Event discovery page */
  var searchInput = byId("event-search");
  var grid = byId("ticket-event-grid");
  function renderEvents() {
    if (!grid) return;
    var todayShows = upcomingShows();
    if (byId("upcoming-count")) byId("upcoming-count").textContent = todayShows.length;
    var query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var filtered = todayShows.filter(function (show) {
      var haystack = [showTitle(show), show.city, show.country, show.region, show.venue, show.type].join(" ").toLowerCase();
      if (query && haystack.indexOf(query) === -1) return false;
      if (activeFilter === "public" && show.private) return false;
      if (activeFilter === "private" && !show.private) return false;
      if (activeFilter === "saved" && !isSaved(idOf(show))) return false;
      return true;
    });
    var sort = byId("event-sort") ? byId("event-sort").value : "soonest";
    filtered.sort(function (a, b) {
      if (sort === "latest") return b.date.localeCompare(a.date);
      if (sort === "city") return String(a.city || "").localeCompare(String(b.city || ""));
      return a.date.localeCompare(b.date);
    });
    if (byId("result-count")) byId("result-count").textContent = filtered.length + (filtered.length === 1 ? " EVENT" : " EVENTS");
    if (byId("result-label")) byId("result-label").textContent = activeFilter === "saved" ? "Deine gespeicherten Events" : query ? "Suchergebnisse für „" + query + "“" : "Alle kommenden Events";
    var empty = byId("ticket-empty");
    if (empty) empty.hidden = filtered.length !== 0;
    grid.innerHTML = filtered.map(function (show, index) {
      var id = idOf(show), status = show.private ? "PRIVATE SHOW" : "PUBLIC EVENT";
      var monogram = (show.city || "TH").replace(/[^a-zA-ZÄÖÜäöü]/g, "").slice(0, 2).toUpperCase() || "TH";
      var state = show.private ? "PRIVATE" : (show.ticketTypes && show.ticketTypes.length || show.ticketPrice ? "TICKETS" : "INFO SOON");
      return '<article class="td-event-card">' +
        '<a class="td-card-visual" href="tickets.html?event=' + encodeURIComponent(id) + '" aria-label="' + esc(showTitle(show)) + ' ansehen">' +
          '<span class="td-card-index">TICKETDESK / ' + String(index + 1).padStart(2, "0") + '</span><strong class="td-card-monogram">' + esc(monogram) + '</strong>' +
          '<span class="td-card-date"><small>' + esc(new Date(show.date + "T12:00:00").toLocaleDateString("de-DE", { weekday: "short" }).toUpperCase()) + '</small>' + esc(dateShort(show.date)) + '</span>' +
        '</a><div class="td-card-body"><div class="td-card-topline"><span class="td-card-label">' + esc(show.type || "TOMAHAWK LIVE") + '</span><span class="td-card-status ' + (show.private ? "" : "public") + '">' + state + '</span></div>' +
        '<h3>' + esc(showTitle(show)) + '</h3><div class="td-card-location"><span>⌖</span>' + esc(showLocation(show)) + (show.venue ? " · " + esc(show.venue) : "") + '</div>' +
        '<div class="td-card-bottom"><small>' + esc(dateLong(show.date)) + '</small><div class="td-card-actions"><button class="td-save ' + (isSaved(id) ? "saved" : "") + '" type="button" data-save="' + esc(id) + '" aria-label="Event merken" aria-pressed="' + (isSaved(id) ? "true" : "false") + '">' + (isSaved(id) ? "♥" : "♡") + '</button><a class="td-card-link" href="tickets.html?event=' + encodeURIComponent(id) + '">DETAILS ↗</a></div></div></div></article>';
    }).join("");
  }
  if (grid) {
    renderEvents();
    grid.addEventListener("click", function (event) {
      var button = event.target.closest("[data-save]");
      if (button) { event.preventDefault(); event.stopPropagation(); toggleSaved(button.getAttribute("data-save")); }
    });
  }
  if (searchInput) searchInput.addEventListener("input", renderEvents);
  var searchForm = byId("event-search-form");
  if (searchForm) searchForm.addEventListener("submit", function (event) { event.preventDefault(); renderEvents(); var target = byId("discovery-title"); if (target) target.scrollIntoView({ behavior: "smooth", block: "start" }); });
  var filters = document.querySelectorAll(".td-filter");
  Array.prototype.forEach.call(filters, function (button) { button.addEventListener("click", function () { activeFilter = button.getAttribute("data-filter"); Array.prototype.forEach.call(filters, function (item) { item.classList.toggle("active", item === button); }); renderEvents(); }); });
  if (byId("event-sort")) byId("event-sort").addEventListener("change", renderEvents);
  if (byId("reset-filters")) byId("reset-filters").addEventListener("click", function () { activeFilter = "all"; if (searchInput) searchInput.value = ""; if (byId("event-sort")) byId("event-sort").value = "soonest"; Array.prototype.forEach.call(filters, function (b) { b.classList.toggle("active", b.dataset.filter === "all"); }); renderEvents(); });

  /* Event detail */
  var detailMain = byId("td-detail-main");
  var main = byId("td-main");
  function getTicketTypes(show) {
    if (Array.isArray(show.ticketTypes) && show.ticketTypes.length) return show.ticketTypes;
    if (Number.isFinite(Number(show.ticketPrice)) && Number(show.ticketPrice) > 0) return [{ id: "general", name: "Eintrittsticket", description: "General Admission", price: Number(show.ticketPrice), available: true }];
    return [];
  }
  function renderDetail(show) {
    currentShow = show;
    if (main) main.hidden = true;
    if (detailMain) detailMain.hidden = false;
    document.title = "TicketDesk — " + showTitle(show);
    var title = showTitle(show);
    var location = showLocation(show);
    var past = isPast(show);
    var types = getTicketTypes(show);
    if (byId("detail-breadcrumb-title")) byId("detail-breadcrumb-title").textContent = title.toUpperCase();
    if (byId("detail-status")) byId("detail-status").textContent = past ? "PAST EVENT" : show.private ? "PRIVATE SHOW" : "OFFICIAL EVENT";
    if (byId("detail-title")) byId("detail-title").textContent = title;
    if (byId("detail-description")) byId("detail-description").textContent = show.info || "Alle bestätigten Informationen zu diesem TOMAHAWK-Auftritt findest du auf dieser Eventseite. Details zu Veranstaltungsort, Einlass und Tickets werden hier ergänzt, sobald sie offiziell vorliegen.";
    if (byId("poster-date")) byId("poster-date").textContent = show.date.split("-").reverse().join(" · ");
    if (byId("poster-city")) byId("poster-city").textContent = location.toUpperCase();
    if (byId("detail-facts")) {
      var facts = [["DATUM", dateLong(show.date)], ["LOCATION", location], ["VENUE", show.venue || "Noch nicht bekannt"], ["BEGINN", show.time || "Noch nicht bekannt"]];
      byId("detail-facts").innerHTML = facts.map(function (f) { return '<div class="td-detail-fact"><small>' + esc(f[0]) + '</small><strong>' + esc(f[1]) + '</strong></div>'; }).join("");
    }
    if (byId("detail-info")) byId("detail-info").textContent = past ? "Dieses Event hat bereits stattgefunden. Der Eintrag bleibt als Teil der TOMAHAWK-Show-History im Archiv erhalten." : (show.info || "Bitte prüfe diese Seite vor dem Event erneut. Neue Informationen werden hier ergänzt.");
    if (byId("detail-save")) { byId("detail-save").textContent = isSaved(idOf(show)) ? "♥ GESPEICHERT" : "♡ MERKEN"; byId("detail-save").classList.toggle("saved", isSaved(idOf(show))); }
    var options = byId("ticket-options");
    selectedTypes = {};
    if (options) {
      if (past) options.innerHTML = '<div class="td-coming-soon"><span>EVENT BEENDET</span><h3>Show abgeschlossen</h3><p>Dieser Auftritt ist bereits vorbei. Alle vergangenen TOMAHAWK-Shows findest du im Eventarchiv.</p><p><a href="past-events.html">PAST EVENTS ANSEHEN ↗</a></p></div>';
      else if (show.private) options.innerHTML = '<div class="td-coming-soon"><span>PRIVATE SHOW</span><h3>Kein öffentlicher Ticketverkauf</h3><p>Diese Veranstaltung ist als private Show gekennzeichnet. Es werden keine öffentlichen Tickets angeboten.</p></div>';
      else if (!types.length) options.innerHTML = '<div class="td-coming-soon"><span>COMING SOON</span><h3>Ticketverkauf noch nicht gestartet</h3><p>Ticketkategorien, Preis und Kontingent wurden vom Veranstalter noch nicht veröffentlicht. Speichere das Event, um es schnell wiederzufinden.</p></div>';
      else options.innerHTML = types.map(function (type, index) {
        var disabled = type.available === false || (Number.isFinite(Number(type.remaining)) && Number(type.remaining) <= 0);
        var max = Math.min(10, Math.max(0, Number(type.remaining) || 10));
        var price = Number(type.price);
        return '<div class="td-ticket-type"><div class="td-ticket-type-top"><div><strong>' + esc(type.name || "Ticket") + '</strong><small>' + esc(type.description || (disabled ? "Ausverkauft" : "Eintritt zum Event")) + '</small></div><b class="td-ticket-type-price">' + (Number.isFinite(price) && price > 0 ? fmtMoney(price) : "Preis folgt") + '</b></div><select data-ticket-type="' + index + '" ' + (disabled || past ? "disabled" : "") + ' aria-label="Anzahl ' + esc(type.name || "Tickets") + '"><option value="0">0 Tickets</option>' + Array.from({ length: max }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + (i === 0 ? " Ticket" : " Tickets") + '</option>'; }).join("") + '</select></div>';
      }).join("");
    }
    renderDetailTotal();
    if (byId("add-to-cart")) byId("add-to-cart").disabled = true;
    var note = byId("purchase-note");
    if (note) note.textContent = past ? "Der Ticketverkauf für dieses Event ist beendet." : show.private ? "Private Veranstaltung — kein öffentlicher Ticketverkauf." : types.length ? "Wähle deine Ticketanzahl. Der Checkout wird aktiviert, sobald ein sicherer Ticketanbieter angebunden ist." : "Ticketverkauf noch nicht freigeschaltet. Preis und Ticketkontingent wurden noch nicht veröffentlicht.";
  }
  function renderDetailTotal() {
    if (!currentShow) return;
    var types = getTicketTypes(currentShow);
    var total = 0, quantity = 0;
    types.forEach(function (type, index) { var q = Number(selectedTypes[index] || 0); quantity += q; total += q * Number(type.price || 0); });
    if (byId("detail-total")) byId("detail-total").textContent = quantity ? fmtMoney(total) : "—";
    var button = byId("add-to-cart");
    if (button) button.disabled = !(quantity > 0 && !isPast(currentShow) && !currentShow.private && types.length > 0 && types.every(function (t, i) { return !selectedTypes[i] || Number.isFinite(Number(t.price)); }));
  }
  if (wanted) {
    var targetShow = showById(wanted);
    if (targetShow) renderDetail(targetShow);
    else if (main) { main.innerHTML = '<section class="td-empty"><h3>EVENT NOT FOUND</h3><p>Dieses Event ist nicht verfügbar.</p><a href="tickets.html">ZUR EVENTÜBERSICHT</a></section>'; }
  }
  var optionsEl = byId("ticket-options");
  if (optionsEl) optionsEl.addEventListener("change", function (event) {
    var select = event.target.closest("[data-ticket-type]"); if (!select) return;
    selectedTypes[select.getAttribute("data-ticket-type")] = Number(select.value) || 0; renderDetailTotal();
  });
  if (byId("detail-save")) byId("detail-save").addEventListener("click", function () { if (!currentShow) return; toggleSaved(idOf(currentShow)); byId("detail-save").textContent = isSaved(idOf(currentShow)) ? "♥ GESPEICHERT" : "♡ MERKEN"; });
  if (byId("add-to-cart")) byId("add-to-cart").addEventListener("click", function () {
    if (!currentShow) return;
    var types = getTicketTypes(currentShow);
    Object.keys(selectedTypes).forEach(function (key) {
      var qty = Number(selectedTypes[key] || 0); if (!qty) return;
      var type = types[Number(key)]; if (!type) return;
      var existing = cart.find(function (item) { return item.eventId === idOf(currentShow) && item.typeId === (type.id || key); });
      if (existing) existing.qty = Math.min(10, existing.qty + qty);
      else cart.push({ eventId: idOf(currentShow), typeId: type.id || key, title: showTitle(currentShow), date: currentShow.date, location: showLocation(currentShow), typeName: type.name || "Ticket", qty: qty, price: Number(type.price) });
    });
    saveState(); toast("Deine Auswahl wurde im Warenkorb gespeichert."); openDrawer("cart");
  });

  /* Calendar file and event sharing */
  function downloadCalendar(show) {
    var ymd = show.date.replace(/-/g, "");
    var next = new Date(show.date + "T12:00:00"); next.setDate(next.getDate() + 1);
    var end = next.getFullYear() + String(next.getMonth() + 1).padStart(2, "0") + String(next.getDate()).padStart(2, "0");
    var location = showLocation(show) + (show.venue ? " — " + show.venue : "");
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TicketDesk//TOMAHAWK Events//DE", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", "UID:" + encodeURIComponent(idOf(show)) + "@ticketdesk", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), "DTSTART;VALUE=DATE:" + ymd, "DTEND;VALUE=DATE:" + end, "SUMMARY:" + showTitle(show).replace(/[,;\\]/g, " "), "LOCATION:" + location.replace(/[,;\\]/g, " "), "DESCRIPTION:TOMAHAWK live event. More information: " + window.location.origin + window.location.pathname + "?event=" + encodeURIComponent(idOf(show)), "END:VEVENT", "END:VCALENDAR"];
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = "tomahawk-" + show.date + ".ics"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  if (byId("calendar-button")) byId("calendar-button").addEventListener("click", function () { if (currentShow) downloadCalendar(currentShow); });
  if (byId("share-button")) byId("share-button").addEventListener("click", function () {
    if (!currentShow) return; var url = window.location.href;
    if (navigator.share) navigator.share({ title: showTitle(currentShow), text: "TOMAHAWK live — " + dateLong(currentShow.date), url: url }).catch(function () {});
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast("Event-Link kopiert."); }).catch(function () { toast("Link: " + url); });
    else toast("Event-Link: " + url);
  });

  /* Saved events and shopping basket drawer */
  var drawer = byId("td-drawer"), backdrop = byId("drawer-backdrop");
  function openDrawer(tab) { if (!drawer) return; drawerTab = tab || "saved"; renderDrawer(); drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); if (backdrop) backdrop.classList.add("open"); document.body.classList.add("td-no-scroll"); }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); if (backdrop) backdrop.classList.remove("open"); document.body.classList.remove("td-no-scroll"); }
  function renderDrawer() {
    updateCounts();
    var title = byId("drawer-title"), content = byId("drawer-content"), footer = byId("drawer-footer"); if (!content) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-drawer-tab]"), function (b) { b.classList.toggle("active", b.dataset.drawerTab === drawerTab); });
    if (title) title.textContent = drawerTab === "saved" ? "MEINE MERKLISTE" : "WARENKORB";
    if (drawerTab === "saved") {
      var items = saved.map(showById).filter(Boolean);
      content.innerHTML = items.length ? items.map(function (show) { var d = new Date(show.date + "T12:00:00"); return '<div class="td-drawer-item"><div class="td-drawer-date">' + d.getDate() + '<small>' + d.toLocaleDateString("de-DE", { month: "short" }).toUpperCase() + '</small></div><div class="td-drawer-item-copy"><strong>' + esc(showTitle(show)) + '</strong><small>' + esc(showLocation(show)) + '</small></div><a href="tickets.html?event=' + encodeURIComponent(idOf(show)) + '">DETAILS ↗</a><button type="button" class="td-drawer-remove" data-remove-saved="' + esc(idOf(show)) + '" aria-label="Aus Merkliste entfernen">×</button></div>'; }).join("") : '<div class="td-drawer-empty"><strong>NO SAVED EVENTS YET</strong>Speichere interessante Events mit dem Herz-Symbol. Sie bleiben in diesem Browser erhalten.</div>';
      if (footer) footer.innerHTML = '<small>Deine Merkliste wird nur in diesem Browser gespeichert. Sie ist kein Kundenkonto und löst keine Benachrichtigung aus.</small>';
    } else {
      content.innerHTML = cart.length ? cart.map(function (item, index) { return '<div class="td-drawer-item"><div class="td-drawer-date">' + esc(item.qty) + '<small>TICKETS</small></div><div class="td-drawer-item-copy"><strong>' + esc(item.title) + '</strong><small>' + esc(item.typeName) + ' · ' + fmtMoney(item.price) + ' · ' + esc(item.location) + '</small></div><strong>' + fmtMoney(item.price * item.qty) + '</strong><button type="button" class="td-drawer-remove" data-remove-cart="' + index + '" aria-label="Aus Warenkorb entfernen">×</button></div>'; }).join("") : '<div class="td-drawer-empty"><strong>YOUR BASKET IS EMPTY</strong>Wähle bei einem Event eine verfügbare Ticketkategorie aus, um sie hier abzulegen.</div>';
      var canCheckout = cart.length === 1 && !!(showById(cart[0].eventId) && showById(cart[0].eventId).checkoutUrl);
      if (footer) footer.innerHTML = cart.length ? '<div style="display:flex;justify-content:space-between;margin-bottom:12px;color:#1c2a43;font-weight:700"><span>ZWISCHENSUMME</span><span>' + fmtMoney(cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0)) + '</span></div><button type="button" class="td-primary-button" id="drawer-checkout" ' + (canCheckout ? "" : "disabled") + '>ZUM CHECKOUT <b>↗</b></button><small style="display:block;margin-top:9px">' + (canCheckout ? "Du wirst zum externen Checkout weitergeleitet." : "Ein echter Checkout ist noch nicht angebunden. Für Live-Verkauf wird ein Zahlungs- und Ticketbackend benötigt.") + '</small>' : '<small>Dein Warenkorb bleibt in diesem Browser gespeichert.</small>';
      if (byId("drawer-checkout")) byId("drawer-checkout").addEventListener("click", function () { var show = cart.length === 1 ? showById(cart[0].eventId) : null; if (show && show.checkoutUrl) window.location.href = show.checkoutUrl; });
    }
  }
  if (byId("saved-nav")) byId("saved-nav").addEventListener("click", function () { openDrawer("saved"); });
  if (byId("cart-open")) byId("cart-open").addEventListener("click", function () { openDrawer("cart"); });
  if (byId("drawer-close")) byId("drawer-close").addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);
  Array.prototype.forEach.call(document.querySelectorAll("[data-drawer-tab]"), function (button) { button.addEventListener("click", function () { openDrawer(button.dataset.drawerTab); }); });
  if (byId("drawer-content")) byId("drawer-content").addEventListener("click", function (event) {
    var removeSaved = event.target.closest("[data-remove-saved]");
    var removeCart = event.target.closest("[data-remove-cart]");
    if (removeSaved) { saved = saved.filter(function (id) { return id !== removeSaved.getAttribute("data-remove-saved"); }); saveState(); renderEvents(); renderDrawer(); }
    if (removeCart) { cart.splice(Number(removeCart.getAttribute("data-remove-cart")), 1); saveState(); renderDrawer(); }
  });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape") closeDrawer(); });
  updateCounts();
  if (drawer) renderDrawer();
  var year = byId("ticket-year"); if (year) year.textContent = new Date().getFullYear();
  window.setInterval(function () { if (grid) renderEvents(); if (currentShow && isPast(currentShow)) renderDetail(currentShow); }, 60000);
  window.addEventListener("focus", function () { if (grid) renderEvents(); });
})();
