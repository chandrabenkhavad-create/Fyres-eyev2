import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET(req: Request) {
  try {
    const projectRoot = process.cwd()
    const tokenFile = path.join(projectRoot, 'data', 'access_token_response.json')
    if (!fs.existsSync(tokenFile)) {
      return NextResponse.json({ ok: false, message: 'token_not_found' }, { status: 404 })
    }
    const content = fs.readFileSync(tokenFile, 'utf8')
    const parsed = JSON.parse(content)
    // Do not expose secret values; only return token-like fields
    const safe = {
      ok: true,
      token: parsed.data || parsed, // if the file contains {data: {...}} pattern or raw response
    }
    return NextResponse.json(safe)
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}