# FTLive

Installable web app for local football leagues.

## Run it
    npm install
    npm run dev          # http://localhost:3000
    npm run build && npm start   # needed to test install and offline

## Put it online (Vercel)
1. Upload this folder to a GitHub repository.
2. In Vercel, choose "Add New Project" and import it.
3. Set NEXT_PUBLIC_SITE_URL to your site's address, then redeploy.

## Add a league and its matches
Edit `lib/catalogue/mock.ts`. Teams, fixtures and scores there are made up.

## Use a real stream
1. Get the league's written permission.
2. Set `rightsConfirmed: true` for that league.
3. Set the stream's `embed` to `https://www.youtube-nocookie.com/embed/VIDEO_ID`.

Other video hosts are blocked. To add one, update `lib/embed.ts` and `next.config.mjs`.

## Ads
`AdSlot` in `components/ui.tsx` is an empty reserved box. Your ad network's script and
hosts must also be allowed in `next.config.mjs`. Add a privacy notice before turning ads on.

## Not built yet
League tables, team pages, a screen for entering scores, Luganda.

## Still to test
Installing on a real Android phone, iPhone and Windows PC; speed on a slow connection.
