import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const issue = await request.json()

    const botToken = process.env.TELEGRAM_BOT_TOKEN
    const chatId = process.env.TELEGRAM_CHAT_ID

    if (!botToken || !chatId) {
      console.error('Telegram credentials not configured')
      return NextResponse.json(
        { error: 'Telegram not configured' },
        { status: 500 }
      )
    }

    // Format the message with emojis and proper formatting
    const priorityEmojis = {
      high: '🔴',
      medium: '🟠',
      low: '🟢',
    }

    // Get the base URL from request headers
    const host = request.headers.get('host') || 'localhost:3000'
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http'
    const adminLink = `${protocol}://${host}/admin`

    const message = `
🚨 *NEW TECHNICAL ISSUE REPORTED*

👤 *Reporter:* ${issue.reporter_name}

📝 *Issue Description:*
${issue.issue_description}

📍 *Location:* ${issue.location}

${priorityEmojis[issue.priority as keyof typeof priorityEmojis]} *Priority:* ${issue.priority.toUpperCase()}

🕐 *Reported At:* ${new Date(issue.created_at).toLocaleString()}

${issue.image_url ? '📷 *Image attached below*\n\n' : ''}🆔 *Issue ID:* ${issue.id.substring(0, 8)}

🔗 [View & Manage in Admin Panel](${adminLink})
    `.trim()

    // Send message to Telegram
    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`
    
    const response = await fetch(telegramUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('Telegram API error:', data)
      return NextResponse.json(
        { error: 'Failed to send Telegram notification', details: data },
        { status: 500 }
      )
    }

    // If there's an image, send it separately
    if (issue.image_url) {
      const photoUrl = `https://api.telegram.org/bot${botToken}/sendPhoto`
      await fetch(photoUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          photo: issue.image_url,
          caption: `Image for Issue #${issue.id}`,
        }),
      })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error('Error sending Telegram notification:', error)
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    )
  }
}
