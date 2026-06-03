/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        typewriter: ['"Special Elite"', 'monospace'],
        display: ['"Playfair Display"', 'serif'],
      },
      colors: {
        ink: '#1a1208',
        paper: '#faf8f2',
        cream: '#ede8de',
        metal: '#cec3ae',
        'key-gold': '#c8a050',
        'key-bg': '#2a2018',
      },
      keyframes: {
        blink: { '50%': { opacity: '0' } },
        rise: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        imgreveal: {
          from: { opacity: '0', filter: 'blur(8px)', transform: 'scale(1.03)' },
          to:   { opacity: '1', filter: 'blur(0)',   transform: 'scale(1)' },
        },
        spin: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        blink:     'blink 1.1s step-end infinite',
        rise:      'rise 0.8s cubic-bezier(0.22,1,0.36,1) both',
        imgreveal: 'imgreveal 0.6s ease both',
        spin:      'spin 0.75s linear infinite',
      },
    },
  },
  plugins: [],
}
