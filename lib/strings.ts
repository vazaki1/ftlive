export const SITE = process.env.NEXT_PUBLIC_SITE_NAME ?? "FTLive";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const TIME_ZONE = "Africa/Kampala";

export const t = {
  tagline: "Local football, live",
  live: "Live now",
  upcoming: "Coming up today",
  results: "Results",
  leagues: "Leagues",
  noLive: "No match is live right now.",
  noFixtures: "No fixtures yet.",
  noStream: "There is no stream for this match yet.",
  notPlaying: "Video not playing? Try another stream",
  offline: "You're offline. Video needs a connection.",
  offlineBanner: "You're offline. Scores and times may be out of date.",
  retry: "Try again",
  install: "Install FTLive",
  iosHint: "To install: tap Share, then “Add to Home Screen”.",
  dismiss: "Not now",
  bigScreen: "Big screen",
  close: "Close",
  rotate: "Turn your phone sideways. If nothing changes, turn off rotation lock.",
  unavailable: "Unavailable",
  ad: "Advertisement",
  updated: "Updated",
  demo: "Demo: the teams, scores and streams here are made up.",
  demoNote: "Local league matches and streams are demo data for now.",
  status: { scheduled: "Upcoming", live: "Live", finished: "Full time", abandoned: "Abandoned" },
};
