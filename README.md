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
1. Get the league's written permission.
2. Set `rightsConfirmed: true` for that league.
3. Set the stream's `embed` to `https://www.youtube-nocookie.com/embed/VIDEO_ID`.

Other video hosts are blocked. To add one, update `lib/embed.ts` and `next.config.mjs`.

## Live scores (football, NBA, NFL)
Get a key at https://dashboard.api-football.com. In Cloudflare open the project, then
Settings > Variables and Secrets, and add the secrets
`API_FOOTBALL_KEY`, `API_NBA_KEY` and `API_NFL_KEY`. A sport without its key shows
"not set up yet". Never commit a key.

Scores refresh every 15 minutes to stay within the free plan's 100 requests a day per sport.
On a paid plan, add the variable `SCORES_REFRESH_SECONDS` (for example 60).
Results are shared between visitors through the `SCORES_KV` store, created on deploy.

## Ads
`AdSlot` in `components/ui.tsx` is an empty reserved box. Your ad network's script and
hosts must also be allowed in `next.config.mjs`. Add a privacy notice before turning ads on.

## Not built yet
League tables, team pages, a screen for entering scores, Luganda.

## Still to test
Installing on a real Android phone, iPhone and Windows PC; speed on a slow connection.
