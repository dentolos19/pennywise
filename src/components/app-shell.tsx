import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ForumIcon from "@mui/icons-material/Forum";
import MessageIcon from "@mui/icons-material/Message";
import SavingsIcon from "@mui/icons-material/Savings";
import SchoolIcon from "@mui/icons-material/School";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { BottomNavigation, List, ListItem, ListItemIcon, ListItemText } from "@mui/material";
import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";

import Loading from "#/components/loading";
import LoginView from "#/components/login-view";
import MessageView from "#/components/message-view";
import { BottomNavigationActionLink, IconButtonLink, ListItemButtonLink } from "#/components/ui/links";
import Points from "#/components/ui/points";
import { useAuth } from "#/hooks/use-auth";

const links = [
  { label: "Learn", icon: <SchoolIcon />, href: "/learn" },
  { label: "Budgeting", icon: <SavingsIcon />, href: "/tracker" },
  { label: "Shop", icon: <StorefrontIcon />, href: "/shop" },
  { label: "Community", icon: <ForumIcon />, href: "/community" },
  { label: "Assistance", icon: <MessageIcon />, href: "/chat" },
] as const;

const profile = { label: "Profile", icon: <AccountCircleIcon />, href: "/profile" } as const;

export default function AppShell(props: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const auth = useAuth();

  if (auth.loading) return <Loading />;
  if (!auth.user && auth.failed)
    return (
      <MessageView
        title={"Unable to Load Your Account"}
        message={"Check your connection and try again."}
        onRetry={() => void auth.refresh()}
      />
    );
  if (!auth.user) return <LoginView />;

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className={"flex flex-1"}>
      <a
        className={
          "fixed top-2 left-2 z-1100 -translate-y-20 rounded-lg bg-primary px-4 py-2.5 font-semibold text-ground focus:translate-y-0"
        }
        href={"#content"}
      >
        Skip to Content
      </a>
      <aside
        className={
          "sticky top-0 flex h-[calc(100dvh-var(--concept-notice-height))] w-60 shrink-0 flex-col overflow-y-auto border-r border-divider bg-surface px-3 py-5 max-md:hidden"
        }
      >
        <Link className={"mx-2 mb-5 flex min-h-11 items-center rounded"} to={"/"}>
          <img className={"h-9"} src={"/title.png"} width={169} height={36} alt={"Pennywise"} />
        </Link>
        <nav className={"flex flex-1 flex-col justify-between"} aria-label={"Main"}>
          <List disablePadding>
            {links.map((link) => (
              <NavigationItem key={link.href} {...link} current={isCurrent(link.href)} />
            ))}
          </List>
          <div>
            <Points className={"mx-3 mb-3"} value={auth.user.points} />
            <List disablePadding>
              <NavigationItem {...profile} current={isCurrent(profile.href)} />
            </List>
          </div>
        </nav>
      </aside>
      <div className={"flex min-w-0 flex-1 flex-col pb-(--navigation-height)"}>
        <header
          className={
            "sticky top-0 z-20 flex h-(--header-height) items-center gap-2 border-b border-divider bg-surface pr-1.5 pl-4 md:hidden"
          }
        >
          <Link className={"flex min-h-11 items-center rounded"} to={"/"}>
            <img className={"h-7"} src={"/title.png"} width={132} height={28} alt={"Pennywise"} />
          </Link>
          <Points className={"ml-auto text-sm"} value={auth.user.points} />
          <IconButtonLink
            aria-label={"Profile"}
            color={isCurrent(profile.href) ? "primary" : "inherit"}
            to={profile.href}
          >
            {profile.icon}
          </IconButtonLink>
        </header>
        <main
          className={"flex min-w-0 flex-1 flex-col outline-none [view-transition-name:content]"}
          id={"content"}
          tabIndex={-1}
        >
          {props.children}
        </main>
      </div>
      <BottomNavigation
        aria-label={"Main"}
        className={
          "fixed inset-x-0 bottom-(--concept-notice-height) z-20 h-(--navigation-height) border-t border-divider bg-surface md:hidden"
        }
        component={"nav"}
        value={links.find((link) => isCurrent(link.href))?.href ?? null}
        showLabels
      >
        {links.map((link) => (
          <BottomNavigationActionLink
            key={link.href}
            className={
              "min-w-0 px-0 [&_.MuiBottomNavigationAction-label]:text-[0.6875rem] sm:[&_.MuiBottomNavigationAction-label]:text-xs"
            }
            icon={link.icon}
            label={link.label}
            to={link.href}
            value={link.href}
          />
        ))}
      </BottomNavigation>
    </div>
  );
}

function NavigationItem(props: {
  current: boolean;
  href: (typeof links)[number]["href"] | typeof profile.href;
  icon: ReactNode;
  label: string;
}) {
  return (
    <ListItem className={"mb-1"} disablePadding>
      <ListItemButtonLink className={"min-h-11 rounded-lg px-3 py-1.5"} selected={props.current} to={props.href}>
        <ListItemIcon className={props.current ? "min-w-9 text-primary" : "min-w-9 text-muted"}>
          {props.icon}
        </ListItemIcon>
        <ListItemText primary={props.label} slotProps={{ primary: { className: "font-medium" } }} />
      </ListItemButtonLink>
    </ListItem>
  );
}
