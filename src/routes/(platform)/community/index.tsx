import { Skeleton } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

import Empty from "#/components/ui/empty";
import { Page, PageHeader } from "#/components/ui/page";
import MessageView from "#/components/views/message-view";
import { getPostsWithUsersAction } from "#/lib/functions/posts";
import { useLoad } from "#/lib/use-load";
import { pageHead } from "#/lib/utils";

import PostItem from "./-components/post-item";

export const Route = createFileRoute("/(platform)/community/")({
  head: pageHead("Community"),
  component: CommunityPage,
});

function CommunityPage() {
  const { data: posts, failed, loading, retry, setData } = useLoad(getPostsWithUsersAction);

  if (failed)
    return (
      <MessageView title={"Unable to Load Posts"} message={"Check your connection and try again."} onRetry={retry} />
    );

  return (
    <Page busy={loading} className={"max-w-2xl max-md:pb-24"}>
      <PageHeader
        title={"Community"}
        description={"Everyone who is signed in can read these posts."}
        action={{ label: "Create Post", to: "/community/post" }}
      />
      {posts?.length === 0 && (
        <Empty title={"No Posts Yet"} message={"Share a money habit, a question, or something you learned."} />
      )}
      <ul className={"flex flex-col gap-3"}>
        {posts?.map((post) => (
          <PostItem
            key={post.id}
            data={post}
            onDeleted={() => setData((current) => current.filter((item) => item.id !== post.id))}
          />
        ))}
        {loading &&
          [0, 1, 2].map((index) => (
            <li key={index} className={"rounded-2xl border border-divider bg-surface p-5"} aria-hidden>
              <div className={"mb-4 flex items-center gap-3"}>
                <Skeleton variant={"circular"} width={40} height={40} />
                <Skeleton width={120} />
              </div>
              <Skeleton />
              <Skeleton width={"60%"} />
            </li>
          ))}
      </ul>
    </Page>
  );
}
