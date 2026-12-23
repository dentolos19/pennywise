import robotoLatin from "@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2?url";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import AppProvider from "#/components/app-provider";
import ConceptNotice from "#/components/concept-notice";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#182632" },
      { title: "Pennywise" },
      {
        name: "description",
        content:
          "Pennywise helps teenagers build money skills with short lessons, rewards, a community, an AI assistant, and an expense tracker.",
      },
    ],
    links: [
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "preload", href: robotoLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang={"en"}>
      <head>
        <HeadContent />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
        <ConceptNotice />
        <Scripts />
      </body>
    </html>
  ),
});
