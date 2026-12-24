import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import ErrorOccurred from "#/components/error";
import Loading from "#/components/loading";
import NotFound from "#/components/not-found";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultViewTransition: true,
    defaultPendingComponent: Loading,
    defaultPendingMs: 150,
    defaultPendingMinMs: 300,
    defaultErrorComponent: ErrorOccurred,
    defaultNotFoundComponent: NotFound,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }

  interface HistoryState {
    /** Opens the sign-up form instead of the sign-in form for someone who is signed out. */
    signUp?: boolean;
  }
}
