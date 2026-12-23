import { z } from "zod";

// The fields a user may write. Parsing drops every other key, so a request cannot set an owner or an ID.

export const recordId = z.string().max(64);

export const postInput = z.object({
  content: z.string().trim().min(1).max(5000),
  mediaUrl: z
    .url({ protocol: /^https?$/ })
    .max(2048)
    .optional(),
});

export type PostInput = z.infer<typeof postInput>;

const MAX_AMOUNT = 1_000_000;

export const expenseInput = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  // Coercion alone would read a missing date as 1970, and years past 9999 would not sort as text.
  date: z
    .union([z.string().min(1), z.date()])
    .transform((value) => new Date(value))
    .pipe(z.date().min(new Date("1970-01-02")).max(new Date("2200-01-01"))),
  cost: z.number().min(0.01).max(MAX_AMOUNT),
  quantity: z.int().min(1).max(10_000),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export type ExpenseInput = z.infer<typeof expenseInput>;

export const budgetInput = z.number().min(0).max(MAX_AMOUNT);

export const descriptionInput = z.string().max(1000);

export const profileInput = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  image: z
    .url({ protocol: /^https$/ })
    .max(2048)
    .nullish(),
});
