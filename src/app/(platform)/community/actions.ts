"use server";

import { requireUserId } from "#/lib/auth";
import { createPost, deletePost, getPost, getPostsWithUsers, updatePost } from "#/lib/posts";
import { type PostInput, postInput, recordId } from "#/lib/schemas";

const message = "You must be logged in to manage posts.";

export async function getPostsWithUsersAction() {
  await requireUserId(message);
  return getPostsWithUsers();
}

export async function getPostAction(postId: string) {
  return getPost(await requireUserId(message), recordId.parse(postId));
}

export async function createPostAction(data: PostInput) {
  return createPost(await requireUserId(message), postInput.parse(data));
}

export async function updatePostAction(postId: string, data: PostInput) {
  return updatePost(await requireUserId(message), recordId.parse(postId), postInput.parse(data));
}

export async function deletePostAction(postId: string) {
  await deletePost(await requireUserId(message), recordId.parse(postId));
}
