/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Marca: azul/turquesa pescadería
        brand: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4', // primario
          600: '#0891b2',
          700: '#0e7490', // splash + headers
          800: '#155e75',
          900: '#164e63',
        },
        // Verde: ingresos, stock OK
        income: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        // Rojo: gastos, vencidos
        danger: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        // Amarillo: alertas
        warning: {
          50: '#fefce8',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
        },
      },
      // Tamaños táctiles para manos mojadas
      spacing: {
        touch: '48px',
        'touch-lg': '64px',
      },
      fontSize: {
        'kbd-lg': ['24px', '32px'], // teclado numérico grande
      },
    },
  },
  plugins: [],
};
