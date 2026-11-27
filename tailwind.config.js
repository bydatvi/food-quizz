export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { terracotta: '#C8553D', saffron: '#F4B41A', indigo: { DEFAULT: '#2B2D6E', deep: '#1B1C4B' }, cream: '#FFF8EE' },
      fontFamily: { display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'], body: ['"DM Sans"', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
