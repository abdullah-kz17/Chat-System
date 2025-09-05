/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        chatsystem: {
          primary: '#2563eb',
          secondary: '#22c55e',
          accent: '#f97316',
          neutral: '#111827',
          'base-100': '#0b1220',
          'base-200': '#0f172a',
          'base-300': '#111827',
          info: '#38bdf8',
          success: '#22c55e',
          warning: '#f59e0b',
          error: '#ef4444',
        },
      },
      'light',
    ],
    darkTheme: 'chatsystem',
  },
}



