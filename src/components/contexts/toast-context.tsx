import { Alert, Snackbar, type SnackbarCloseReason } from "@mui/material";
import React, { createContext, type SyntheticEvent, useContext, useRef, useState } from "react";

type ToastProps = {
  message: string;
  severity: "success" | "info" | "warning" | "error";
};

type ToastContextProps = {
  show: (props: ToastProps) => void;
};

const ToastContext = createContext<ToastContextProps>({
  show: () => {
    throw new Error("Function not implemented.");
  },
});

export function useToast() {
  return useContext(ToastContext);
}

export default function ToastProvider(props: { children: React.ReactNode }) {
  const nextKey = useRef(0);
  const [state, setState] = useState<{
    open: boolean;
    toasts: (ToastProps & { key: number })[];
  }>({ open: false, toasts: [] });

  const toast = state.toasts[0];

  const addToast = (props: ToastProps) => {
    const key = ++nextKey.current;
    // A newer message closes the one on screen, and shows once that one is gone.
    setState((current) => ({
      open: current.toasts.length === 0,
      toasts: [...current.toasts, { ...props, key }],
    }));
  };

  const handleClose = (_event: Event | SyntheticEvent, reason?: SnackbarCloseReason) => {
    if (reason === "clickaway") return;
    setState((current) => ({ ...current, open: false }));
  };

  const handleExited = () => {
    setState((current) => ({ open: current.toasts.length > 1, toasts: current.toasts.slice(1) }));
  };

  return (
    <ToastContext.Provider value={{ show: addToast }}>
      {props.children}
      <Snackbar
        key={toast ? toast.key : undefined}
        open={state.open}
        autoHideDuration={5000}
        onClose={handleClose}
        // At the top, where it covers neither the navigation nor the add button.
        anchorOrigin={{ horizontal: "center", vertical: "top" }}
        className={"top-[calc(var(--header-height)+1rem)]"}
        slotProps={{
          transition: { onExited: handleExited },
        }}
      >
        <Alert
          className={"items-center border-divider bg-track text-base shadow-lg"}
          variant={"outlined"}
          severity={toast?.severity}
          onClose={handleClose}
        >
          {toast?.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
