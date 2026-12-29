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

TICKETDESK — STANDALONE PORTAL
- tickets.html is a separate TicketDesk experience with its own visual identity and logo.
- The only link from TicketDesk to the TOMAHAWK artist website is the TOMAHAWK ↗ button in the top-right header.
- TicketDesk does not load data.js, the TOMAHAWK private show list or the TOMAHAWK past-events archive.
- The TicketDesk catalogue is maintained independently in ticketdesk-data.js.
- Only published public events are accepted. Private events and past events are excluded; an event disappears from TicketDesk after its date and is not moved into a TicketDesk archive.

TICKETDESK FUNCTIONS
- Clean responsive event discovery layout, compact grid/list toggle and light/dark theme.
- Live search across event, venue, location, organizer and tags; recent searches and keyboard shortcut (/).
- Filters for upcoming date ranges, country, category, ticket status and saved events.
- Sorting by date, city and lowest ticket price.
- Persistent browser watchlist, watchlist export/import and recently viewed events.
- Compare up to three events side by side.
- Event detail pages with local-time date display, countdown, tags and event information.
- Optional browser reminder notifications. These work only while TicketDesk is open in an active browser; they are not background push or email notifications.
- Add-to-calendar (.ics), native share / copy-link fallback, map directions and print view.
- Persistent cart, ticket quantities, stock limits, remove-item / clear-cart controls and subtotal/fee breakdown when ticket categories are configured.
- Checkout remains disabled until a real secure checkout URL / backend is configured by the event organiser. No payment or ticket issuance is simulated.

ADDING A PUBLIC EVENT
Edit ticketdesk-data.js and add an object to window.TICKETDESK_EVENTS. Use visibility: "public", published: true, an ISO date (YYYY-MM-DD), a unique id and accurate event information. Add ticketTypes and checkoutUrl only after ticket prices, stock and a real hosted checkout have been confirmed. Do not copy private shows or past shows from data.js.

TICKETDESK LOGO
- assets/ticketdesk-logo.png is the supplied TD mark prepared as a transparent PNG for the dark header.
- assets/ticketdesk-logo-original.png preserves the uploaded original.
