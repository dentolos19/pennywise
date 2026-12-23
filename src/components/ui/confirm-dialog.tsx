import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { useId, useState } from "react";

/** Asks before deleting something. `onConfirm` reports its own failure, and the dialog closes either way. */
export default function ConfirmDialog(props: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const id = useId();
  const [pending, setPending] = useState(false);

  const handleClose = () => {
    if (!pending) props.onClose();
  };

  const handleConfirm = async () => {
    setPending(true);
    try {
      await props.onConfirm();
    } finally {
      setPending(false);
      props.onClose();
    }
  };

  return (
    <Dialog open={props.open} onClose={handleClose} aria-labelledby={`${id}-title`} aria-describedby={`${id}-message`}>
      <DialogTitle id={`${id}-title`}>{props.title}</DialogTitle>
      <DialogContent>
        <DialogContentText id={`${id}-message`}>{props.message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color={"inherit"} disabled={pending} onClick={handleClose} autoFocus>
          Cancel
        </Button>
        <Button variant={"contained"} color={"error"} loading={pending} onClick={handleConfirm}>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}
