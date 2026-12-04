'use client';

import { ThemeProvider, createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#315BC5', dark: '#2448A0', contrastText: '#FFFFFF' },
    background: { default: '#F7F4EE', paper: '#FFFEFB' },
    text: { primary: '#242A32', secondary: '#58636F' },
    divider: '#E2DDD3',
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
        body: { backgroundColor: '#F7F4EE' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #E2DDD3',
          backgroundImage: 'none',
          boxShadow: '0 8px 26px rgba(36, 42, 50, 0.035)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { minHeight: 44, borderRadius: 10, paddingInline: 20 },
        contained: { boxShadow: 'none', '&:hover': { boxShadow: '0 6px 18px rgba(49, 91, 197, 0.2)' } },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10, backgroundColor: '#FFFEFB' },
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
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
