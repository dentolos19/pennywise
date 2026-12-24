import { and, desc, eq } from "drizzle-orm";

import { getDatabase } from "#/lib/database";
import { expense } from "#/lib/database/schema";
import type { ExpenseInput } from "#/lib/schemas";

export type Expense = typeof expense.$inferSelect;

const owned = (userId: string, expenseId: string) => and(eq(expense.id, expenseId), eq(expense.userId, userId));

export async function createExpense(userId: string, data: ExpenseInput) {
  const [created] = await getDatabase()
    .insert(expense)
    .values({ ...data, userId })
    .returning();
  return created;
}

export async function getExpense(userId: string, expenseId: string): Promise<Expense | undefined> {
  const [result] = await getDatabase().select().from(expense).where(owned(userId, expenseId));
  return result;
}

export async function getExpenses(userId: string) {
  return getDatabase()
    .select()
    .from(expense)
    .where(eq(expense.userId, userId))
    .orderBy(desc(expense.date), desc(expense.createdAt));
}

export async function updateExpense(userId: string, expenseId: string, data: ExpenseInput) {
  const [updated] = await getDatabase().update(expense).set(data).where(owned(userId, expenseId)).returning();
  if (!updated) throw new Error("Expense not found.");
  return updated;
}

export async function deleteExpense(userId: string, expenseId: string) {
  const [deleted] = await getDatabase().delete(expense).where(owned(userId, expenseId)).returning({ id: expense.id });
  if (!deleted) throw new Error("Expense not found.");
}
