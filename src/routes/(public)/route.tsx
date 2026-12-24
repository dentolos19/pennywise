import { createFileRoute, Outlet } from "@tanstack/react-router";

import { ButtonLink } from "#/components/ui/links";
import { useAuth } from "#/hooks/use-auth";

export const Route = createFileRoute("/(public)")({
  component: Layout,
});

function Layout() {
  const auth = useAuth();

  return (
    <div className={"flex flex-1 flex-col"}>
      <header className={"mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 md:px-8"}>
        <img className={"h-9 md:h-10"} src={"/title.png"} width={188} height={40} alt={"Pennywise"} />
        <ButtonLink color={"inherit"} to={"/learn"}>
          {auth.user ? "Open App" : "Sign In"}
        </ButtonLink>
      </header>
      <main className={"flex-1"}>
        <Outlet />
      </main>
    </div>
  );
}
