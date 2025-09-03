import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

type Params = Record<string, string>

const TRY_URLS = [
  'https://api-t1.fyers.in/api/v3/validate-authcode',
  'https://api.fyers.in/api/v3/validate-authcode',
  'https://api.fyers.in/api/v2/validate-authcode'
]

async function tryExchange(code: string, appId: string, secret: string, redirect_uri: string) {
  const projectRoot = process.cwd()
  const outFile = path.join(projectRoot, 'data', 'access_token_response.json')

  // Prepare variants of appHash commonly used by community examples
  const variants = [
    crypto.createHash('sha256').update(`${appId}:${secret}`).digest('hex'),
    crypto.createHash('sha256').update(`${appId}${secret}`).digest('hex'),
    crypto.createHash('sha256').update(`${appId}-${secret}`).digest('hex')
  ]

  for (const url of TRY_URLS) {
    for (const appHash of variants) {
      try {
        // Build payload -- include a few fields FYERS variants may expect.
        const payload = {
          grant_type: 'authorization_code',
          code: code,
          appIdHash: appHash,
          appId: appId,
          redirect_uri: redirect_uri
        }
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await resp.json().catch(()=>({error:'invalid-json'}))
        // Save response regardless of success for debugging.
        fs.writeFileSync(outFile, JSON.stringify({ url, payload, status: resp.status, data }, null, 2))
        if (resp.ok && data && (data.access_token || data.id_token || data.token)) {
          return { ok: true, url, data }
        }
      } catch (err) {
        // write minor log and continue trying
        try { fs.appendFileSync(path.join(projectRoot,'data','exchange_errors.log'), String(err) + '\n') } catch(_) {}
      }
    }
  }
  // If all failed, save last known state
  return { ok: false }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const params: Params = Object.fromEntries(url.searchParams.entries())

    // Save the received query params to data/auth_code.json
    const projectRoot = process.cwd()
    const dataDir = path.join(projectRoot, 'data')
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir)
    const authFile = path.join(dataDir, 'auth_code.json')
    fs.writeFileSync(authFile, JSON.stringify(params, null, 2))

    // If environment variables are present, try to exchange the auth code immediately
    const APP_ID = process.env.FYERS_APP_ID || process.env.NEXT_PUBLIC_FYERS_APP_ID
    const SECRET = process.env.FYERS_SECRET_KEY
    const REDIRECT_URI = process.env.FYERS_REDIRECT_URI || params.redirect_uri || process.env.NEXT_PUBLIC_FYERS_REDIRECT_URI

    let exchangeResult: any = null
    if (APP_ID && SECRET && REDIRECT_URI) {
      const code = params.code || params.auth_code || params.authcode || params.authorization_code
      if (code) {
        exchangeResult = await tryExchange(code, APP_ID, SECRET, REDIRECT_URI)
      } else {
        exchangeResult = { ok: false, reason: 'no_code_found_in_query_params' }
      }
    } else {
      exchangeResult = { ok: false, reason: 'missing_env_vars_or_redirect' }
    }

    const html = `
      <html>
        <head><title>FYERS Callback Received</title></head>
        <body style="font-family:system-ui,Arial; padding:24px;">
          <h1>FYERS Callback Received ✅</h1>
          <p>Query parameters saved to <strong>/data/auth_code.json</strong>.</p>
          <pre>${JSON.stringify(params, null, 2)}</pre>

          <h2>Auto-exchange attempt</h2>
          <pre>${JSON.stringify(exchangeResult, null, 2)}</pre>

          <p>The exchange response (if any) is saved to <strong>/data/access_token_response.json</strong>.</p>
          <p>You can fetch the saved token JSON at <code>/api/token</code> (returns JSON).</p>
        </body>
      </html>
    `
    return new NextResponse(html, { headers: { 'content-type': 'text/html' } })
  } catch (err) {
    return new NextResponse('Error processing callback: ' + String(err), { status: 500 })
  }
}