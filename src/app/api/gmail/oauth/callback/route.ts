import { NextResponse } from 'next/server'
import { google } from 'googleapis'

export async function GET(request: Request) {
  const url = new URL(request.url)
  console.log('OAuth callback URL:', url.toString())
  const code = url.searchParams.get('code')

  if (!code) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 })
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI, // same as your registered redirect
  )

  try {
    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    console.log('OAuth tokens:', tokens)

    const redirectUrl = new URL('/', request.url).toString()
    const res = NextResponse.redirect(redirectUrl)
    res.cookies.set('gmail_access', tokens.access_token, {
        httpOnly: true,
        secure: false, // true in prod (HTTPS)
        path: '/',
        maxAge: tokens?.expiry_date, // usually 3600
    })

    if (tokens.refresh_token) {
        res.cookies.set('gmail_refresh', tokens.refresh_token, {
        httpOnly: true,
        secure: false,
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        })
    }

    res.cookies.set('connected', '1', {
        httpOnly: false,
        path: '/',
    })

    return res
  } catch (error) {
    console.error('Error exchanging code:', error)
    return NextResponse.json({ error: 'Failed to exchange code' }, { status: 500 })
  }
}