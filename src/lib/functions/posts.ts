import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

import { requireUser } from "#/lib/functions/middleware";
import { createPost, deletePost, getPost, getPostsWithUsers, updatePost } from "#/lib/posts.server";
import { limitUserAction } from "#/lib/rate-limit.server";
import { postInput, recordId } from "#/lib/schemas";

const POST_LIMIT_MESSAGE = "Too many posts. Wait a minute and try again.";

export const getPostsWithUsersAction = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(() => getPostsWithUsers());

export const getPostAction = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(recordId)
  .handler(({ context, data }) => getPost(context.userId, data));

export const createPostAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(postInput)
  .handler(async ({ context, data }) => {
    await limitUserAction(env.POST_LIMIT, context.userId, POST_LIMIT_MESSAGE);
    return createPost(context.userId, data);
  });

export const updatePostAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(postInput.extend({ id: recordId }))
  .handler(async ({ context, data: { id, ...input } }) => {
    await limitUserAction(env.POST_LIMIT, context.userId, POST_LIMIT_MESSAGE);
    return updatePost(context.userId, id, input);
  });

export const deletePostAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(recordId)
  .handler(async ({ context, data }) => {
    await limitUserAction(env.POST_LIMIT, context.userId, POST_LIMIT_MESSAGE);
    return deletePost(context.userId, data);
  });
