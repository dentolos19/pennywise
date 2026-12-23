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

export const expenseInput = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().max(2000).optional(),
  date: z.coerce.date(),
  cost: z.number(),
  quantity: z.number(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export type ExpenseInput = z.infer<typeof expenseInput>;
