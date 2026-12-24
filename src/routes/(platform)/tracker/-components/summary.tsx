import { Button, LinearProgress, Skeleton, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useState } from "react";

import CategoryIcon from "#/components/ui/category-icon";
import type { Expense } from "#/lib/expenses";
import { dailyAllowance, formatMoney, totalOf, totalsByCategory } from "#/lib/money";
import { cn } from "#/lib/utils";

import BudgetDialog from "./budget-dialog";

/** How many categories phones show at first, so the expenses are not far below. */
const PREVIEW = 3;

/** This month's spending against the budget, and where it went. */
export default function Summary(props: { budget: number; expenses?: Expense[] }) {
  const { budget, expenses } = props;
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const spent = totalOf(expenses ?? []);
  const left = Math.round((budget - spent) * 100) / 100;
  const over = budget > 0 && left < 0;
  const daysLeft = dayjs().daysInMonth() - dayjs().date() + 1;
  const daily = dailyAllowance(left, daysLeft);
  const categories = totalsByCategory(expenses ?? []);
  const amount = budget > 0 ? Math.abs(left) : spent;

  return (
    <div className={"flex flex-col gap-4 lg:sticky lg:top-10"}>
      <section className={"rounded-2xl border border-divider bg-surface p-5"} aria-label={"This month"}>
        <div className={"-mt-2 -mr-2 flex min-h-11 items-center justify-between gap-2"}>
          <Typography className={"font-medium"} color={"textSecondary"}>
            {over ? "Over budget" : budget > 0 ? "Left this month" : "Spent this month"}
          </Typography>
          {budget > 0 && (
            <Button className={"px-2"} onClick={() => setEditing(true)}>
              Edit Budget
            </Button>
          )}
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
            {expenses && daily > 0 && (
              <Typography className={"mt-4 border-t border-divider pt-4"}>
                {daysLeft === 1 ? (
                  "Today is the last day of this budget."
                ) : (
                  <>
                    That leaves <strong className={"tabular-nums"}>{formatMoney(daily)}</strong> a day.
                  </>
                )}
              </Typography>
            )}
          </>
        )}
        {budget <= 0 && (
          <>
            <Typography className={"mt-3"} color={"textSecondary"}>
              Set a budget to see how much you have left each day.
            </Typography>
            <Button className={"mt-4"} variant={"outlined"} onClick={() => setEditing(true)} fullWidth>
              Set a Budget
            </Button>
          </>
        )}
        <BudgetDialog budget={budget} open={editing} onClose={() => setEditing(false)} />
      </section>
      {categories.length > 0 && (
        <section className={"rounded-2xl border border-divider bg-surface p-5"}>
          <Typography className={"mb-4 text-lg font-bold"} component={"h2"}>
            By Category
          </Typography>
          <ul className={"flex flex-col gap-3"}>
            {categories.map(({ category, total }, index) => {
              const share = spent > 0 ? Math.round((total / spent) * 100) : 0;
              return (
                <li
                  key={category}
                  className={cn("flex items-center gap-3", !expanded && index >= PREVIEW && "max-lg:hidden")}
                >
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
          {categories.length > PREVIEW && (
            <Button
              aria-expanded={expanded}
              className={"mt-3 -mb-2 -ml-2 px-2 lg:hidden"}
              onClick={() => setExpanded((current) => !current)}
            >
              {expanded ? "Show Fewer" : `Show All ${categories.length} Categories`}
            </Button>
          )}
        </section>
      )}
    </div>
  );
}
