import { createTheme } from "@mui/material/styles";

// The colors come from the logo: the raccoon's navy ink, the slate of the wordmark, and a light blue. Gold marks points.
const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "dark",
    // Picks text colors that meet WCAG AA on filled buttons and alerts.
    contrastThreshold: 4.5,
    background: { default: "#0f1a24", paper: "#182632" },
    divider: "#2d4152",
    error: { main: "#ff8f88" },
    primary: { main: "#90caf9" },
    success: { main: "#6dd3a0" },
    text: { primary: "#f1f6fa", secondary: "#a9bccb" },
    warning: { main: "#ffca4b" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "'Roboto Variable', sans-serif",
    button: { fontSize: "1rem", fontWeight: 600, letterSpacing: 0, textTransform: "none" },
  },
  components: {
    // Touch targets of at least 44 pixels.
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, "&:active": { transform: "translateY(1px)" } } },
      variants: [
        {
          props: { color: "inherit", variant: "outlined" },
          style: { "&:not(:hover)": { borderColor: "var(--mui-palette-divider)" } },
        },
      ],
    },
    MuiDialog: { styleOverrides: { paper: { border: "1px solid var(--mui-palette-divider)" } } },
    MuiIconButton: { styleOverrides: { root: { minHeight: 44, minWidth: 44 } } },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none" } } },
    MuiTab: { styleOverrides: { root: { fontSize: "1rem", fontWeight: 600, textTransform: "none" } } },
  },
});

export default theme;
