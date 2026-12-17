# MarketPulse: Finance Dashboard & Stock Market Intelligence Platform

React + Vite + Tailwind CSS + Recharts app powered by the Finnhub API. A Vercel serverless function (`api/finnhub.js`) proxies every request so the API key never reaches the browser.

## Features
- Dashboard: index ETFs, popular stocks (sortable, paginated), gainers/losers, heatmap, sector performance, recently viewed
- Stock search and detail: profile, quote, OHLC + volume chart with ranges, company news
- Compare up to 4 stocks (percentage change chart + live quote table)
- Watchlist and favourites, simulated portfolio (add/edit/remove, gains, returns), price alerts with in-app notifications
- Market news (categories + filter), earnings and IPO calendar, USD currency rates
- Light/dark theme, responsive layout, skeleton loaders, error and empty states
- LocalStorage: watchlist, portfolio, alerts, recently viewed, theme

## Free-tier notes (no fabricated data)
- Finnhub's `stock/candle` (historical data) may return 403 on free plans. The app then shows a clear message and falls back to live quote data.
- Index data is not on the free plan, so SPY/QQQ/DIA ETFs and sector ETFs (XLK, XLF...) are used as proxies and labelled as such.
- Gainers/losers and heatmap are computed from a fixed list of popular US stocks, not the whole market.
- Quotes have no volume field; volume appears in the candle chart when available.
- Free limit is 60 calls/min. The app caches responses and refreshes every 60 seconds.

## Local development
```bash
npm install
cp .env.example .env        # add your key as FINNHUB_API_KEY
npx vercel dev              # runs the frontend AND the /api function
```
(`npm run dev` alone serves only the frontend, so API calls will fail.)

## Deploy
1. Push to a public GitHub repo (`.env` is git-ignored; only `.env.example` is committed).
2. In Vercel: Add New Project, import the repo. Framework preset: Vite, build `npm run build`, output `dist`.
3. Settings > Environment Variables: add `FINNHUB_API_KEY` (no `VITE_` prefix). Redeploy.
4. Open the live URL and test; in DevTools > Network confirm requests go to `/api/finnhub` and no token appears.

## Structure
`api/` serverless proxy · `src/services` API client + cache · `src/hooks` · `src/components` · `src/pages` · `src/context.jsx` app state

Educational use only. Not financial advice. No real trades are executed.
