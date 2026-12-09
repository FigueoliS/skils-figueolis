import type { Config } from 'tailwindcss';
import { roundedFont, themeColors } from './theme.colors';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Light and dark come from CSS variables (src/app/theme.css, made by scripts/theme.mjs).
      colors: themeColors,
      fontFamily: {
        sans: [...roundedFont],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: { card: 'var(--shadow-card)' },
    },
  },
  plugins: [],
} satisfies Config;
