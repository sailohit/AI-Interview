/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0f0c29", // Deep purple/black
        surface: "rgba(255, 255, 255, 0.05)",
        surfaceHighlight: "rgba(255, 255, 255, 0.1)",
        primary: {
          DEFAULT: "#6366f1", // Indigo-500
          foreground: "#ffffff",
          glow: "rgba(99, 102, 241, 0.5)",
        },
        secondary: {
          DEFAULT: "#a855f7", // Purple-500
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#ec4899", // Pink-500
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#94a3b8",
          foreground: "#1e293b",
        },
        border: "rgba(255, 255, 255, 0.1)",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Assuming we add Inter
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'neon': '0 0 10px rgba(99, 102, 241, 0.7), 0 0 20px rgba(99, 102, 241, 0.5)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      animation: {
        'gradient-x': 'gradient-x 15s ease infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center',
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center',
          },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
