import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ForumIcon from "@mui/icons-material/Forum";
import MenuIcon from "@mui/icons-material/Menu";
import MessageIcon from "@mui/icons-material/Message";
import PaidIcon from "@mui/icons-material/Paid";
import SchoolIcon from "@mui/icons-material/School";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import {
  AppBar,
  Box,
  Chip,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import Loading from "#/components/loading";
import { ListItemButtonLink } from "#/components/ui/links";
import LoginView from "#/components/views/login-view";
import MessageView from "#/components/views/message-view";

const links = [
  {
    label: "Learn",
    icon: <SchoolIcon />,
    href: "/learn",
  },
  {
    label: "Shop",
    icon: <ShoppingCartIcon />,
    href: "/shop",
  },
  {
    label: "Community",
    icon: <ForumIcon />,
    href: "/community",
  },
  {
    label: "Assistance",
    icon: <MessageIcon />,
    href: "/chat",
  },
  {
    label: "Budgeting",
    icon: <PaidIcon />,
    href: "/tracker",
  },
  {
    label: "Profile",
    icon: <AccountCircleIcon />,
    href: "/profile",
  },
] as const;

export default function AppShell(props: { children: ReactNode }) {
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const auth = useAuth();

  const [open, setOpen] = useState(false);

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

  const handleNavigate = (href: (typeof links)[number]["href"]) => {
    setOpen(false);
    void navigate({ to: href });
  };

  return (
    <Box className={"flex h-full"}>
      <AppBar className={"z-20"}>
        <Toolbar>
          <Box>
            <Tooltip title={"Menu"} placement={"right"}>
              <IconButton
                aria-label={"Open menu"}
                className={"mr-1"}
                sx={{
                  display: { xs: "block", sm: "none" },
                }}
                onClick={() => setOpen(true)}
              >
                <MenuIcon />
              </IconButton>
            </Tooltip>
            <Box
              component={Link}
              sx={{
                display: { xs: "none", sm: "block" },
              }}
              to={"/"}
            >
              <img className={"h-[40px]"} src={"/title.png"} alt={"Pennywise"} />
            </Box>
          </Box>
          <Box className={"flex-1"} />
          <Box>
            <Chip label={`${auth.user.points} Points`} />
          </Box>
        </Toolbar>
      </AppBar>
      <Drawer
        className={"z-10 w-[200px] shrink-0 [&>.MuiDrawer-paper]:w-[200px]"}
        sx={{ display: { xs: "none", sm: "block" } }}
        variant={"permanent"}
      >
        <Toolbar />
        <Box component={"nav"} aria-label={"Main"}>
          <List>
            {links.map((link) => (
              <ListItem key={link.label} disablePadding>
                <ListItemButtonLink to={link.href} selected={isCurrent(link.href)}>
                  <ListItemIcon>{link.icon}</ListItemIcon>
                  <ListItemText primary={link.label} />
                </ListItemButtonLink>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Drawer
        className={"[&>.MuiDrawer-paper]:w-[200px]"}
        sx={{ display: { xs: "block", sm: "none" } }}
        variant={"temporary"}
        open={open}
        onClose={() => setOpen(false)}
      >
        <List component={"nav"} aria-label={"Main"}>
          {links.map((link) => (
            <ListItem key={link.label} component={"div"} disablePadding>
              <ListItemButton onClick={() => handleNavigate(link.href)} selected={isCurrent(link.href)}>
                <ListItemIcon>{link.icon}</ListItemIcon>
                <ListItemText primary={link.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
      <Box className={"grid min-w-0 flex-1 grid-rows-[auto_1fr]"}>
        <Toolbar />
        <Box className={"min-w-0"} component={"main"}>
          {props.children}
        </Box>
      </Box>
    </Box>
  );
}
