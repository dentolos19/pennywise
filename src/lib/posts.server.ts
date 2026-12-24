import { and, eq } from "drizzle-orm";

import { getDatabase } from "#/lib/database";
import { post } from "#/lib/database/schema";
import type { PostInput } from "#/lib/schemas";

export type Post = typeof post.$inferSelect;
export type PostWithUser = Awaited<ReturnType<typeof getPostsWithUsers>>[number];

const owned = (userId: string, postId: string) => and(eq(post.id, postId), eq(post.userId, userId));

export async function createPost(userId: string, data: PostInput) {
  const [created] = await getDatabase()
    .insert(post)
    .values({ ...data, userId })
    .returning();
  return created;
}

export async function getPost(userId: string, postId: string): Promise<Post | undefined> {
  const [result] = await getDatabase().select().from(post).where(owned(userId, postId));
  return result;
}

/** The latest posts, since the feed shows them all on one page. */
export async function getPostsWithUsers() {
  return getDatabase().query.post.findMany({
    limit: 100,
    orderBy: { createdAt: "desc" },
    with: { user: { columns: { id: true, name: true } } },
  });
}

export async function updatePost(userId: string, postId: string, data: PostInput) {
  const [updated] = await getDatabase().update(post).set(data).where(owned(userId, postId)).returning();
  if (!updated) throw new Error("Post not found.");
  return updated;
}

export async function deletePost(userId: string, postId: string) {
  const [deleted] = await getDatabase().delete(post).where(owned(userId, postId)).returning({ id: post.id });
  if (!deleted) throw new Error("Post not found.");
}
