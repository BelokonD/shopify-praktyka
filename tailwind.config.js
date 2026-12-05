/** @type {import('tailwindcss').Config} */
module.exports = {
  prefix: 'tw-',
  content: [
    './layout/**/*.liquid',
    './templates/**/*.liquid',
    './sections/**/*.liquid',
    './snippets/**/*.liquid',
    './assets/**/*.js'
  ],
  corePlugins: {
    preflight: false
  },
  theme: {
    extend: {
      maxWidth: {
        '130': '130px',
        page: '120rem'
      },
      spacing: {
        page: '1.5rem',
        'page-wide': '5rem',
        'media-shadow': 'var(--media-shadow-vertical-offset)',
      },
    },
  },
  plugins: []
};

