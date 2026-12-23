import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { type ReactNode, useState } from "react";

import AuthProvider from "#/components/contexts/auth-context";
import ToastProvider from "#/components/contexts/toast-context";
import theme from "#/theme";

/** An Emotion cache that puts every MUI style in the `mui` cascade layer, which `styles.css` orders with Tailwind's. */
function createStyleCache() {
  const cache = createCache({ key: "mui" });
  const insert = cache.insert;
  cache.insert = (selector, serialized, sheet, shouldCache) =>
    insert(selector, { ...serialized, styles: `@layer mui {${serialized.styles}}` }, sheet, shouldCache);
  return cache;
}

// The browser's cache takes over the server's style tags when it is created, which has to happen before hydration. The
// server needs one for each request, since a cache omits the styles it has already sent.
const browserCache = typeof document === "undefined" ? undefined : createStyleCache();

export default function AppProvider(props: { children: ReactNode }) {
  const [cache] = useState(() => browserCache ?? createStyleCache());

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <AuthProvider>
            <ToastProvider>{props.children}</ToastProvider>
          </AuthProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}
