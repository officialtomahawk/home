/* ===== TOMAHAWK — editable content =====
   Add / change releases, sets and shows here. No other file needs to be touched.
   Release date format: YYYY-MM-DD. A dated release appears automatically at
   00:00 Europe/Berlin on its release date. Leave date empty only for catalogue
   entries whose original release date is not recorded here. */
window.TOMAHAWK = {
  soundcloud: "https://soundcloud.com/officialtomahawk",
  isleUrl: "https://isle-records.github.io/home/#/sessions",

  /* Scheduled releases stay hidden until their release date. */
  releases: [
    { title: "MOMENTUM - 2027 Rework",             type: "Rework", date: "2027-01-01", cover: "assets/covers/momentum-2027-rework.png",       url: "https://soundcloud.com/officialtomahawk/momentum-2027-rework" },
    { title: "Passion - Unforgetable Edit",         type: "Edit",   date: "2026-12-30", cover: "assets/covers/passion-unforgetable-edit.png",  url: "https://soundcloud.com/officialtomahawk/passion-unforgetable" },
    { title: "Passion",                             type: "Single", date: "2026-12-28", cover: "assets/covers/passion-cover.png",                url: "https://soundcloud.com/officialtomahawk/passion" },
    { title: "Kölsch - Grey - TOMAHAWK Edit",        type: "Edit",   date: "2026-12-21", cover: "assets/covers/koelsch-grey-tomahawk-edit.png",  url: "https://soundcloud.com/officialtomahawk/ko-lsch-grey-tomahawk-edit" },
    { title: "Still Sleepless - TOMAHAWK Edit",     type: "Edit",   date: "2026-12-11", cover: "assets/covers/still-sleepless-tomahawk-edit.png", url: "https://soundcloud.com/officialtomahawk/still-sleepless-tomahawk-edit" },
    { title: "Love Again",                          type: "Single", date: "2026-12-06", cover: "assets/covers/love-again-cover.webp",            url: "https://soundcloud.com/officialtomahawk/love-again" },
    { title: "Eternal Symphony",                    type: "Single", date: "2026-12-05", cover: "assets/covers/eternal-symphony-cover.png",       url: "https://soundcloud.com/officialtomahawk/eternalsymphony" },

    /* Earlier catalogue entries: original dates have not been supplied. */
    { title: "James Hype - Confession TOMAHAWK Remix", type: "Remix",    cover: "assets/covers/confession-tomahawk-remix.jpg", url: null },
    { title: "Cosmic Motion",                          type: "Extended", cover: "assets/covers/cosmic-motion.jpg", url: "https://soundcloud.com/officialtomahawk/cosmic-motion" },
    { title: "Wide Awake",                             type: "Single",   cover: "assets/covers/wide-awake.jpg", url: "https://soundcloud.com/officialtomahawk/wide-awake" },
    { title: "Voyage d’Été",                           type: "Single",   cover: "assets/covers/voyage-d-ete.jpg", url: "https://soundcloud.com/officialtomahawk/voyage-d-t-1" },
    { title: "MOMENTUM",                               type: "Single",   cover: "assets/covers/momentum.jpg", url: "https://soundcloud.com/officialtomahawk/momentum-09-07-26-19-04" }
  ],

  sets: [
    { title: "ISLE MUSIC VOL.2 - November 2026", type: "DJ Set", date: "2026-11-21", genre: "House / Tech House", duration: "",
      cover: "assets/covers/isle-music-series-cover.jpg",
      url: "https://soundcloud.com/isle-records-116286349/isle-music-vol-2-november-2026" },
    { title: "ISLE MUSIC VOL.1 - October 2026",  type: "DJ Set", date: "2026-10-18", genre: "House / Tech House", duration: "1:04:29",
      cover: "assets/covers/isle-music-series-cover.jpg",
      url: "https://soundcloud.com/isle-records-116286349/tomahawk-live-music-isle-oct" }
  ],

  /* PLACEHOLDER DATES — replace with the real shows. Past dates hide themselves automatically.
     private: true  -> event page shows "Private Show" (lock), no ticket link
     ticketUrl      -> for public shows: link to the ticket shop (set private:false)
     city: English name, country: English name, cc: 2-letter country code (flag)
     title / info   -> optional headline and extra text for the event page
     ticketTypes    -> optional array of {id,name,description,price,remaining,available}
     checkoutUrl    -> hosted checkout URL; without it the portal will not claim a sale */
  shows: [
    { date: "2026-11-27", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-11-29", city: "Bochum",     country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-12-04", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-12-12", city: "Düsseldorf", country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-12-19", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2027-01-09", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2027-01-16", city: "Essen",      country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { id: "kleinwalsertal-2026-12-31", date: "2026-12-31", title: "NEW YEAR'S EVE SHOW", city: "Kleinwalsertal", country: "Austria", cc: "AT", region: "Vorarlberg", type: "Public Show", private: false, soldOut: true, ticketUrl: "tickets.html?event=kleinwalsertal-2026-12-31", venue: "Panorama Eventhalle Riezlern", doorsTime: "21:00", endTime: "01:00", timeZone: "Europe/Vienna", ticketPrice: null, checkoutUrl: "", preActs: [ { name: "MR.M", role: "Pre-Act", time: "21:15–22:00" }, { name: "serva.wav", role: "Pre-Act", time: "22:00–22:45" } ], headlineAct: { name: "TOMAHAWK", role: "Headliner", time: "23:00–01:00" }, lineupLabel: "CONFIRMED LINE-UP", info: "New Year's Eve in the Kleinwalsertal. Doors open at 21:00. The event finishes at 01:00 on New Year's Day." }
  ]
};
