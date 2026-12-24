import robotoLatin from "@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2?url";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import AppProvider from "#/components/app-provider";
import ConceptNotice from "#/components/concept-notice";
import { siteLinks, siteMeta } from "#/lib/seo";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#182632" },
      ...siteMeta,
    ],
    links: [
      ...siteLinks,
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
