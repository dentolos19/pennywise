"use server";

import { requireUserId } from "#/lib/auth";
import { createExpense, deleteExpense, getExpense, getExpenses, updateExpense } from "#/lib/expenses";
import { type ExpenseInput, expenseInput, recordId } from "#/lib/schemas";

const message = "You must be logged in to manage expenses.";

export async function getExpensesAction() {
  return getExpenses(await requireUserId(message));
}

export async function getExpenseAction(expenseId: string) {
  return getExpense(await requireUserId(message), recordId.parse(expenseId));
}

export async function createExpenseAction(data: ExpenseInput) {
  return createExpense(await requireUserId(message), expenseInput.parse(data));
}

export async function updateExpenseAction(expenseId: string, data: ExpenseInput) {
  return updateExpense(await requireUserId(message), recordId.parse(expenseId), expenseInput.parse(data));
}

export async function deleteExpenseAction(expenseId: string) {
  await deleteExpense(await requireUserId(message), recordId.parse(expenseId));
}
