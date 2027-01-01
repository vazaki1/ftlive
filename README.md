# FTLive

Installable web app for local football leagues.

## Run it
    npm install
    npm run dev          # http://localhost:3000
    npm run build && npm start   # needed to test install and offline

## Put it online (Cloudflare)
1. In the Cloudflare dashboard open Workers & Pages, create an application and import this repository.
2. Project name: `ftlive`
3. Build command: `npm run cf:build`
4. Deploy command: `npx opennextjs-cloudflare deploy`
5. Add the build variable NEXT_PUBLIC_SITE_URL with your site's address, then redeploy.

Test on Cloudflare's runtime locally with `npm run preview`.
Pages are rendered on each request; no page cache is set up yet.

## Add a league and its matches
Edit `lib/catalogue/mock.ts`. Teams, fixtures and scores there are made up.

## Use a real stream
1. Get written permission, then set `rightsConfirmed: true` for that league or channel.
2. Add your video provider's host name to `lib/hosts.json` (`hls` or `embed`).
3. Set the source: `kind: "hls"` with the `.m3u8` address, or `kind: "embed"` with the embed address.
4. An HLS provider must allow your site to load its files (CORS).

Give a match two or more sources from different providers to get automatic switching.
Quality choice and data saver work with multi-quality HLS. Captions appear in the video's
own menu when the stream includes them. `public/test-hls` is a made-up test stream.

## Live scores (football, NBA, NFL)
Get a key at https://dashboard.api-football.com. In Cloudflare open the project, then
Settings > Variables and Secrets, and add the secrets
`API_FOOTBALL_KEY`, `API_NBA_KEY` and `API_NFL_KEY`. A sport without its key shows
"not set up yet". Never commit a key.

With a key set, the home page, schedule and match pages show real fixtures and scores in place
of the samples. Today refreshes every 20 minutes and other days every 6 hours, to stay within
the free plan's 100 requests a day per sport. These matches have no video.
On a paid plan, add the variable `SCORES_REFRESH_SECONDS` (for example 60).
Results are shared between visitors through the `SCORES_KV` store, created on deploy.

Open pages re-read their data every minute while on screen. The provider is only called when the
saved copy is older than the refresh time above.

## Ads
`AdSlot` in `components/ui.tsx` is an empty reserved box. Your ad network's script and
hosts must also be allowed in `next.config.mjs`. Add a privacy notice before turning ads on.

## Not built yet
League tables, a screen for entering scores, Luganda.

## Still to test
Installing on a real Android phone, iPhone and Windows PC; speed on a slow connection.
