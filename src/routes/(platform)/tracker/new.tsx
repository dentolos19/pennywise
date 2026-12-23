import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useToast } from "#/components/contexts/toast-context";
import { createExpenseAction } from "#/lib/functions/expenses";
import type { ExpenseInput } from "#/lib/schemas";

import ExpenseForm from "./-components/expense-form";

export const Route = createFileRoute("/(platform)/tracker/new")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleCreate = async (expense: ExpenseInput) => {
    try {
      await createExpenseAction({ data: expense });
      toast.show({ message: "Your expense has been added.", severity: "success" });
      void navigate({ to: "/tracker" });
    } catch {
      toast.show({ message: "Unable to add your expense. Please try again.", severity: "error" });
    }
  };

  return <ExpenseForm title={"Add Expense"} submitLabel={"Add"} onSubmit={handleCreate} />;
}
