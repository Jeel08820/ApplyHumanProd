/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0d0d0d',
        cream: '#f5f0e8',
        warm: '#ede5d4',
        accent: '#c8401a',
        'accent-hover': '#a83214',
        accent2: '#e8a020',
        muted: '#7a7068',
        border: 'rgba(13, 13, 13, 0.11)',
        white: '#ffffff',
        green: '#2d7a4f',
        'green-chip': '#2e7d32',
        'green-bg': '#eaf5ee',
        'green-chip-bg': '#e8f5e9',
        orange: '#c06000',
        'orange-chip': '#e65100',
        'orange-bg': '#fff3e0',
        blue: '#1a4fa0',
        'blue-bg': '#e8f0fc',
        red: '#b02020',
        'red-bg': '#fdeaea',
      },
      fontFamily: {
        sans: [
          '"DM Sans"',
          'ui-sans-serif',
          'system-ui',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        display: ['"Playfair Display"', 'ui-serif', 'Georgia', 'serif'],
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
        float1: {
          '0%, 100%': { transform: 'rotate(-3deg) translateY(0)' },
          '50%': { transform: 'rotate(-3deg) translateY(-8px)' },
        },
        float2: {
          '0%, 100%': { transform: 'rotate(1.5deg) translateY(0)' },
          '50%': { transform: 'rotate(1.5deg) translateY(-10px)' },
        },
        float3: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.35s ease both',
        pulseSoft: 'pulseSoft 1.5s infinite',
        float1: 'float1 6s ease-in-out infinite',
        float2: 'float2 7s ease-in-out infinite',
        float3: 'float3 5.5s ease-in-out infinite',
        marquee: 'marquee 22s linear infinite',
      },
      boxShadow: {
        floating: '0 8px 32px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};
