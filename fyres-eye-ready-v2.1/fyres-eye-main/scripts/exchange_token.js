/**
 * scripts/exchange_token.js
 * Node script to exchange saved auth code (from /data/auth_code.json) for FYERS access token.
 *
 * IMPORTANT:
 * - Fill .env or set env vars: FYERS_APP_ID, FYERS_SECRET_KEY, FYERS_REDIRECT_URI
 * - After logging in via the login page, Fyers will redirect and save auth code to /data/auth_code.json
 * - Then run: node ./scripts/exchange_token.js
 *
 * This script is a best-effort example using known community approaches for FYERS API v3.
 * FYERS may change endpoints; consult https://myapi.fyers.in/ if you see errors.
 */

const fs = require('fs')
const path = require('path')
const axios = require('axios').default
const crypto = require('crypto')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

async function main() {
  const projectRoot = path.join(__dirname, '..')
  const dataFile = path.join(projectRoot, 'data', 'auth_code.json')
  if (!fs.existsSync(dataFile)) {
    console.error('Auth code file not found at ./data/auth_code.json. Complete the login first.')
    process.exit(1)
  }
  const params = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
  const code = params.code || params.auth_code || params.authcode || params.authorization_code
  if (!code) {
    console.error('No auth code found in data file. Contents:', params)
    process.exit(1)
  }

  const APP_ID = process.env.FYERS_APP_ID
  const SECRET = process.env.FYERS_SECRET_KEY
  const REDIRECT_URI = process.env.FYERS_REDIRECT_URI

  if (!APP_ID || !SECRET || !REDIRECT_URI) {
    console.error('Missing environment variables. Please create .env with FYERS_APP_ID, FYERS_SECRET_KEY, FYERS_REDIRECT_URI')
    process.exit(1)
  }

  // Many community examples use a sha256 of "APP_ID:SECRET" (or "APP_ID+SECRET") for v3 endpoints.
  // We'll compute both variants and try the common v3 endpoint(s).
  const variants = [
    crypto.createHash('sha256').update(`${APP_ID}:${SECRET}`).digest('hex'),
    crypto.createHash('sha256').update(`${APP_ID}${SECRET}`).digest('hex'),
    crypto.createHash('sha256').update(`${APP_ID}-${SECRET}`).digest('hex')
  ]

  const tryUrls = [
    'https://api-t1.fyers.in/api/v3/validate-authcode',
    'https://api.fyers.in/api/v3/validate-authcode',
    'https://api.fyers.in/api/v2/validate-authcode'
  ]

  let lastErr = null

  for (const url of tryUrls) {
    for (const appHash of variants) {
      try {
        console.log('Trying', url, 'with appHash variant...')
        const payload = {
          grant_type: 'authorization_code',
          // Fyers examples differ. We'll include multiple fields to increase the chance of compatibility.
          code: code,
          appIdHash: appHash,
          appId: APP_ID,
          redirect_uri: REDIRECT_URI
        }
        const resp = await axios.post(url, payload, { timeout: 15000 })
        console.log('Response status:', resp.status)
        console.log('Response data:', JSON.stringify(resp.data, null, 2))
        // Save token to file for later use
        const out = path.join(projectRoot, 'data', 'access_token_response.json')
        fs.writeFileSync(out, JSON.stringify(resp.data, null, 2))
        console.log('Saved token response to', out)
        return
      } catch (err) {
        lastErr = err
        console.error('Attempt failed:', err && err.response ? err.response.status : err.message)
        if (err.response && err.response.data) console.error('Response body:', err.response.data)
      }
    }
  }

  console.error('All attempts failed. Last error:', lastErr && lastErr.message)
  process.exit(1)
}

main()