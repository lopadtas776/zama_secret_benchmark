/**
 * Design Tokens for SecretBenchmark
 * Generated based on seed: 693722b95c71865696e9dd6b7a4803509ecf78d2056808dc7bb3f91f3abacc9c
 * 
 * Design System: Custom (Modern Minimalist)
 * Primary Color: Indigo
 * Typography: Inter + JetBrains Mono
 * Component Style: Medium rounded corners, subtle shadows
 * Animation: Standard transitions with ease-in-out
 */

export const designTokens = {
  colors: {
    light: {
      primary: {
        DEFAULT: '#4F46E5', // Indigo-600
        foreground: '#FFFFFF',
        hover: '#4338CA', // Indigo-700
      },
      secondary: {
        DEFAULT: '#6366F1', // Indigo-500
        foreground: '#FFFFFF',
        hover: '#4F46E5', // Indigo-600
      },
      success: {
        DEFAULT: '#10B981', // Green-500
        foreground: '#FFFFFF',
      },
      warning: {
        DEFAULT: '#F59E0B', // Amber-500
        foreground: '#FFFFFF',
      },
      error: {
        DEFAULT: '#EF4444', // Red-500
        foreground: '#FFFFFF',
      },
      background: {
        primary: '#FFFFFF',
        secondary: '#F8FAFC', // Slate-50
        card: '#FFFFFF',
      },
      text: {
        primary: '#0F172A', // Slate-900
        secondary: '#64748B', // Slate-500
        placeholder: '#94A3B8', // Slate-400
      },
      border: {
        DEFAULT: '#E2E8F0', // Slate-200
        hover: '#CBD5E1', // Slate-300
      },
    },
    dark: {
      primary: {
        DEFAULT: '#6366F1', // Indigo-500
        foreground: '#FFFFFF',
        hover: '#818CF8', // Indigo-400
      },
      secondary: {
        DEFAULT: '#818CF8', // Indigo-400
        foreground: '#FFFFFF',
        hover: '#6366F1', // Indigo-500
      },
      success: {
        DEFAULT: '#10B981', // Green-500
        foreground: '#FFFFFF',
      },
      warning: {
        DEFAULT: '#F59E0B', // Amber-500
        foreground: '#FFFFFF',
      },
      error: {
        DEFAULT: '#EF4444', // Red-500
        foreground: '#FFFFFF',
      },
      background: {
        primary: '#0F172A', // Slate-900
        secondary: '#1E293B', // Slate-800
        card: '#334155', // Slate-700
      },
      text: {
        primary: '#F1F5F9', // Slate-100
        secondary: '#CBD5E1', // Slate-300
        placeholder: '#94A3B8', // Slate-400
      },
      border: {
        DEFAULT: '#334155', // Slate-700
        hover: '#475569', // Slate-600
      },
    },
  },
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
  },
  borderRadius: {
    none: '0',
    sm: '0.25rem',   // 4px
    md: '0.375rem',  // 6px
    lg: '0.5rem',    // 8px
    full: '9999px',
  },
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace'],
    },
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
      sm: ['0.875rem', { lineHeight: '1.25rem' }], // 14px
      base: ['1rem', { lineHeight: '1.5rem' }],     // 16px
      lg: ['1.125rem', { lineHeight: '1.75rem' }],   // 18px
      xl: ['1.25rem', { lineHeight: '1.75rem' }],    // 20px
      '2xl': ['1.5rem', { lineHeight: '2rem' }],     // 24px
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
      '4xl': ['2.25rem', { lineHeight: '2.5rem' }],   // 36px
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75',
    },
  },
  animation: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms',
    },
    easing: {
      'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      out: 'cubic-bezier(0, 0, 0.2, 1)',
      in: 'cubic-bezier(0.4, 0, 1, 1)',
    },
  },
  density: {
    compact: {
      spacing: 0.75,
      fontSize: 0.9,
    },
    comfortable: {
      spacing: 1,
      fontSize: 1,
    },
  },
  breakpoints: {
    mobile: '640px',
    tablet: '1024px',
    desktop: '1024px',
  },
} as const;

