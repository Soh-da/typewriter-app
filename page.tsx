import Typewriter from '@/components/Typewriter'

export default function Home() {
  return (
    <main className="flex flex-col items-center min-h-screen py-12 px-4">
      <p
        className="font-display mb-10"
        style={{
          fontStyle: 'italic', fontSize: 13,
          color: '#8a7a60', letterSpacing: '0.2em',
          textTransform: 'uppercase', opacity: 0.8,
        }}
      >
        The Illustrated Typewriter
      </p>

      <Typewriter />

      <p
        className="font-display mt-8"
        style={{ fontStyle: 'italic', fontSize: 11, color: '#a09070', letterSpacing: '0.1em', opacity: 0.7 }}
      >
        Powered by Pollinations.ai · Flux image model
      </p>
    </main>
  )
}
