import { Button } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import NotFound from "#/components/not-found";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import MessageView from "#/components/views/message-view";
import type { Expense } from "#/lib/expenses";
import { deleteExpenseAction, getExpenseAction, updateExpenseAction } from "#/lib/functions/expenses";
import type { ExpenseInput } from "#/lib/schemas";

import ExpenseForm from "./-components/expense-form";

export const Route = createFileRoute("/(platform)/tracker/$id")({
  component: Page,
});

function Page() {
  const { id } = Route.useParams();

  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [expense, setExpense] = useState<Expense | undefined>();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    getExpenseAction({ data: id })
      .then((res) => {
        if (active) setExpense(res);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (loading) return <Loading />;
  if (loadError)
    return (
      <MessageView
        title={"Unable to Load Expense"}
        message={"Check your connection and try again."}
        onRetry={() => setAttempt((current) => current + 1)}
      />
    );
  if (!expense) return <NotFound />;

  const handleSave = async (input: ExpenseInput) => {
    try {
      await updateExpenseAction({ data: { id, ...input } });
      toast.show({ message: "Your expense has been updated.", severity: "success" });
      void navigate({ to: "/tracker" });
    } catch {
      toast.show({ message: "Unable to update your expense. Please try again.", severity: "error" });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteExpenseAction({ data: id });
      toast.show({ message: "Your expense has been deleted.", severity: "success" });
      void navigate({ to: "/tracker" });
    } catch {
      toast.show({ message: "Unable to delete your expense. Please try again.", severity: "error" });
    }
  };

  return (
    <>
      <ExpenseForm title={"Edit Expense"} submitLabel={"Save Changes"} expense={expense} onSubmit={handleSave}>
        <Button variant={"outlined"} color={"error"} onClick={() => setDeleting(true)}>
          Delete
        </Button>
      </ExpenseForm>
      <ConfirmDialog
        open={deleting}
        title={"Delete Expense?"}
        message={`"${expense.name}" will be removed from your expenses. This cannot be undone.`}
        onConfirm={handleDelete}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}
