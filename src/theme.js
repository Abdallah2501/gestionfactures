import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#2563eb', // Bleu SaaS moderne
      light: '#eff6ff',
      dark: '#1e40af',
    },
    secondary: {
      main: '#64748b',
    },
    background: {
      default: '#f8fafc', // Gris très clair pour le fond
      paper: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#ecfdf5',
    },
    warning: {
      main: '#f59e0b',
      light: '#fffbeb',
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
    h4: { fontWeight: 800, letterSpacing: '-0.5px' },
    h6: { fontWeight: 700 },
    subtitle2: { color: '#64748b' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          padding: '8px 20px',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        },
      },
    },
  },
});

export default theme;