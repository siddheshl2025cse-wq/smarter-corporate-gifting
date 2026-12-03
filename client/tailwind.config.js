export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { forest: { DEFAULT: '#14432f', dark: '#0c2b1e', light: '#e6efe9' }, cream: '#f4ecdc', gold: '#c8a24a', paper: '#fbfaf6', ink: '#232826' },
    fontFamily: { display: ['Fraunces', 'Georgia', 'serif'], sans: ['Manrope', 'system-ui', 'sans-serif'] },
    keyframes: { rise: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } } },
    animation: { rise: 'rise .5s ease both' },
  } },
};
