# FYRES-EYE - FYERS Login & Token helper

This repository contains a Next.js app (App Router) with a simple FYERS login page and a callback route.
The goal: make it easy to get the FYERS auth code and exchange it for an access token.

IMPORTANT: FYERS APIs and endpoints change frequently. The provided scripts are best-effort helpers. If FYERS changes endpoints, consult https://myapi.fyers.in/

## Quick steps

1. Copy `.env.example` to `.env` and fill `FYERS_APP_ID`, `FYERS_SECRET_KEY`, and `FYERS_REDIRECT_URI`.
2. Deploy this project to Vercel (or run locally). Make sure the `FYERS_REDIRECT_URI` is the full URL to this project's `/api/callback` route.
3. Open the app `/login` page, fill `FYERS_APP_ID` and `REDIRECT_URI`, and click **Open FYERS Login**.
4. Complete login on FYERS site. Fyers will redirect to your `REDIRECT_URI` and the callback route will save the query parameters to `/data/auth_code.json`.
5. Run locally on your machine (or server):
   ```bash
   npm install
   node ./scripts/exchange_token.js
   ```
   This will attempt to exchange the saved auth code for an access token and save the response to `/data/access_token_response.json`.
6. When you have the access token, add it to your environment or use it in the app to fetch FYERS data.

## Notes & debugging tips
- If the auth flow fails try `https://api.fyers.in/api/v3/generate-authcode` with your client_id and redirect_uri directly in browser to see the login page.
- If `exchange_token.js` errors, check the `data` folder for `auth_code.json` and ensure your `.env` values are correct. FYERS community forum and docs: https://fyers.in/community and https://myapi.fyers.in/
- The callback currently saves the query params to `/data/auth_code.json`. This is intentional to make token exchange clearer. Do not expose these files in production.

## Auto-exchange on callback (added)

This project now attempts to automatically exchange the FYERS auth code for an access token **on the server-side** when the `/api/callback` route is invoked, if the following environment variables are set in your deployment or local `.env`:

- `FYERS_APP_ID` (or `NEXT_PUBLIC_FYERS_APP_ID`)
- `FYERS_SECRET_KEY`
- `FYERS_REDIRECT_URI`

If these are present and the redirect contains an authorization code, the server will try multiple common FYERS v3 endpoints and app-hash variants and save the response to `/data/access_token_response.json`. You can view the saved response in the browser via `/api/token` which returns a JSON summary.

If exchange fails, check `/data/exchange_errors.log` (if created) and `/data/access_token_response.json` for debugging details.