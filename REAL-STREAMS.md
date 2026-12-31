# Adding a real match

Edit `data/live.json` on GitHub (pencil icon, then "Commit changes"). Cloudflare rebuilds
the site. While the file has no matches, the demo matches are shown.

```json
{
  "leagues": [
    { "id": "shack", "name": "Shack League", "area": "Kampala", "sport": "Football", "rightsConfirmed": true }
  ],
  "matches": [
    {
      "league": "shack",
      "home": "Home team name",
      "away": "Away team name",
      "venue": "Ground name",
      "kickoff": "2027-01-02 16:00",
      "status": "live",
      "score": [0, 0],
      "streams": [{ "url": "https://www.youtube.com/live/VIDEO_ID" }]
    }
  ]
}
```

- `rightsConfirmed`: set to `true` only when you have written permission. Otherwise nothing plays.
- `status`: `scheduled`, `live`, `finished` or `abandoned`. Streams play only when it is `live`.
- `kickoff`: Uganda time.
- `streams`: add a second one as a backup. Automatic switching works for `.m3u8` links, not YouTube.
- An `.m3u8` link also needs its host name (such as `video.example.com`) in the `hls` list in
  `lib/hosts.json`, and the provider must allow your site to load it (CORS).
- A YouTube stream must have embedding turned on.
