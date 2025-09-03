'use client'
import React, { useState } from 'react'

export default function LoginPage() {
  const [appId, setAppId] = useState('')
  const [secret, setSecret] = useState('')
  const [redirectUri, setRedirectUri] = useState('')
  const [stateVal, setStateVal] = useState('state_' + Math.random().toString(36).slice(2,9))

  function openFyersAuth() {
    if (!appId || !redirectUri) {
      alert('Please fill FYERS_APP_ID and REDIRECT_URI before continuing.')
      return
    }
    // Construct FYERS Auth URL (v3)
    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      response_type: 'code',
      state: stateVal,
      scope: 'openid',
      nonce: Math.random().toString(36).slice(2,12)
    })
    const url = 'https://api.fyers.in/api/v3/generate-authcode?' + params.toString()
    // Open auth in a new tab for user to login
    window.open(url, '_blank')
  }

  return (
    <div style={{maxWidth: 720, margin: '40px auto', padding: 20}}>
      <h1>FYERS Quick Login</h1>
      <p>Fill your FYERS App credentials and Redirect URI then click <strong>Open FYERS Login</strong>.</p>

      <label style={{display:'block',marginTop:12}}>FYERS_APP_ID</label>
      <input value={appId} onChange={e=>setAppId(e.target.value)} style={{width:'100%',padding:8}} placeholder="e.g. ABCDE123-100" />

      <label style={{display:'block',marginTop:12}}>FYERS_SECRET_KEY (optional for client-side)</label>
      <input value={secret} onChange={e=>setSecret(e.target.value)} style={{width:'100%',padding:8}} placeholder="Secret (you'll also set this on server/.env)" />

      <label style={{display:'block',marginTop:12}}>REDIRECT_URI</label>
      <input value={redirectUri} onChange={e=>setRedirectUri(e.target.value)} style={{width:'100%',padding:8}} placeholder="https://your-vercel-app.vercel.app/api/callback" />

      <div style={{marginTop:18}}>
        <button onClick={openFyersAuth} style={{padding:'10px 16px', fontSize:16}}>Open FYERS Login</button>
      </div>

      <hr style={{marginTop:20}} />
      <p>After successful login Fyers will redirect to the <code>redirect_uri</code>. The callback route in this project saves the incoming query parameters (auth code) so you can exchange it for an access token.</p>
    </div>
  )
}