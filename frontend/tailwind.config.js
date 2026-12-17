module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cosmic: {
          purple: '#2D1B4E',
          deep: '#0A0A1F',
          violet: '#8B5CF6',
          indigo: '#4F46E5',
          blue: '#3B82F6',
          green: '#10B981',
          yellow: '#F59E0B',
          orange: '#F97316',
          red: '#EF4444',
        },
        chakra: {
          root: '#FF0000',
          sacral: '#FFA500',
          solar: '#FFFF00',
          heart: '#00FF00',
          throat: '#0000FF',
          thirdEye: '#4B0082',
          crown: '#EE82EE',
        }
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 20s linear infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'twinkle': 'twinkle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%, 100%': { opacity: 1, filter: 'brightness(1)' },
          '50%': { opacity: 0.8, filter: 'brightness(1.2)' },
        },
        twinkle: {
          '0%, 100%': { opacity: 0.2 },
          '50%': { opacity: 1 },
        }
      },
      backgroundImage: {
        'cosmic-gradient': 'linear-gradient(135deg, #0A0A1F 0%, #2D1B4E 50%, #1a0b2e 100%)',
        'chakra-gradient': 'linear-gradient(90deg, #FF0000, #FFA500, #FFFF00, #00FF00, #0000FF, #4B0082, #EE82EE)',
      }
    },
  },
  plugins: [],
}