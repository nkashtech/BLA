/** @type {import('tailwindcss').Config} */

// Coastal luxury: pastel sea blue, sand beige and linen white, with a deep harbour navy for text.
// Colours resolve to CSS variables in src/index.css, so the whole site switches with the .dark class (as on Bethel Academy).
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sea: { DEFAULT: v('sea'), deep: v('sea-deep'), ink: v('sea-ink'), soft: v('sea-soft'), mist: v('sea-mist'), text: v('sea-text') },
        sand: { DEFAULT: v('sand'), deep: v('sand-deep'), soft: v('sand-soft'), cream: v('sand-cream') },
        primary: { DEFAULT: v('primary'), on: v('on-primary'), press: v('primary-press') },
        ok: { DEFAULT: v('ok'), deep: v('ok-deep'), soft: v('ok-soft') },
        bad: { DEFAULT: v('bad'), deep: v('bad-deep'), soft: v('bad-soft') },
        sun: { DEFAULT: v('sun'), soft: v('sun-soft') },
        canvas: v('canvas'),
        surface: v('surface'),
        ink: { DEFAULT: v('ink'), soft: v('ink-soft'), muted: v('ink-muted') },
        line: v('line'),
      },
      fontFamily: {
        // Headings and body: a clean, friendly geometric sans. Cormorant stays for small italic accents, as on Bethel Academy.
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        accent: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(var(--shadow) / 0.04), 0 8px 24px -8px rgb(var(--shadow) / 0.12)',
        pop: '0 30px 70px -24px rgb(var(--shadow) / 0.35)',
        float: '0 18px 40px -14px rgb(var(--shadow) / 0.28), 0 4px 12px -4px rgb(var(--shadow) / 0.12)',
      },
      transitionTimingFunction: { premium: 'cubic-bezier(0.22, 1, 0.36, 1)', spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(16px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        'page-in': { '0%': { opacity: 0, transform: 'translateY(10px) scale(.99)' }, '100%': { opacity: 1, transform: 'none' } },
        drift: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        breathe: { '0%,100%': { transform: 'scale(1, 1)' }, '50%': { transform: 'scale(1.03, .97)' } },
        blink: { '0%,92%,100%': { transform: 'scaleY(1)' }, '95%': { transform: 'scaleY(.1)' } },
        hop: { '0%,100%': { transform: 'translateY(0) scale(1,1)' }, '30%': { transform: 'translateY(-14px) scale(.96,1.04)' }, '60%': { transform: 'translateY(0) scale(1.05,.95)' } },
        halo: { '0%': { transform: 'scale(.9)', opacity: .7 }, '100%': { transform: 'scale(1.5)', opacity: 0 } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '20%,60%': { transform: 'translateX(-6px)' }, '40%,80%': { transform: 'translateX(6px)' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: 0 }, '60%': { transform: 'scale(1.06)', opacity: 1 }, '100%': { transform: 'scale(1)' } },
        'sheet-up': { '0%': { transform: 'translateY(110%)' }, '100%': { transform: 'translateY(0)' } },
        confetti: { '0%': { transform: 'translateY(-20vh) rotate(0)', opacity: 1 }, '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: 0.9 } },
        blob1: { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '33%': { transform: 'translate(8vw,6vh) scale(1.12)' }, '66%': { transform: 'translate(-6vw,10vh) scale(.92)' } },
        blob2: { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '33%': { transform: 'translate(-10vw,-4vh) scale(.9)' }, '66%': { transform: 'translate(4vw,-10vh) scale(1.1)' } },
        sheen: { '0%': { transform: 'translateX(-130%) skewX(-18deg)' }, '100%': { transform: 'translateX(230%) skewX(-18deg)' } },
        count: { '0%': { transform: 'translateY(40%) scale(.6)', opacity: 0 }, '100%': { transform: 'none', opacity: 1 } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(0.22,1,0.36,1) both',
        'page-in': 'page-in .55s cubic-bezier(0.22,1,0.36,1) both',
        drift: 'drift 7s ease-in-out infinite',
        bob: 'bob 1.6s ease-in-out infinite',
        breathe: 'breathe 3.2s ease-in-out infinite',
        blink: 'blink 4.5s ease-in-out infinite',
        hop: 'hop 1.1s cubic-bezier(0.34,1.56,0.64,1) both',
        halo: 'halo 1.8s ease-out infinite',
        shake: 'shake .4s ease-in-out',
        pop: 'pop .5s cubic-bezier(0.22,1,0.36,1) both',
        'sheet-up': 'sheet-up .45s cubic-bezier(0.22,1,0.36,1) both',
        confetti: 'confetti 3.2s linear forwards',
        blob1: 'blob1 26s ease-in-out infinite',
        blob2: 'blob2 32s ease-in-out infinite',
        sheen: 'sheen 1.1s cubic-bezier(0.22,1,0.36,1)',
        count: 'count .7s cubic-bezier(0.34,1.56,0.64,1) both',
      },
    },
  },
  plugins: [],
}
