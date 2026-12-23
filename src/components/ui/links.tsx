import {
  Button,
  type ButtonProps,
  CardActionArea,
  type CardActionAreaProps,
  Fab,
  type FabProps,
  ListItemButton,
  type ListItemButtonProps,
} from "@mui/material";
import { createLink } from "@tanstack/react-router";

// MUI controls that render as anchors and navigate with the router.
export const ButtonLink = createLink((props: ButtonProps<"a">) => <Button {...props} component={"a"} />);
export const CardActionAreaLink = createLink((props: CardActionAreaProps<"a">) => (
  <CardActionArea {...props} component={"a"} />
));
export const FabLink = createLink((props: FabProps<"a">) => <Fab {...props} component={"a"} />);
export const ListItemButtonLink = createLink((props: ListItemButtonProps<"a">) => (
  <ListItemButton {...props} component={"a"} />
));
