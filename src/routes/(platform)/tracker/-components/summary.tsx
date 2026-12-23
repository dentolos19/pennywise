import { Button, LinearProgress, Skeleton, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useState } from "react";

import CategoryIcon from "#/components/ui/category-icon";
import type { Expense } from "#/lib/expenses";
import { formatMoney, totalOf, totalsByCategory } from "#/lib/money";
import { cn } from "#/lib/utils";

import BudgetDialog from "./budget-dialog";

/** This month's spending against the budget, and where it went. */
export default function Summary(props: { budget: number; expenses?: Expense[] }) {
  const { budget, expenses } = props;
  const [editing, setEditing] = useState(false);

  const spent = totalOf(expenses ?? []);
  const left = Math.round((budget - spent) * 100) / 100;
  const over = budget > 0 && left < 0;
  const daysLeft = dayjs().daysInMonth() - dayjs().date() + 1;
  const amount = budget > 0 ? Math.abs(left) : spent;

  return (
    <div className={"flex flex-col gap-4 lg:sticky lg:top-10"}>
      <section className={"rounded-2xl border border-divider bg-surface p-5"} aria-label={"This month"}>
        <div className={"-mt-2 -mr-2 flex items-center justify-between gap-2"}>
          <Typography className={"font-medium"} color={"textSecondary"}>
            {over ? "Over budget" : budget > 0 ? "Left this month" : "Spent this month"}
          </Typography>
          <Button className={"px-2"} onClick={() => setEditing(true)}>
            {budget > 0 ? "Edit Budget" : "Set a Budget"}
          </Button>
        </div>
        <Typography
          className={cn("text-5xl font-extrabold tracking-tight wrap-anywhere tabular-nums", over && "text-error")}
        >
          {expenses ? formatMoney(amount) : <Skeleton width={180} />}
        </Typography>
        {budget > 0 && (
          <>
            <LinearProgress
              aria-label={"Budget spent"}
              className={cn(
                "mt-4 h-2.5 rounded-full bg-track",
                over ? "[&>.MuiLinearProgress-bar]:bg-error" : "[&>.MuiLinearProgress-bar]:bg-primary",
                "[&>.MuiLinearProgress-bar]:rounded-full",
              )}
              variant={"determinate"}
              value={Math.min((spent / budget) * 100, 100)}
            />
            <div className={"mt-2.5 flex flex-wrap justify-between gap-x-4 text-sm text-muted tabular-nums"}>
              <span>
                {expenses ? formatMoney(spent) : "..."} of {formatMoney(budget)} spent
              </span>
              <span>
                {daysLeft} {daysLeft === 1 ? "day" : "days"} left
              </span>
            </div>
          </>
        )}
        <BudgetDialog budget={budget} open={editing} onClose={() => setEditing(false)} />
      </section>
      {expenses && expenses.length > 0 && (
        <section className={"rounded-2xl border border-divider bg-surface p-5"}>
          <Typography className={"mb-4 text-lg font-bold"} component={"h2"}>
            By Category
          </Typography>
          <ul className={"flex flex-col gap-3"}>
            {totalsByCategory(expenses).map(({ category, total }) => {
              const share = spent > 0 ? Math.round((total / spent) * 100) : 0;
              return (
                <li key={category} className={"flex items-center gap-3"}>
                  <CategoryIcon className={"text-muted"} category={category} />
                  <div className={"min-w-0 flex-1"}>
                    <div className={"flex items-baseline justify-between gap-3"}>
                      <span>
                        {category} <span className={"text-sm text-muted tabular-nums"}>{share}%</span>
                      </span>
                      <span className={"font-semibold tabular-nums"}>{formatMoney(total)}</span>
                    </div>
                    <div className={"mt-1.5 h-1.5 rounded-full bg-track"} aria-hidden>
                      <div
                        className={"h-full min-w-1.5 rounded-full bg-primary"}
                        style={{ width: `${(total / spent) * 100}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
