import { Button, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import { ButtonLink } from "#/components/ui/links";
import { Page } from "#/components/ui/page";
import Points from "#/components/ui/points";
import UserAvatar from "#/components/ui/user-avatar";
import lessons from "#/data/lessons.json";
import { getPassedLessonsAction } from "#/lib/functions/rewards";
import { useLoad } from "#/lib/use-load";
import { pageHead } from "#/lib/utils";

export const Route = createFileRoute("/(platform)/profile/")({
  head: pageHead("Profile"),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();
  const passed = useLoad(getPassedLessonsAction);
  const [pending, setPending] = useState(false);

  if (!auth.user) return null;
  const { user } = auth;

  const handleSignOut = async () => {
    setPending(true);
    try {
      await auth.logout();
      void navigate({ to: "/" });
    } catch {
      setPending(false);
      toast.show({ message: "Unable to sign out. Please try again.", severity: "error" });
    }
  };

  return (
    <Page className={"max-w-2xl"}>
      <div className={"flex items-center gap-5"}>
        <UserAvatar className={"size-20 text-4xl"} name={user.name || user.email} />
        <div className={"min-w-0"}>
          <Typography className={"text-3xl font-bold tracking-tight wrap-anywhere"} component={"h1"}>
            {user.name}
          </Typography>
          <Typography className={"wrap-anywhere"} color={"textSecondary"}>
            {user.email}
          </Typography>
        </div>
      </div>
      {user.description && (
        <Typography className={"mt-5 wrap-anywhere whitespace-pre-line"}>{user.description}</Typography>
      )}
      <dl className={"mt-8 divide-y divide-divider rounded-2xl border border-divider bg-surface px-5"}>
        <div className={"flex min-h-14 items-center justify-between gap-4"}>
          <dt className={"text-muted"}>Balance</dt>
          <dd>
            <Points value={user.points} />
          </dd>
        </div>
        <div className={"flex min-h-14 items-center justify-between gap-4"}>
          <dt className={"text-muted"}>Lessons Passed</dt>
          <dd className={"font-semibold tabular-nums"}>
            {passed.data ? `${passed.data.length} of ${lessons.length}` : passed.failed ? "Unavailable" : "..."}
          </dd>
        </div>
      </dl>
      <div className={"mt-6 flex flex-wrap gap-2"}>
        <ButtonLink className={"max-sm:w-full"} variant={"contained"} to={"/profile/settings"}>
          Settings
        </ButtonLink>
        <Button className={"max-sm:w-full"} color={"inherit"} loading={pending} onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>
    </Page>
  );
}
