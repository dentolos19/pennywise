import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import dayjs from "dayjs";
import { type MouseEvent, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import { deletePostAction } from "#/lib/functions/posts";
import type { PostWithUser } from "#/lib/posts";

export default function PostItem(props: { className?: string; data: PostWithUser; onDeleted: () => void }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const [deleting, setDeleting] = useState(false);
  const [anchorElement, setAnchorElement] = useState<HTMLElement>();

  const handleMore = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorElement(event.currentTarget);
  };

  const handleEdit = () => {
    void navigate({ to: "/community/$id", params: { id: props.data.id } });
  };

  const handleDelete = async () => {
    try {
      await deletePostAction({ data: props.data.id });
      toast.show({ message: "Your post has been deleted.", severity: "success" });
      props.onDeleted();
    } catch {
      toast.show({ message: "Unable to delete your post. Please try again.", severity: "error" });
    }
  };

  return (
    <Card className={props.className}>
      <CardHeader
        avatar={
          <Avatar sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}>
            {props.data.user?.name?.[0]?.toUpperCase() || "?"}
          </Avatar>
        }
        title={props.data.user?.name || "Unknown User"}
        subheader={dayjs(props.data.createdAt).format("MMMM D, YYYY")}
        action={
          auth.user?.id === props.data.user?.id && (
            <>
              <IconButton aria-label={"Post options"} aria-haspopup={"menu"} onClick={handleMore}>
                <MoreVertIcon />
              </IconButton>
              <Menu anchorEl={anchorElement} open={!!anchorElement} onClose={() => setAnchorElement(undefined)}>
                <MenuItem onClick={handleEdit}>
                  <ListItemIcon>
                    <EditIcon />
                  </ListItemIcon>
                  <ListItemText>Edit</ListItemText>
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setAnchorElement(undefined);
                    setDeleting(true);
                  }}
                >
                  <ListItemIcon>
                    <DeleteIcon />
                  </ListItemIcon>
                  <ListItemText>Delete</ListItemText>
                </MenuItem>
              </Menu>
              <ConfirmDialog
                open={deleting}
                title={"Delete Post?"}
                message={"Your post will be removed from the community. This cannot be undone."}
                onConfirm={handleDelete}
                onClose={() => setDeleting(false)}
              />
            </>
          )
        }
      />
      {props.data.mediaUrl && (
        <CardMedia component={"img"} className={"h-[200px]"} image={props.data.mediaUrl} alt={""} />
      )}
      <CardContent>
        <Typography className={"wrap-anywhere whitespace-pre-line"} color={"textSecondary"}>
          {props.data.content}
        </Typography>
      </CardContent>
    </Card>
  );
}
