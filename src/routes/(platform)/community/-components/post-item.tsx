import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Card, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { type MouseEvent, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import UserAvatar from "#/components/ui/user-avatar";
import { deletePostAction } from "#/lib/functions/posts";
import type { PostWithUser } from "#/lib/posts";

dayjs.extend(relativeTime);

export default function PostItem(props: { data: PostWithUser; onDeleted: () => void }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const [broken, setBroken] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [anchorElement, setAnchorElement] = useState<HTMLElement>();

  const handleMore = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorElement(event.currentTarget);
  };

  const handleEdit = () => {
    setAnchorElement(undefined);
    void navigate({ to: "/community/$id", params: { id: props.data.id } });
  };

  const handleDelete = async () => {
    try {
      await deletePostAction({ data: props.data.id });
      toast.show({ message: "Your post has been deleted.", severity: "success" });
      props.onDeleted();
    } catch (error) {
      const message =
        error instanceof Error && error.message.startsWith("Too many ")
          ? error.message
          : "Unable to delete your post. Please try again.";
      toast.show({ message, severity: "error" });
    }
  };

  const createdAt = dayjs(props.data.createdAt);
  const own = auth.user?.id === props.data.user?.id;
  const menuId = `post-menu-${props.data.id}`;

  return (
    <Card className={"rounded-2xl border border-divider"} component={"li"}>
      <div className={"flex items-center gap-3 py-3 pr-2 pl-5"}>
        <UserAvatar name={props.data.user?.name} />
        <div className={"min-w-0 flex-1"}>
          <Typography className={"font-semibold wrap-anywhere"} component={"h2"}>
            {props.data.user?.name || "Unknown User"}
          </Typography>
          <Typography className={"text-sm"} color={"textSecondary"}>
            <time dateTime={createdAt.toISOString()} title={createdAt.format("MMMM D, YYYY h:mm A")}>
              {dayjs().diff(createdAt, "day") < 7 ? createdAt.fromNow() : createdAt.format("MMMM D, YYYY")}
            </time>
          </Typography>
        </div>
        {own && (
          <>
            <IconButton
              aria-label={"Post options"}
              aria-haspopup={"menu"}
              aria-expanded={!!anchorElement}
              aria-controls={anchorElement ? menuId : undefined}
              onClick={handleMore}
            >
              <MoreVertIcon />
            </IconButton>
            <Menu
              id={menuId}
              anchorEl={anchorElement}
              open={!!anchorElement}
              onClose={() => setAnchorElement(undefined)}
            >
              <MenuItem className={"min-h-11"} onClick={handleEdit}>
                <ListItemIcon>
                  <EditIcon />
                </ListItemIcon>
                <ListItemText>Edit</ListItemText>
              </MenuItem>
              <MenuItem
                className={"min-h-11"}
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
        )}
      </div>
      <Typography className={"px-5 pb-5 wrap-anywhere whitespace-pre-line"}>{props.data.content}</Typography>
      {props.data.mediaUrl && !broken && (
        // Another user chose this address, so the request does not say which page or site it comes from.
        <img
          className={"max-h-96 w-full object-cover"}
          src={props.data.mediaUrl}
          alt={"Attached by the author"}
          loading={"lazy"}
          referrerPolicy={"no-referrer"}
          onError={() => setBroken(true)}
        />
      )}
    </Card>
  );
}
