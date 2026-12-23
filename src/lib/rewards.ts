import { and, eq, gte, sql } from "drizzle-orm";

import lessons from "#/data/lessons.json";
import items from "#/data/shop.json";
import { getDatabase } from "#/lib/database";
import { user } from "#/lib/database/schema";

export function lessonReward(id: unknown, answers: unknown) {
  const lesson = lessons.find((item) => item.id === id);
  if (
    !lesson ||
    !Array.isArray(answers) ||
    answers.length !== lesson.questions.length ||
    !lesson.questions.every((question, index) => answers[index] === question.answerIndex)
  ) {
    throw new Error("Invalid lesson answers.");
  }
  return lesson.points;
}

export function itemCost(name: unknown) {
  const item = items.find((entry) => entry.name === name);
  if (!item) throw new Error("Item not found.");
  return item.points;
}

/** Awards a lesson's points for a fully correct answer set and returns the new balance. */
export async function completeLesson(userId: string, id: string, answers: number[]) {
  const reward = lessonReward(id, answers);
  const [updated] = await getDatabase()
    .update(user)
    .set({ points: sql`${user.points} + ${reward}` })
    .where(eq(user.id, userId))
    .returning({ points: user.points });
  if (!updated) throw new Error("User not found.");
  return updated.points;
}

/** Deducts an item's cost and returns the new balance. The check and the deduction are one statement. */
export async function redeemItem(userId: string, name: string) {
  const cost = itemCost(name);
  const [updated] = await getDatabase()
    .update(user)
    .set({ points: sql`${user.points} - ${cost}` })
    .where(and(eq(user.id, userId), gte(user.points, cost)))
    .returning({ points: user.points });
  if (!updated) throw new Error("Insufficient points.");
  return updated.points;
}
