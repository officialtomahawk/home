TOMAHAWK Official Website — updated release catalogue

Open index.html in a browser to preview.
Pages: index.html, music.html, live.html, about.html, contact.html.
Keep the assets folder beside the HTML files.

RELEASE SCHEDULE
- New dated releases are sorted newest first on the MUSIC page.
- A scheduled release stays hidden until 00:00 Europe/Berlin on its release date.
- The list checks again automatically while the page is open (every 30 seconds),
  and also refreshes when the browser tab becomes active again.
- Future releases currently scheduled:
  30 December 2026 — Passion - Unforgetable Edit
  1 January 2027 — MOMENTUM - 2027 Rework
- Earlier catalogue tracks without a supplied date remain below the dated releases.

EDITING CONTENT
All releases, DJ sets and shows are in data.js.
Use YYYY-MM-DD for release dates. A future release is automatically published
in the site's visible list when that date arrives in Europe/Berlin.

- Past shows hide themselves automatically.
- Missing cover/url -> placeholder tile / TOMAHAWK SoundCloud profile.

TURN IT UP IMAGE: put the Pixabay photo into assets/ as turn-it-up.jpg.
Until then the portrait is shown automatically.


NEW LIVE SHOW & TICKET PORTAL
- 31 December 2026 — TOMAHAWK New Year's Eve Show, Kleinwalsertal, Austria.
- A separate ticket-portal design is available at tickets.html.
- Ticket price and secure checkout have not been activated: no price or payment-provider checkout URL was supplied.
- To activate sales, set ticketPrice (EUR, as a number) and checkoutUrl in the show entry in data.js, or provide a hosted checkout URL from your ticket/payment provider.
- Venue and show time are still marked as not announced; add them to venue and time in data.js when confirmed.


SHOW HISTORY / PAST EVENTS
- The LIVE page links to past-events.html.
- The archive automatically lists every show whose date is before the current date
  in Europe/Berlin, newest first. It includes public and private show records.
- Archive filters: free-text search, year selection and sort direction.
- When a scheduled show date passes, it moves from upcoming listings into the archive.

TICKETDESK 2.0
- tickets.html is now a separate event-discovery and ticket portal.
- Features: live event search, public/private filters, sorting, saved events, local
  watchlist, event-detail views, event sharing, .ics calendar export and a local cart UI.
- Saved events and cart contents are stored only in the visitor's browser (localStorage).
  They are not tied to an account and are not synced across devices.
- Ticket types can be configured on a show in data.js using ticketTypes, for example:
    ticketTypes: [
      { id: "standard", name: "Standard", description: "General Admission",
        price: 25.00, remaining: 100, available: true }
    ]
- The checkout button only opens a configured show.checkoutUrl. The current
  Kleinwalsertal show has no ticket price, ticket stock or checkout URL, so sales
  intentionally remain disabled.
- A production ticket system still needs a backend for secure payments, order records,
  inventory and capacity locking, unique/rotating QR tickets, email confirmations,
  account login, ticket transfer and resale, refunds, and venue/seat maps.
  Do not advertise a purchase as complete until that backend is connected.
- For a real sale with quantity selection, connect a server endpoint that creates a
  payment session from the validated basket and decrements inventory atomically.

NEW FILES
- past-events.html / archive.js: automatic completed-show archive.
- tickets.html / ticket-shop.js / ticket-shop.css: TicketDesk discovery and event detail UI.
