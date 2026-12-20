/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
                display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                // Primary color - dynamically set by TenantContext for white-label branding
                primary: {
                    DEFAULT: 'hsl(var(--primary-h) var(--primary-s) var(--primary-l))',
                    50: 'hsl(var(--primary-h) var(--primary-s) 97%)',
                    100: 'hsl(var(--primary-h) var(--primary-s) 93%)',
                    200: 'hsl(var(--primary-h) var(--primary-s) 86%)',
                    300: 'hsl(var(--primary-h) var(--primary-s) 76%)',
                    400: 'hsl(var(--primary-h) var(--primary-s) 64%)',
                    500: 'hsl(var(--primary-h) var(--primary-s) var(--primary-l))',
                    600: 'hsl(var(--primary-h) var(--primary-s) 46%)',
                    700: 'hsl(var(--primary-h) var(--primary-s) 38%)',
                    800: 'hsl(var(--primary-h) var(--primary-s) 31%)',
                    900: 'hsl(var(--primary-h) var(--primary-s) 25%)',
                    950: 'hsl(var(--primary-h) var(--primary-s) 15%)',
                },
                // Success color - dynamically configurable
                success: {
                    DEFAULT: 'hsl(var(--success-h) var(--success-s) var(--success-l))',
                    50: 'hsl(var(--success-h) var(--success-s) 97%)',
                    500: 'hsl(var(--success-h) var(--success-s) var(--success-l))',
                    600: 'hsl(var(--success-h) var(--success-s) 33%)',
                    700: 'hsl(var(--success-h) var(--success-s) 28%)',
                },
                // Warning color - dynamically configurable
                warning: {
                    DEFAULT: 'hsl(var(--warning-h) var(--warning-s) var(--warning-l))',
                    50: 'hsl(var(--warning-h) var(--warning-s) 97%)',
                    500: 'hsl(var(--warning-h) var(--warning-s) var(--warning-l))',
                    600: 'hsl(var(--warning-h) var(--warning-s) 42%)',
                    700: 'hsl(var(--warning-h) var(--warning-s) 35%)',
                },
                // Info color - dynamically configurable
                info: {
                    DEFAULT: 'hsl(var(--info-h) var(--info-s) var(--info-l))',
                    50: 'hsl(var(--info-h) var(--info-s) 97%)',
                    500: 'hsl(var(--info-h) var(--info-s) var(--info-l))',
                    600: 'hsl(var(--info-h) var(--info-s) 52%)',
                    700: 'hsl(var(--info-h) var(--info-s) 44%)',
                },
                // Dark theme backgrounds (from Stitch designs)
                'background-dark': '#101922',
                'background-light': '#f5f7f8',
                // War Room / Emergency theme
                'emergency': {
                    DEFAULT: '#ec1313',
                    dark: '#1a0a0a',
                    surface: '#2d1616',
                    light: '#f8f6f6',
                },
                // Dark surface colors for cards/panels
                'surface': {
                    dark: 'rgba(255, 255, 255, 0.03)',
                    'dark-hover': 'rgba(255, 255, 255, 0.06)',
                    'dark-border': 'rgba(255, 255, 255, 0.05)',
                    'dark-border-hover': 'rgba(255, 255, 255, 0.1)',
                },
            },
            borderRadius: {
                DEFAULT: '0.25rem',
                lg: '0.5rem',
                xl: '0.75rem',
                '2xl': '1rem',
                '3xl': '1.5rem',
            },
            maxWidth: {
                'portal': '80rem', // 1280px for customer portal
                'app': '100rem',   // 1600px for main app
            },
            boxShadow: {
                'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                'glass': '0 8px 32px rgba(0, 0, 0, 0.12)',
                'dark-card': '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)',
                'dark-card-hover': '0 4px 12px -1px rgba(0, 0, 0, 0.4), 0 2px 6px -1px rgba(0, 0, 0, 0.3)',
                'glow-primary': '0 0 20px rgba(13, 127, 242, 0.15)',
                'glow-success': '0 0 20px rgba(16, 185, 129, 0.15)',
                'glow-emergency': '0 0 20px rgba(236, 19, 19, 0.2)',
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'fade-in': 'fadeIn 0.3s ease-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-in-right': 'slideInRight 0.3s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideInRight: {
                    '0%': { opacity: '0', transform: 'translateX(20px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
            },
        },
    },
    plugins: [],
}
