(function () {
  var D = window.TOMAHAWK || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- header: transparent, tints after scroll ---------- */
  var header = $(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- FOLLOW pop-up menu ---------- */
  var fBtn = $("#follow-btn"), fMenu = $("#follow-menu");
  function setFollow(open) {
    if (!fBtn || !fMenu) return;
    fMenu.classList.toggle("open", open);
    fBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (fBtn) {
    fBtn.addEventListener("click", function (e) { e.stopPropagation(); setFollow(!fMenu.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (!fMenu.contains(e.target)) setFollow(false); });
  }

  /* ---------- ISLE RECORDS link (set in data.js) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-isle]"), function (a) { if (D.isleUrl) a.href = D.isleUrl; });

  /* ---------- cover helper ---------- */
  function cover(item, cls) {
    if (item.cover) return '<img class="' + cls + '" src="' + esc(item.cover) + '" alt="' + esc(item.title) + '" loading="lazy">';
    return '<div class="' + cls + ' cover-ph"><span>' + esc(item.title) + '</span></div>';
  }
  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }

  /* ---------- player modal (big view + SoundCloud) ---------- */
  var modal = document.createElement("div");
  modal.className = "overlay player"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
  modal.innerHTML = '<div class="overlay-card player-card"><button class="close" aria-label="Close">✕</button><div class="player-cover"></div><div class="player-info"><h3></h3><p class="player-meta"></p><div class="player-embed"></div><a class="text-link player-open" target="_blank" rel="noreferrer">OPEN ON SOUNDCLOUD ↗</a></div></div>';
  document.body.appendChild(modal);

  function openPlayer(item) {
    var url = item.url || D.soundcloud;
    $(".player-cover", modal).innerHTML = cover(item, "big-cover");
    $("h3", modal).textContent = item.title;
    var meta = [item.type, item.date ? fmtDate(item.date) : "", item.genre, item.duration].filter(Boolean).join(" · ");
    $(".player-meta", modal).textContent = meta;
    $(".player-open", modal).href = url;
    $(".player-embed", modal).innerHTML = '<iframe title="SoundCloud player" width="100%" height="166" scrolling="no" frameborder="0" allow="autoplay" src="https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) + '&color=%23e8141c&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false"></iframe>';
    modal.classList.add("open"); document.body.classList.add("no-scroll");
  }
  function closePlayer() {
    modal.classList.remove("open"); $(".player-embed", modal).innerHTML = "";
    if (!$(".overlay.panel.open")) document.body.classList.remove("no-scroll");
  }
  modal.addEventListener("click", function (e) { if (e.target === modal || e.target.classList.contains("close")) closePlayer(); });

  /* ---------- "TURN IT UP" panel (covers) ---------- */
  var panel = null;
  function tile(item, kind, i) {
    return '<button class="tile" data-kind="' + kind + '" data-i="' + i + '">' + cover(item, "tile-cover") + '<span class="tile-title">' + esc(item.title) + '</span><span class="tile-sub">' + esc(item.type || "") + '</span></button>';
  }
  function buildPanel() {
    panel = document.createElement("div");
    panel.className = "overlay panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true");
    panel.innerHTML = '<div class="overlay-card panel-card"><button class="close" aria-label="Close">✕</button>' +
      '<h2>TURN IT <em>UP.</em></h2>' +
      '<h4>RELEASES</h4><div class="tile-grid">' + (D.releases || []).map(function (r, i) { return tile(r, "releases", i); }).join("") + '</div>' +
      '<h4>SETS</h4><div class="tile-grid">' + (D.sets || []).map(function (r, i) { return tile(r, "sets", i); }).join("") + '</div></div>';
    document.body.appendChild(panel);
    panel.addEventListener("click", function (e) {
      if (e.target === panel || e.target.classList.contains("close")) return closePanel();
      var t = e.target.closest(".tile"); if (t) openPlayer(D[t.dataset.kind][+t.dataset.i]);
    });
  }
  function openPanel() { if (!panel) buildPanel(); panel.classList.add("open"); document.body.classList.add("no-scroll"); }
  function closePanel() { panel.classList.remove("open"); document.body.classList.remove("no-scroll"); }
  Array.prototype.forEach.call(document.querySelectorAll("[data-open-panel]"), function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openPanel(); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    setFollow(false);
    if (modal.classList.contains("open")) closePlayer(); else if (panel && panel.classList.contains("open")) closePanel();
  });

  /* ---------- music page: lists ---------- */
  var rl = $("#release-list");
  if (rl) {
    rl.innerHTML = (D.releases || []).map(function (r, i) {
      return '<button class="release-row" data-i="' + i + '"><span>' + String((D.releases || []).length - i).padStart(2, "0") + '</span>' + cover(r, "thumb") + '<strong>' + esc(r.title) + '</strong><small>' + esc(r.type) + '</small><b>▶</b></button>';
    }).join("");
    rl.addEventListener("click", function (e) { var b = e.target.closest(".release-row"); if (b) openPlayer(D.releases[+b.dataset.i]); });
  }
  var sl = $("#set-list");
  if (sl) {
    sl.innerHTML = (D.sets || []).map(function (s, i) {
      return '<button class="set-card" data-i="' + i + '">' + cover(s, "set-cover") + '<span class="set-play">▶</span><strong>' + esc(s.title) + '</strong><small>' + esc([fmtDate(s.date), s.genre, s.duration].filter(Boolean).join(" · ")) + '</small></button>';
    }).join("");
    sl.addEventListener("click", function (e) { var b = e.target.closest(".set-card"); if (b) openPlayer(D.sets[+b.dataset.i]); });
  }

  /* ---------- flags (inline SVG, works on every OS) ---------- */
  var FL = {
    DE: ["#000", "#d00", "#ffce00"], NL: ["#ae1c28", "#fff", "#21468b"], BE: null, AT: ["#ed2939", "#fff", "#ed2939"],
    FR: null, IT: null
  };
  var VERT = { BE: ["#000", "#fae042", "#ed2939"], FR: ["#0055a4", "#fff", "#ef4135"], IT: ["#009246", "#fff", "#ce2b37"] };
  function flag(cc) {
    cc = (cc || "").toUpperCase();
    var h = FL[cc], v = VERT[cc], r = "";
    if (h) r = '<rect width="3" height="1" y="0" fill="' + h[0] + '"/><rect width="3" height="1" y="1" fill="' + h[1] + '"/><rect width="3" height="1" y="2" fill="' + h[2] + '"/>';
    else if (v) r = '<rect width="1" height="2" x="0" fill="' + v[0] + '"/><rect width="1" height="2" x="1" fill="' + v[1] + '"/><rect width="1" height="2" x="2" fill="' + v[2] + '"/>';
    else if (cc.length === 2) return '<span class="flag flag-txt">' + String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65) + '</span>';
    else return "";
    return '<svg class="flag" viewBox="0 0 3 ' + (h ? 3 : 2) + '" preserveAspectRatio="none" role="img" aria-label="' + cc + '">' + r + '</svg>';
  }

  /* ---------- shows ---------- */
  var LOCK = '<svg class="lock" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V7Z"/></svg>';
  function showId(s) { return s.id || s.date; }
  var sh = $("#shows");
  if (sh) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var up = (D.shows || []).filter(function (s) { return new Date(s.date + "T23:59:59") >= today; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    sh.innerHTML = up.length ? up.map(function (s) {
      var d = new Date(s.date + "T12:00:00");
      return '<div class="show-row"><div class="show-date"><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase() + '</span></div>' +
        '<div class="show-main"><strong>' + flag(s.cc) + esc(s.city) + (s.country ? ', ' + esc(s.country) : '') + '</strong><small>' + d.toLocaleDateString("en-GB", { weekday: "long" }).toUpperCase() + ' · ' + esc(s.region) + '</small>' +
        (s.private ? '<em class="private-note">' + LOCK + 'PRIVATE SHOW</em>' : '') + '</div>' +
        '<a class="ticket-btn" href="event.html?id=' + encodeURIComponent(showId(s)) + '">TICKETS <b>↗</b></a></div>';
    }).join("") : '<div class="tour-empty"><span class="empty-mark">—</span><div><strong>NO UPCOMING SHOWS ANNOUNCED</strong><p>New dates will be announced here.</p></div></div>';
  }

  /* ---------- event page ---------- */
  var ev = $("#event");
  if (ev) {
    var id = new URLSearchParams(location.search).get("id");
    var s = (D.shows || []).filter(function (x) { return showId(x) === id; })[0];
    if (!s) {
      ev.innerHTML = '<h1>EVENT<br><em>NOT FOUND.</em></h1><a class="text-link" href="live.html">← ALL SHOWS</a>';
    } else {
      var d = new Date(s.date + "T12:00:00");
      document.title = (s.title || "TOMAHAWK — " + s.city) + " — TOMAHAWK";
      var longDate = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      var action = s.private
        ? '<div class="private-box">' + LOCK + '<div><strong>PRIVATE SHOW</strong><p>This is a private event. There is no public ticket sale.</p></div></div><a class="button-link" href="contact.html">BOOKING ENQUIRIES ↗</a>'
        : (s.ticketUrl ? '<a class="button-link" href="' + esc(s.ticketUrl) + '" target="_blank" rel="noreferrer">GET TICKETS ↗</a>' : '<p class="event-note">Ticket link coming soon.</p>');
      ev.innerHTML =
        '<h1>' + esc(s.title || s.city) + '<br><em>' + d.getDate() + ' ' + d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase() + '.</em></h1>' +
        (s.private ? '<p class="private-badge">' + LOCK + 'PRIVATE SHOW</p>' : '') +
        '<div class="event-grid"><div><span>DATE</span><strong>' + esc(longDate) + '</strong></div><div><span>LOCATION</span><strong>' + flag(s.cc) + esc(s.city) + (s.country ? ', ' + esc(s.country) : '') + '</strong></div><div><span>ARTIST</span><strong>TOMAHAWK</strong></div><div><span>TYPE</span><strong>' + esc(s.type || (s.private ? "Private Show" : "Show")) + '</strong></div></div>' +
        (s.info ? '<p class="event-info">' + esc(s.info) + '</p>' : '') +
        '<div class="event-actions">' + action + '<a class="text-link" href="live.html">← ALL SHOWS</a></div>';
    }
  }
})();
