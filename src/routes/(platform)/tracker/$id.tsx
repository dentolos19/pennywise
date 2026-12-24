import { Button } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import Loading from "#/components/loading";
import MessageView from "#/components/message-view";
import NotFound from "#/components/not-found";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import { useLoad } from "#/hooks/use-load";
import { useToast } from "#/hooks/use-toast";
import { deleteExpenseAction, getExpenseAction, updateExpenseAction } from "#/lib/functions/expenses";
import type { ExpenseInput } from "#/lib/schemas";
import { pageHead } from "#/lib/seo";

import ExpenseForm from "./-components/expense-form";

export const Route = createFileRoute("/(platform)/tracker/$id")({
  component: EditExpensePage,
  head: () => pageHead("Edit Expense"),
});

function EditExpensePage() {
  const { id } = Route.useParams();

  const navigate = useNavigate();
  const toast = useToast();

  const [deleting, setDeleting] = useState(false);
  const { data: expense, failed, loading, retry } = useLoad(() => getExpenseAction({ data: id }), id);

  if (loading) return <Loading />;
  if (failed)
    return (
      <MessageView title={"Unable to Load Expense"} message={"Check your connection and try again."} onRetry={retry} />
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
      <ExpenseForm
        key={expense.id}
        title={"Edit Expense"}
        submitLabel={"Save Changes"}
        expense={expense}
        onSubmit={handleSave}
      >
        <Button className={"max-sm:w-full sm:ml-auto"} color={"error"} onClick={() => setDeleting(true)}>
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
