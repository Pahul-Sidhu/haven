import { cookies } from 'next/headers'

function getMessageBody(payload: any): string {
  // Recursively traverse payload parts to find the text/plain or text/html content
  if (!payload) return ''
  if (payload.parts) {
    for (const part of payload.parts) {
      const result = getMessageBody(part)
      if (result) return result
    }
  }

  if (payload.mimeType === 'text/plain' || payload.mimeType === 'text/html') {
    const data = payload.body?.data
    if (!data) return ''
    // Gmail API returns body as base64url encoded string
    const decoded = Buffer.from(data, 'base64').toString('utf-8')
    return decoded
  }

  return ''
}

export async function GET() {
  const accessToken = (await cookies()).get('gmail_access')?.value

  if (!accessToken) {
    return new Response('Not connected', { status: 401 })
  }

  // 🗓️ Messages received today
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  const after = Math.floor(midnight.getTime() / 1000)
  const query = `after:${after}`

  // 1️⃣ Get message list
  const listRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&q=${encodeURIComponent(query)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  )

  if (!listRes.ok) {
    return new Response('Failed to fetch message list', { status: listRes.status })
  }

  const listData = await listRes.json()
  if (!listData.messages) return Response.json([])

  // 2️⃣ Fetch full message bodies
  const messages = await Promise.all(
    listData.messages.map(async (msg: any) => {
      const res = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=full`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      )
      const data = await res.json()
      console.log('Full Message Data:', data)

      const headers = data.payload?.headers || []
      const subject = headers.find((h: any) => h.name === 'Subject')?.value || ''
      const from = headers.find((h: any) => h.name === 'From')?.value || ''
      const date = headers.find((h: any) => h.name === 'Date')?.value || ''
      const body = getMessageBody(data.payload)

      return {
        id: data.id,
        subject,
        from,
        date,
        snippet: data.snippet,
        body,
      }
    })
  )

  return Response.json(messages)
}