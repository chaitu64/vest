import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'
export default { content: ['./index.html', './src/**/*.{ts,tsx}'], theme: { extend: { colors: { ivory: '#F8F6F1', ink: '#222222', olive: '#737D60', sand: '#E5E0D8' }, fontFamily: { display: ['Playfair Display', 'Georgia', 'serif'], sans: ['DM Sans', 'Arial', 'sans-serif'] } } }, plugins: [forms] } satisfies Config
