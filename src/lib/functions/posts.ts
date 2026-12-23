import { createServerFn } from "@tanstack/react-start";

import { requireUser } from "#/lib/functions/middleware";
import { createPost, deletePost, getPost, getPostsWithUsers, updatePost } from "#/lib/posts";
import { postInput, recordId } from "#/lib/schemas";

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
  .handler(({ context, data }) => createPost(context.userId, data));

export const updatePostAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(postInput.extend({ id: recordId }))
  .handler(({ context, data: { id, ...input } }) => updatePost(context.userId, id, input));

export const deletePostAction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(recordId)
  .handler(({ context, data }) => deletePost(context.userId, data));
