import AddIcon from "@mui/icons-material/Add";
import { Box, Stack, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import Loading from "#/components/loading";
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

  if (loading) return <Loading />;
  if (loadError)
    return (
      <MessageView title={"Unable to Load Posts"} message={"Check your connection and try again."} onRetry={load} />
    );

  return (
    <Box>
      <Stack className={"mx-auto w-[90%] py-4 md:w-[60%] lg:w-[40%]"} spacing={1}>
        {posts.length === 0 && (
          <Typography className={"mt-16 text-center"}>Get started by creating a new post!</Typography>
        )}
        {posts.map((post) => (
          <PostItem
            key={post.id}
            data={post}
            onDeleted={() => setPosts((current) => current.filter((item) => item.id !== post.id))}
          />
        ))}
      </Stack>
      <FabLink className={"fixed right-4 bottom-4 md:right-8 md:bottom-8"} to={"/community/post"}>
        <AddIcon />
      </FabLink>
    </Box>
  );
}
