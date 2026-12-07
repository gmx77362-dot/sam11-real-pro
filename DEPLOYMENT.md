# Deployment notes

This is a Node/Express starter with a Twelve Data server-side proxy and rule-based Forex analysis.

## Before deploying
1. Confirm that your market-data provider plan permits the exact public display/redistribution you intend. Do not assume a free/personal API plan allows a public signal website.
2. Create a Twelve Data API key and store it only as a server environment variable named `TWELVE_DATA_API_KEY`.
3. Deploy the project using Docker (for example, Render or another Node/Docker host).
4. Set `NODE_ENV=production`.
5. Confirm `/api/health` reports `configured: true`.
6. Open the website and test several pairs/timeframes; verify provider timestamps, timezone, data delays and quotas.

## Current limitations
- No user registration/login, admin dashboard, persistent user signal history, payment/subscription system, email verification, or password reset.
- Signal engine is a simple technical-rule example, not an AI model and not a verified profitable strategy.
- The chart and signals require a valid provider key and provider access for each requested instrument/timeframe.
- No automatic broker order execution.
- This starter needs security review, privacy/terms pages, monitoring, backups and persistent database storage before a public launch.

Never commit `.env`, expose the API key in browser code, or paste it into public chats.
