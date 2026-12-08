import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060B17',
          900: '#0B1325',
          850: '#0F1B34',
          800: '#152546',
          700: '#1D335E',
          600: '#2A477F',
        },
        electric: {
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
        },
        cyanx: {
          300: '#67E8F9',
          400: '#22D3EE',
          500: '#06B6D4',
        },
        iris: {
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glass: '0 10px 36px rgba(3, 7, 18, 0.55)',
        panel: '0 1px 0 0 rgba(148, 163, 184, 0.08) inset, 0 12px 28px rgba(3, 7, 18, 0.4)',
        glow: '0 0 28px rgba(34, 211, 238, 0.14)',
      },
    },
  },
  plugins: [],
};

export default config;
