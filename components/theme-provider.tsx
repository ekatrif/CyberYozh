'use client';

import { ThemeProvider, createTheme } from '@mui/material/styles';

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
    MuiCard: {
      styleOverrides: {
        root: ({ theme: currentTheme }) => ({
          border: '1px solid var(--mui-palette-divider)',
          backgroundImage: 'none',
          boxShadow: '0 8px 26px rgba(36, 42, 50, 0.035)',
          ...currentTheme.applyStyles('dark', { boxShadow: '0 8px 26px rgba(0, 0, 0, 0.18)' }),
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { minHeight: 44, borderRadius: 10, paddingInline: 20 },
        contained: ({ theme: currentTheme }) => ({
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 6px 18px rgba(49, 91, 197, 0.2)' },
          ...currentTheme.applyStyles('dark', {
            '&:hover': { boxShadow: '0 6px 18px rgba(0, 0, 0, 0.3)' },
          }),
        }),
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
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
