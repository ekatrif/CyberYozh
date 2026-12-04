'use client';

import { ThemeProvider, createTheme } from '@mui/material/styles';

const shadows = {
  surface: {
    light: '0 8px 26px rgba(36, 42, 50, 0.035)',
    dark: '0 8px 26px rgba(0, 0, 0, 0.18)',
  },
  raised: {
    light: '0 12px 28px rgba(36, 42, 50, 0.09)',
    dark: '0 12px 28px rgba(0, 0, 0, 0.3)',
  },
  button: {
    light: '0 6px 18px rgba(49, 91, 197, 0.2)',
    dark: '0 6px 18px rgba(0, 0, 0, 0.3)',
  },
} as const;

const activePostCard = {
  transform: 'translateY(-4px)',
  borderColor: 'var(--mui-palette-primary-main)',
  boxShadow: shadows.raised.light,
};

const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#315BC5', dark: '#2448A0', light: '#88A3E7', contrastText: '#FFFFFF' },
        background: { default: '#F7F4EE', paper: '#FFFEFB' },
        text: { primary: '#242A32', secondary: '#58636F' },
        divider: '#E2DDD3',
      },
    },
    dark: {
      palette: {
        primary: { main: '#A8C4FF', dark: '#84A9F5', light: '#D3E3FF', contrastText: '#122033' },
        background: { default: '#111923', paper: '#1B2634' },
        text: { primary: '#F4F7FB', secondary: '#B7C3D2' },
        divider: '#37465A',
      },
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: 'var(--font-manrope), Arial, sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.12 },
    h2: { fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.2 },
    h3: { fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.25 },
    body1: { lineHeight: 1.7 },
    body2: { lineHeight: 1.65 },
    button: { fontWeight: 700, textTransform: 'none', letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: 'var(--mui-palette-background-default)' },
        '.page-shell': {
          maxWidth: 960,
          paddingTop: 56,
          paddingBottom: 88,
          overflowWrap: 'anywhere',
        },
        '.brand-link': {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          color: 'var(--mui-palette-text-primary)',
          textDecoration: 'none',
          '&:hover': { color: 'var(--mui-palette-primary-main)' },
        },
        '.brand-mark': {
          display: 'inline-grid',
          placeItems: 'center',
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: 'var(--mui-palette-primary-main)',
          color: 'var(--mui-palette-primary-contrastText)',
          font: '800 18px var(--font-manrope), Arial, sans-serif',
        },
        '.post-link': {
          color: 'var(--mui-palette-text-primary)',
          textDecoration: 'underline',
          textDecorationColor: 'transparent',
          textUnderlineOffset: '0.15em',
          transition: 'color 420ms ease-in-out, text-decoration-color 420ms ease-in-out',
        },
        '.post-card:focus-within .post-link': {
          color: 'var(--mui-palette-primary-main)',
          textDecorationColor: 'var(--mui-palette-primary-main)',
        },
        '.subtle-link': {
          color: 'var(--mui-palette-primary-main)',
          fontWeight: 700,
          textDecorationColor: 'var(--mui-palette-primary-light)',
          textUnderlineOffset: '0.22em',
          '&:hover': {
            color: 'var(--mui-palette-primary-main)',
            textDecorationColor: 'currentColor',
          },
        },
        '.loading-surface': {
          boxShadow: shadows.surface.light,
        },
        '.dark .loading-surface': {
          boxShadow: shadows.surface.dark,
        },
        '.loading-emblem': {
          position: 'relative',
          display: 'grid',
          flex: '0 0 60px',
          placeItems: 'center',
          width: 60,
          height: 60,
          borderRadius: 18,
        },
        '.loading-emblem-ring': {
          position: 'absolute',
          inset: 7,
          border: '3px solid',
          borderRadius: '50%',
          animation: 'loading-spin 1s linear infinite',
        },
        '.loading-emblem-letter': {
          position: 'relative',
          fontSize: '1.1rem',
          fontWeight: 800,
        },
        '.loading-line': {
          height: 10,
          borderRadius: 999,
          background: 'linear-gradient(90deg, var(--mui-palette-divider) 25%, var(--mui-palette-background-paper) 50%, var(--mui-palette-divider) 75%)',
          backgroundSize: '200% 100%',
          animation: 'loading-shimmer 1.8s ease-in-out infinite',
        },
        '@keyframes loading-spin': {
          to: { transform: 'rotate(360deg)' },
        },
        '@keyframes loading-shimmer': {
          to: { backgroundPosition: '-200% 0' },
        },
        ':focus-visible, .page-shell button:focus-visible': {
          outline: '3px solid var(--mui-palette-primary-main)',
          outlineOffset: 3,
        },
        '.visually-hidden': {
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        },
        '@media (hover: hover)': {
          '.post-card:hover .post-link': {
            color: 'var(--mui-palette-primary-main)',
            textDecorationColor: 'var(--mui-palette-primary-main)',
          },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '.post-link': { transition: 'none' },
          '.loading-emblem-ring, .loading-line': { animation: 'none' },
        },
        '@media (max-width: 600px)': {
          '.page-shell': { paddingTop: 36, paddingBottom: 64 },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme: currentTheme }) => ({
          border: '1px solid var(--mui-palette-divider)',
          backgroundImage: 'none',
          boxShadow: shadows.surface.light,
          ...currentTheme.applyStyles('dark', { boxShadow: shadows.surface.dark }),
          '&.post-card': {
            transform: 'translateY(0)',
            transition: 'transform 420ms ease-in-out, box-shadow 420ms ease-in-out, border-color 420ms ease-in-out',
            '@media (hover: hover)': {
              '&:hover': activePostCard,
            },
            '&:focus-within': activePostCard,
            '.dark &:hover, .dark &:focus-within': { boxShadow: shadows.raised.dark },
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              '&:hover, &:focus-within': { transform: 'none' },
            },
          },
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { minHeight: 44, borderRadius: 10, paddingInline: 20 },
        contained: ({ theme: currentTheme }) => ({
          boxShadow: 'none',
          '&:hover': { boxShadow: shadows.button.light },
          ...currentTheme.applyStyles('dark', {
            '&:hover': { boxShadow: shadows.button.dark },
          }),
        }),
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiSelect: {
      styleOverrides: { root: { minHeight: 44 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10, backgroundColor: 'var(--mui-palette-background-paper)' },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 12, alignItems: 'center' } },
    },
    MuiLink: {
      styleOverrides: { root: { textUnderlineOffset: '0.2em' } },
    },
  },
});

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeProvider theme={theme} defaultMode="system" disableTransitionOnChange>{children}</ThemeProvider>;
}
