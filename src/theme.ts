import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    // Picks text colors that meet WCAG AA on filled buttons and alerts.
    contrastThreshold: 4.5,
  },
  typography: {
    fontFamily: "'Roboto Variable', sans-serif",
  },
  components: {
    // Touch targets of at least 40 pixels.
    MuiButton: { styleOverrides: { root: { minHeight: 40 } } },
    MuiIconButton: { styleOverrides: { root: { minHeight: 40, minWidth: 40 } } },
    // The default error color is too dark for a label on a filled field.
    MuiInputLabel: {
      styleOverrides: { root: ({ theme }) => ({ "&.Mui-error": { color: theme.palette.error.light } }) },
    },
  },
});

export default theme;
