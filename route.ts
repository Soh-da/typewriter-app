import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'
export const maxDuration = 30

const STYLES: Record<string, string> = {
  sketch:     'watercolor pencil sketch, whimsical hand-drawn stationery art, soft warm vintage tones',
  linocut:    'linocut woodblock print art, bold graphic, high contrast black ink',
  watercolor: 'loose watercolor painting, soft pastel washes, editorial book illustration',
  risograph:  'risograph zine print, grain texture, indie illustration, muted duotone',
  oil:        'oil painting, impressionist loose brushwork, rich warm colors, museum quality',
  gouache:    "children's book illustration, gouache painting, charming and whimsical",
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { text, style = 'sketch', seed } = body

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing text' }, { status: 400 })
    }

    const stylePrompt = STYLES[style] ?? STYLES.sketch
    const fullPrompt = `${text.trim()}, ${stylePrompt}, no text, no letters, no words`
    const encodedPrompt = encodeURIComponent(fullPrompt)
    const imageSeed = seed ?? Math.floor(Math.random() * 99999) + 10000

    const pollinationsUrl =
      `https://image.pollinations.ai/prompt/${encodedPrompt}` +
      `?width=640&height=480&seed=${imageSeed}&nologo=true&model=flux&enhance=true`

    // Fetch image server-side — bypasses any browser CORS restrictions
    const imageRes = await fetch(pollinationsUrl, {
      headers: { 'User-Agent': 'TypewriterApp/1.0' },
    })

    if (!imageRes.ok) {
      throw new Error(`Pollinations error: ${imageRes.status}`)
    }

    const imageBuffer = await imageRes.arrayBuffer()
    const contentType = imageRes.headers.get('content-type') ?? 'image/jpeg'

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, immutable',
        'X-Seed': String(imageSeed),
      },
    })
  } catch (err) {
    console.error('[generate] Error:', err)
    return NextResponse.json(
      { error: 'Image generation failed. Please try again.' },
      { status: 500 }
    )
  }
}
