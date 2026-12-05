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
        '130': '130px'
      }
    }
  },
  plugins: []
};

