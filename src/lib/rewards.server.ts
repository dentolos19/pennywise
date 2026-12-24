import { and, eq, gte, max, notExists, sql } from "drizzle-orm";

import lessons from "#/lib/data/lessons.json";
import items from "#/lib/data/shop.json";
import { getDatabase } from "#/lib/database";
import { award, user } from "#/lib/database/schema";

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

/** The current date in Singapore, where a new day makes every lesson's points available again. */
export function awardDate(time = Date.now()) {
  return new Date(time + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Awards a lesson's points for a fully correct answer set, once a day. Returns the points this attempt earned, which is
 * zero when the user already earned them today. D1 applies the batch atomically, so repeated requests award once.
 */
export async function completeLesson(userId: string, id: string, answers: number[], awardedOn = awardDate()) {
  const points = lessonReward(id, answers);
  const database = getDatabase();
  const awarded = database
    .select({ userId: award.userId })
    .from(award)
    .where(and(eq(award.userId, userId), eq(award.lessonId, id), eq(award.awardedOn, awardedOn)));
  const [updated] = await database.batch([
    database
      .update(user)
      .set({ points: sql`${user.points} + ${points}` })
      .where(and(eq(user.id, userId), notExists(awarded)))
      .returning({ points: user.points }),
    database.insert(award).values({ userId, lessonId: id, awardedOn, points }).onConflictDoNothing(),
  ]);
  return { earned: updated.length ? points : 0 };
}

/** The lessons a user has passed, and whether each one's points are already earned today. */
export async function getPassedLessons(userId: string, today = awardDate()) {
  const rows = await getDatabase()
    .select({ id: award.lessonId, awardedOn: max(award.awardedOn) })
    .from(award)
    .where(eq(award.userId, userId))
    .groupBy(award.lessonId);
  return rows.map((row) => ({ id: row.id, earnedToday: row.awardedOn === today }));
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
