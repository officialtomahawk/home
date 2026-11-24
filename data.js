/* ===== TOMAHAWK — editable content =====
   Add / change releases, sets and shows here. No other file needs to be touched. */
window.TOMAHAWK = {
  soundcloud: "https://soundcloud.com/officialtomahawk",
  isleUrl: "https://isle-records.github.io/home/#/sessions",

  /* cover: null  -> a red placeholder tile is shown
     url:   null  -> the TOMAHAWK SoundCloud profile is played instead */
  releases: [
    { title: "James Hype - Confession TOMAHAWK Remix", type: "Remix",    cover: "assets/covers/confession-tomahawk-remix.jpg",                           url: null },
    { title: "Cosmic Motion",                          type: "Extended", cover: "assets/covers/cosmic-motion.jpg", url: "https://soundcloud.com/officialtomahawk/cosmic-motion" },
    { title: "Wide Awake",                             type: "Single",   cover: "assets/covers/wide-awake.jpg",    url: "https://soundcloud.com/officialtomahawk/wide-awake" },
    { title: "Voyage d’Été",                           type: "Single",   cover: "assets/covers/voyage-d-ete.jpg",  url: "https://soundcloud.com/officialtomahawk/voyage-d-t-1" },
    { title: "MOMENTUM",                               type: "Single",   cover: "assets/covers/momentum.jpg",      url: "https://soundcloud.com/officialtomahawk/momentum-09-07-26-19-04" }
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
     title / info   -> optional headline and extra text for the event page */
  shows: [
    { date: "2026-11-27", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-11-29", city: "Bochum",     country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-12-04", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-12-12", city: "Düsseldorf", country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2026-12-19", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2027-01-09", city: "Cologne",       country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" },
    { date: "2027-01-16", city: "Essen",      country: "Germany", cc: "DE", region: "NRW", type: "Private Show", private: true, ticketUrl: "", info: "" }
  ]
};
