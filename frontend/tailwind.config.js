// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                neon: { green: '#00ff88', blue: '#00b4d8', pink: '#f72585', yellow: '#ffbe0b' },
                dark: { base: '#050b18', card: '#0d1b2e', card2: '#0a1628' },
            },
            fontFamily: {
                orbitron: ['Orbitron', 'sans-serif'],
                inter: ['Inter', 'sans-serif'],
            },
            boxShadow: {
                'neon-g': '0 0 20px rgba(0,255,136,0.4)',
                'neon-b': '0 0 20px rgba(0,180,216,0.4)',
                'neon-p': '0 0 20px rgba(247,37,133,0.4)',
            },
        },
    },
    plugins: [],
};
