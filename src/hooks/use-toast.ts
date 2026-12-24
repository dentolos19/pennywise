import type { AlertColor } from "@mui/material";
import { createContext, useContext } from "react";

export type ToastProps = { message: string; severity: AlertColor };

export const ToastContext = createContext<{ show: (props: ToastProps) => void } | null>(null);

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast must be used inside <ToastProvider>.");
  return toast;
}
