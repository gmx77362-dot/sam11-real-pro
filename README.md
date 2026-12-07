# Sam11 Real Pro v1.1 — Forex Real Market analyzer

A responsive reference-inspired web app with a Node/Express backend proxy to Twelve Data. OTC instruments are excluded.

## Included
- Dark purple web UI: Dashboard, Analyzer, Signals, History, Profile
- Server-side Twelve Data API integration; API key stays on the server
- Major Forex pair allowlist
- 1m, 5m, 15m, 1h and 4h candle retrieval
- Candlestick chart
- EMA20/EMA50, RSI(14), MACD and Bollinger calculations
- Transparent CALL / PUT / WAIT rule score
- Short API cache
- Docker deployment starter

## Run locally
1. Install Node.js 18 or newer.
2. Copy `.env.example` to `.env`.
3. Create your own Twelve Data account and put your key in `.env` as `TWELVE_DATA_API_KEY=...`.
4. Run `npm install`, then `npm start`.
5. Open `http://localhost:3000`.

## Public website licensing
A valid API key alone does not grant public redistribution rights. Confirm in writing that your provider plan/license permits displaying live Forex data to public website visitors in your target region, including any attribution and user limits. Check current terms:
- https://twelvedata.com/pricing
- https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage
- https://support.twelvedata.com/en/articles/12647398-attribution-guidelines-for-using-twelve-data

## Important limitations
This is not yet a complete public SaaS product. It does not include user accounts, admin tools, persistent signal history, billing/subscriptions, email verification, password reset, privacy/terms pages, or production monitoring. Those require further implementation and deployment configuration.

The signal is a basic rule-based indicator summary, not machine-learning AI, not investment advice, and not a guarantee. Backtest with realistic spread/slippage and paper-trade before considering live use. It does not place trades automatically or verify broker execution.
