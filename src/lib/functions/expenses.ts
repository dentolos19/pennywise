import { createServerFn } from "@tanstack/react-start";

import { createExpense, deleteExpense, getExpense, getExpenses, updateExpense } from "#/lib/expenses.server";
import { requireUser } from "#/lib/functions/middleware";
import { expenseInput, recordId } from "#/lib/schemas";

export const getExpensesAction = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(({ context }) => getExpenses(context.userId));

export const getExpenseAction = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(recordId)
  .handler(({ context, data }) => getExpense(context.userId, data));

export const createExpenseAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(expenseInput)
  .handler(({ context, data }) => createExpense(context.userId, data));

export const updateExpenseAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(expenseInput.extend({ id: recordId }))
  .handler(({ context, data: { id, ...input } }) => updateExpense(context.userId, id, input));

export const deleteExpenseAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(recordId)
  .handler(({ context, data }) => deleteExpense(context.userId, data));
