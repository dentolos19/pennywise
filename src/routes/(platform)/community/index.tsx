import AddIcon from "@mui/icons-material/Add";
import { Box, Card, CardContent, CardHeader, Skeleton, Stack, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import { FabLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";
import { getPostsWithUsersAction } from "#/lib/functions/posts";
import type { PostWithUser } from "#/lib/posts";

import PostItem from "./-components/post-item";

export const Route = createFileRoute("/(platform)/community/")({
  component: Page,
});

function Page() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [posts, setPosts] = useState<PostWithUser[]>([]);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    getPostsWithUsersAction()
      .then(setPosts)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loadError)
    return (
      <MessageView title={"Unable to Load Posts"} message={"Check your connection and try again."} onRetry={load} />
    );

  return (
    <Box>
      <Stack aria-busy={loading} className={"mx-auto w-[90%] pt-4 pb-24 md:w-[60%] lg:w-[40%]"} spacing={1}>
        <Typography className={"sr-only"} component={"h1"}>
          Community
        </Typography>
        {loading &&
          [0, 1, 2].map((index) => (
            <Card key={index} aria-hidden>
              <CardHeader
                avatar={<Skeleton variant={"circular"} width={40} height={40} />}
                title={<Skeleton width={"40%"} />}
                subheader={<Skeleton width={"30%"} />}
              />
              <CardContent>
                <Skeleton />
              </CardContent>
            </Card>
          ))}
        {!loading && posts.length === 0 && (
          <Typography className={"mt-16 text-center"}>
            No posts yet. Select the add button to share the first one.
          </Typography>
        )}
        {posts.map((post) => (
          <PostItem
            key={post.id}
            data={post}
            onDeleted={() => setPosts((current) => current.filter((item) => item.id !== post.id))}
          />
        ))}
      </Stack>
      <FabLink
        aria-label={"Create post"}
        className={
          "fixed right-4 bottom-[calc(1rem+var(--concept-notice-height))] md:right-8 md:bottom-[calc(2rem+var(--concept-notice-height))]"
        }
        to={"/community/post"}
      >
        <AddIcon />
      </FabLink>
    </Box>
  );
}
