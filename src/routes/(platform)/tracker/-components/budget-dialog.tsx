import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Form from "#/components/ui/form";
import MoneyField from "#/components/ui/money-field";
import { authClient } from "#/lib/auth-client";
import { parseMoney } from "#/lib/money";
import { budgetInput } from "#/lib/schemas";

export default function BudgetDialog(props: { budget: number; open: boolean; onClose: () => void }) {
  const auth = useAuth();
  const toast = useToast();
  const [invalid, setInvalid] = useState(false);

  const handleClose = () => {
    setInvalid(false);
    props.onClose();
  };

  const handleSave = async (data: FormData) => {
    const budget = budgetInput.safeParse(parseMoney(String(data.get("budget"))));
    setInvalid(!budget.success);
    if (!budget.success) return;
    try {
      const { error } = await authClient.updateUser({ monthlyBudget: budget.data });
      if (error) throw error;
    } catch {
      toast.show({ message: "Unable to save your monthly budget. Please try again.", severity: "error" });
      return;
    }
    void auth.refresh().catch(() => undefined);
    props.onClose();
    toast.show({ message: "Your monthly budget has been saved.", severity: "success" });
  };

  return (
    <Dialog open={props.open} onClose={handleClose} aria-labelledby={"budget-title"} maxWidth={"xs"} fullWidth>
      <Form onSubmit={handleSave} noValidate>
        {(pending) => (
          <>
            <DialogTitle id={"budget-title"}>Set Monthly Budget</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Choose how much you plan to spend each month. Enter 0 to remove your budget.
              </DialogContentText>
              <MoneyField
                className={"mt-5"}
                name={"budget"}
                label={"Monthly Budget"}
                defaultValue={props.budget ? props.budget.toFixed(2) : ""}
                error={invalid}
                helperText={invalid && "Enter an amount from $0 to $1,000,000."}
                autoFocus
                fullWidth
                required
              />
            </DialogContent>
            <DialogActions className={"px-6 pb-5"}>
              <Button color={"inherit"} onClick={handleClose}>
                Cancel
              </Button>
              <Button variant={"contained"} type={"submit"} loading={pending}>
                Save Changes
              </Button>
            </DialogActions>
          </>
        )}
      </Form>
    </Dialog>
  );
}
