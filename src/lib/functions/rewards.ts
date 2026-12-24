import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireUser } from "#/lib/functions/middleware";
import { completeLesson, getPassedLessons, redeemItem } from "#/lib/rewards.server";

export const completeLessonAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64), answers: z.array(z.number()).max(100) }))
  .handler(({ context, data }) => completeLesson(context.userId, data.id, data.answers));

export const getPassedLessonsAction = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(({ context }) => getPassedLessons(context.userId));

export const redeemItemAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.string().max(200))
  .handler(({ context, data }) => redeemItem(context.userId, data));
