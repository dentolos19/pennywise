import { Button, Skeleton, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import dayjs from "dayjs";
import { z } from "zod";

import { useAuth } from "#/components/contexts/auth-context";
import Empty from "#/components/ui/empty";
import { Page, PageHeader } from "#/components/ui/page";
import MessageView from "#/components/views/message-view";
import { getExpensesAction } from "#/lib/functions/expenses";
import { useLoad } from "#/lib/use-load";
import { pageHead } from "#/lib/utils";

import ExpenseList from "./-components/expense-list";
import Summary from "./-components/summary";

export const Route = createFileRoute("/(platform)/tracker/")({
  validateSearch: z.object({ show: z.enum(["all"]).optional().catch(undefined) }),
  head: pageHead("Budgeting"),
  component: TrackerPage,
});

function TrackerPage() {
  const auth = useAuth();
  const navigate = Route.useNavigate();
  const all = Route.useSearch().show === "all";
  const { data: expenses, failed, loading, retry } = useLoad(getExpensesAction);

  if (failed)
    return (
      <MessageView title={"Unable to Load Expenses"} message={"Check your connection and try again."} onRetry={retry} />
    );
  if (!auth.user) return null;

  const thisMonth = expenses?.filter((expense) => dayjs(expense.date).isSame(dayjs(), "month"));
  const shown = all ? expenses : thisMonth;

  const handleShow = () => {
    void navigate({ replace: true, resetScroll: false, search: { show: all ? undefined : "all" } });
  };

  return (
    <Page busy={loading} className={"max-md:pb-24"}>
      <PageHeader title={"Budgeting"} action={{ label: "Add Expense", to: "/tracker/new" }} />
      <div className={"grid grid-cols-1 items-start gap-x-8 gap-y-8 lg:grid-cols-[22rem_minmax(0,1fr)]"}>
        <Summary budget={auth.user.monthlyBudget ?? 0} expenses={thisMonth} />
        <section>
          <div className={"mb-4 flex min-h-11 items-center justify-between gap-4"}>
            <Typography className={"text-xl font-bold"} component={"h2"}>
              {all ? "All Expenses" : dayjs().format("MMMM YYYY")}
            </Typography>
            {expenses && thisMonth && expenses.length > thisMonth.length && (
              <Button onClick={handleShow}>{all ? "Show This Month" : "Show All Expenses"}</Button>
            )}
          </div>
          {shown && shown.length > 0 && <ExpenseList expenses={shown} groupBy={all ? "month" : "day"} />}
          {shown?.length === 0 && (
            <Empty
              title={expenses?.length ? "Nothing Spent This Month" : "No Expenses Yet"}
              message={"Add one when you spend something. It only takes an amount and a category."}
            />
          )}
          {loading && (
            <div className={"flex flex-col gap-3"} aria-hidden>
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className={"rounded-2xl"} variant={"rectangular"} height={66} />
              ))}
            </div>
          )}
        </section>
      </div>
    </Page>
  );
}
