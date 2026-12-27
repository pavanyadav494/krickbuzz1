# krickbuzz

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/15a92d8d-9788-4fcb-9d23-8d7074ec91f1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## API contract

- `GET /api/health`
- `POST /api/auth/signup` - `{email, password, name}`
- `POST /api/auth/login` - `{email, password}` - returns a bearer token
- `GET /api/matches`
- `GET /api/matches/:id/balls?since=<seq>`
- `POST /api/matches/:id/predictions` - bearer auth, `{innings, over, bucket}`
- `GET /api/matches/:id/leaderboard`
- `GET|POST /api/matches/:id/chat` - chat posts require bearer auth
- `POST /api/matches/:id/ask` - bearer auth, `{question}`
- `POST /api/matches/:id/simulate` - admin bearer auth
- `GET /ws?matchId=<id>&since=<seq>` - replay endpoint for reconnecting clients

The live match is available as `demo`. Predictions are scored as over-complete deliveries are simulated: 10 points for the exact bucket and 3 points for an adjacent bucket. Chat accepts at most five messages per 10 seconds and rejects abusive text with HTTP 422.

## Deploy to Vercel

Import `pavanyadav494/krickbuzz1` as a Vercel project. The Vite/Nitro build is configured for Vercel; use `npm install` and `npm run build`.

Configure these environment variables in Vercel (Production and Preview as needed), using the values from your private `.env` file:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Do not commit `.env` files. Note: local demo accounts and fan data are stored under `.data/`, which is ignored by Git and is not durable on serverless hosting. Configure a persistent production auth/data store before relying on accounts or fan data in a public deployment.
