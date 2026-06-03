'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Image from 'next/image'

const KEYBOARD_ROWS = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L'],
  ['Z','X','C','V','B','N','M',',','.','?'],
  ['SPACE','⌫','✦ ILLUSTRATE'],
]

const STYLES = [
  { id: 'sketch',     label: 'Sketch' },
  { id: 'linocut',   label: 'Linocut' },
  { id: 'watercolor',label: 'Watercolor' },
  { id: 'risograph', label: 'Risograph' },
  { id: 'oil',       label: 'Oil Paint' },
  { id: 'gouache',   label: 'Gouache' },
]

type GenerateState = 'idle' | 'loading' | 'done' | 'error'

export default function Typewriter() {
  const [typed, setTyped]           = useState('')
  const [style, setStyle]           = useState('sketch')
  const [genState, setGenState]     = useState<GenerateState>('idle')
  const [imageUrl, setImageUrl]     = useState<string | null>(null)
  const [imageBlob, setImageBlob]   = useState<string | null>(null)
  const [caption, setCaption]       = useState('your words, illustrated')
  const [pressedKey, setPressedKey] = useState<string | null>(null)
  const [statusMsg, setStatusMsg]   = useState('Start typing — every word becomes a painting ✦')
  const abortRef = useRef<AbortController | null>(null)

  const handleKey = useCallback((k: string) => {
    if (genState === 'loading' && k !== '⌫') return
    setPressedKey(k)
    setTimeout(() => setPressedKey(null), 130)

    if (k === 'SPACE') setTyped(t => t + ' ')
    else if (k === '⌫') setTyped(t => t.slice(0, -1))
    else if (k === '✦ ILLUSTRATE') generate()
    else setTyped(t => t + k)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [genState, typed, style])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ')         { handleKey('SPACE'); e.preventDefault() }
      else if (e.key === 'Backspace') handleKey('⌫')
      else if (e.key === 'Enter')     handleKey('✦ ILLUSTRATE')
      else if (e.key.length === 1 && /[a-zA-Z0-9,.\?]/.test(e.key))
        handleKey(e.key.toUpperCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleKey])

  async function generate() {
    if (!typed.trim() || genState === 'loading') return

    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setGenState('loading')
    setImageUrl(null)
    setImageBlob(null)
    setStatusMsg('Generating your illustration — 5–15 seconds...')

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: typed, style, seed: Math.floor(Math.random() * 99999) + 10000 }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      setImageBlob(objectUrl)
      setImageUrl(objectUrl)
      setCaption(typed.toLowerCase().slice(0, 65) + (typed.length > 65 ? '…' : ''))
      setGenState('done')
      setStatusMsg('Illustrated ✦ Type more to generate another scene')
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      setGenState('error')
      setStatusMsg('Generation failed — check connection and try again ✦')
    }
  }

  function handleDownload() {
    if (!imageBlob) return
    const a = document.createElement('a')
    a.href = imageBlob
    a.download = `typewriter-${Date.now()}.jpg`
    a.click()
  }

  return (
    <div className="flex flex-col items-center py-12 px-4 pb-16 animate-rise">

      {/* PAPER */}
      <div
        className="relative overflow-hidden"
        style={{
          width: 440,
          background: '#faf8f2',
          borderLeft: '1.5px solid #d8d0c0',
          borderRight: '1.5px solid #d8d0c0',
          borderTop: '2px solid #ccc5b0',
          boxShadow: 'inset 2px 0 8px rgba(0,0,0,0.04), inset -2px 0 8px rgba(0,0,0,0.04)',
        }}
      >
        {/* Red margin line */}
        <div className="absolute left-[52px] top-0 bottom-0 w-px" style={{ background: 'rgba(220,100,100,0.2)' }} />

        {/* Punch holes */}
        <div className="flex justify-between px-5 pt-2 pb-1">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="w-[10px] h-[10px] rounded-full"
              style={{ background: '#d8d0c0', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2), 0 1px 0 rgba(255,255,255,0.5)' }}
            />
          ))}
        </div>

        {/* Typed text */}
        <div className="px-7 pt-3 pb-2">
          <div
            className="font-typewriter paper-lines"
            style={{
              fontSize: 16, color: '#1a1208', lineHeight: 1.85,
              letterSpacing: '0.04em', minHeight: 70,
              whiteSpace: 'pre-wrap', wordBreak: 'break-word', paddingBottom: 2,
            }}
          >
            {typed}
            <span
              className="inline-block align-middle animate-blink"
              style={{ width: 10, height: 16, background: '#1a1208', marginLeft: 1, borderRadius: 1 }}
            />
          </div>
        </div>

        {/* Image zone */}
        <div
          className="w-full flex items-center justify-center relative"
          style={{
            minHeight: 240,
            background: '#f0ece2',
            borderTop: '1px dashed #ccc4b0',
            overflow: 'hidden',
          }}
        >
          {genState === 'idle' && (
            <div className="text-center p-8 font-typewriter" style={{ color: '#b0a080', fontSize: 13, lineHeight: 2 }}>
              <span style={{ fontSize: 32, opacity: 0.35, display: 'block', marginBottom: 8 }}>✒</span>
              Type your scene above<br/>
              then press <strong>✦ ILLUSTRATE</strong>
            </div>
          )}

          {genState === 'loading' && (
            <div className="flex flex-col items-center gap-4 p-8 font-typewriter" style={{ color: '#a89870', fontSize: 12, letterSpacing: '0.08em' }}>
              <div className="animate-spin rounded-full"
                style={{ width: 36, height: 36, border: '3px solid #e0d8c8', borderTopColor: '#c8a050' }}
              />
              <span>Painting your scene...</span>
            </div>
          )}

          {genState === 'error' && (
            <div className="text-center p-8 font-typewriter" style={{ color: '#a89870', fontSize: 13, lineHeight: 2 }}>
              <span style={{ fontSize: 20, display: 'block', marginBottom: 8 }}>⚠</span>
              Could not generate image.<br/>Check connection & try again.
            </div>
          )}

          {genState === 'done' && imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={imageUrl}
              alt={`Illustration: ${typed}`}
              className="animate-imgreveal"
              style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }}
            />
          )}
        </div>

        {/* Download bar */}
        {genState === 'done' && (
          <div className="flex justify-center py-2" style={{ background: '#ede8de', borderTop: '1px solid #ddd6c4' }}>
            <button
              onClick={handleDownload}
              className="font-typewriter cursor-pointer transition-all"
              style={{
                fontSize: 11, color: '#a07830', background: 'none',
                border: '1px solid #a07830', borderRadius: 4,
                padding: '5px 16px', letterSpacing: '0.08em',
              }}
              onMouseEnter={e => { (e.target as HTMLElement).style.background = '#c8a050'; (e.target as HTMLElement).style.color = '#1a0f05'; }}
              onMouseLeave={e => { (e.target as HTMLElement).style.background = 'none'; (e.target as HTMLElement).style.color = '#a07830'; }}
            >
              ⬇ download illustration
            </button>
          </div>
        )}

        {/* Caption */}
        <div className="font-typewriter text-center py-1 px-4"
          style={{ fontSize: 10, color: '#a89870', background: '#ede8de', borderTop: '1px solid #e0d8c8', letterSpacing: '0.1em', minHeight: 22 }}
        >
          {caption}
        </div>
      </div>

      {/* ROLLER */}
      <div className="relative flex items-center justify-center" style={{ width: 470, zIndex: 10 }}>
        <div style={{
          width: 440, height: 18,
          background: 'linear-gradient(180deg, #c8c0b0 0%, #b8b0a0 40%, #a8a090 100%)',
          borderRadius: 9,
          boxShadow: '0 4px 10px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.25)',
        }}/>
        {['left-1', 'right-1'].map((side, i) => (
          <div key={i} className={`absolute top-1/2 -translate-y-1/2 ${side}`}
            style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #b0a898, #7a7060)',
              border: '2px solid #686058',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            }}
          />
        ))}
      </div>

      {/* MACHINE BODY */}
      <div className="relative" style={{
        width: 500,
        background: 'linear-gradient(180deg, #d8cdb8 0%, #cec3ae 60%, #c0b5a0 100%)',
        borderRadius: '20px 20px 0 0',
        padding: '16px 24px 8px',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.25), inset 0 -2px 8px rgba(0,0,0,0.1)',
      }}>
        {/* Return arm */}
        <div className="absolute" style={{
          right: -8, top: 8, width: 18, height: 50,
          borderRadius: '9px 9px 6px 6px',
          background: 'linear-gradient(180deg, #c0b8a8 0%, #a8a090 100%)',
          border: '1px solid #908878',
          boxShadow: '2px 2px 6px rgba(0,0,0,0.2)',
        }}>
          <div className="absolute" style={{
            top: -6, left: '50%', transform: 'translateX(-50%)',
            width: 14, height: 14, borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #c8c0b0, #989080)',
            border: '2px solid #808070',
          }}/>
        </div>

        <div style={{ height: 14, background: 'linear-gradient(180deg, #a8a090 0%, #b8b0a0 50%, #a0988a 100%)', borderRadius: 7, marginBottom: 12, position: 'relative', boxShadow: '0 2px 6px rgba(0,0,0,0.2), inset 0 1px 2px rgba(255,255,255,0.2)' }}>
          {['-15px', 'auto'].map((l, i) => (
            <div key={i} className="absolute top-1/2 -translate-y-1/2" style={{
              [i === 0 ? 'left' : 'right']: -15,
              width: 30, height: 30, borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #b0a898, #7a7060)',
              border: '3px solid #686058',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            }}/>
          ))}
        </div>
        <div style={{ height: 10, background: 'linear-gradient(180deg, #989080 0%, #a8a090 100%)', borderRadius: 5, marginBottom: 10, boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)' }}/>
        <div className="text-center font-display" style={{ fontSize: 10, fontStyle: 'italic', color: '#7a6a50', letterSpacing: '0.25em', marginBottom: 8 }}>
          Royal De Luxe — Est. 1904
        </div>
      </div>

      {/* KEYBOARD */}
      <div style={{
        width: 500,
        background: 'linear-gradient(180deg, #201a10 0%, #181208 100%)',
        padding: '14px 20px 24px',
        borderRadius: '0 0 24px 24px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
      }}>
        {/* Style selector */}
        <div className="flex gap-1.5 justify-center mb-3 flex-wrap">
          {STYLES.map(s => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              className="font-typewriter cursor-pointer transition-all"
              style={{
                fontSize: 9, letterSpacing: '0.06em',
                padding: '4px 10px', borderRadius: 4,
                background: style === s.id ? '#c8a050' : '#2a2018',
                color:      style === s.id ? '#1a0f05' : '#8a7858',
                border:     style === s.id ? '1px solid #a07830' : '1px solid #3a3028',
                boxShadow:  style === s.id ? '0 2px 8px rgba(200,160,80,0.3)' : 'none',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Keys */}
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={ri} className="flex justify-center gap-1.5 mb-1.5">
            {row.map(k => {
              const isIll = k === '✦ ILLUSTRATE'
              const isSpace = k === 'SPACE'
              const isBack = k === '⌫'
              const isPressed = pressedKey === k
              return (
                <button
                  key={k}
                  onClick={() => handleKey(k)}
                  className="font-typewriter relative cursor-pointer transition-all key-shine select-none"
                  style={{
                    minWidth: isIll ? 150 : isSpace ? 180 : isBack ? 58 : 38,
                    height: 38,
                    borderRadius: 8,
                    background: isPressed
                      ? (isIll ? '#a07830' : '#c8a050')
                      : isIll
                        ? 'linear-gradient(180deg, #d8b060 0%, #b88a30 100%)'
                        : 'linear-gradient(180deg, #383020 0%, #282010 100%)',
                    border: isIll ? '1px solid #9a7028' : '1px solid #4a3828',
                    borderBottom: isPressed ? (isIll ? '1px solid #6a4a18' : '1px solid #100c06') : isIll ? '4px solid #6a4a18' : '4px solid #100c06',
                    color: isPressed
                      ? '#1a0f05'
                      : isIll ? '#1a0f05' : '#c4a878',
                    fontSize: isIll ? 10 : isBack ? 9 : isSpace ? 11 : 12,
                    letterSpacing: isIll ? '0.06em' : '0.02em',
                    transform: isPressed ? 'translateY(3px)' : 'none',
                    boxShadow: isIll && !isPressed ? '0 0 20px rgba(200,160,80,0.2)' : 'none',
                  }}
                >
                  {k}
                </button>
              )
            })}
          </div>
        ))}

        {/* Status */}
        <div
          className="font-typewriter text-center pt-2.5"
          style={{
            fontSize: 11, letterSpacing: '0.06em', minHeight: 28,
            color: genState === 'loading' ? '#c8a050' : '#7a6848',
          }}
        >
          {statusMsg}
        </div>
      </div>
    </div>
  )
}
