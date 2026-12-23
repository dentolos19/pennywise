/** The categories an expense can have. An expense stores its category as a tag. */
export const categories = ["Food", "Transport", "Shopping", "Fun", "School", "Bills", "Gifts", "Other"] as const;

export type Category = (typeof categories)[number];

export function isCategory(value: string): value is Category {
  return (categories as readonly string[]).includes(value);
}

/** The first tag that is a category. An expense without one counts as `Other`. */
export function categoryOf(expense: { tags: string[] }): Category {
  return expense.tags.find(isCategory) ?? "Other";
}
