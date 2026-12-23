import { Typography } from "@mui/material";
import dayjs from "dayjs";

import CategoryIcon from "#/components/ui/category-icon";
import { CardActionAreaLink } from "#/components/ui/links";
import { categoryOf } from "#/lib/categories";
import type { Expense } from "#/lib/expenses";
import { formatMoney, totalOf } from "#/lib/money";

function dayLabel(date: Date) {
  const day = dayjs(date);
  if (day.isSame(dayjs(), "day")) return "Today";
  if (day.isSame(dayjs().subtract(1, "day"), "day")) return "Yesterday";
  return day.format("dddd, MMMM D");
}

/** Expenses under the day or the month they were made, each with its total. */
export default function ExpenseList(props: { expenses: Expense[]; groupBy: "day" | "month" }) {
  const label = (expense: Expense) =>
    props.groupBy === "day" ? dayLabel(expense.date) : dayjs(expense.date).format("MMMM YYYY");
  const groups = new Map<string, Expense[]>();
  for (const expense of props.expenses) groups.set(label(expense), [...(groups.get(label(expense)) ?? []), expense]);

  return (
    <div className={"flex flex-col gap-6"}>
      {[...groups].map(([name, expenses]) => (
        <section key={name}>
          <div className={"mb-2 flex items-baseline justify-between gap-4 px-1 text-muted"}>
            <Typography className={"font-semibold"} component={"h3"}>
              {name}
            </Typography>
            <span className={"text-sm tabular-nums"}>{formatMoney(totalOf(expenses))}</span>
          </div>
          <ul className={"divide-y divide-divider overflow-hidden rounded-2xl border border-divider bg-surface"}>
            {expenses.map((expense) => (
              <li key={expense.id}>
                <ExpenseItem expense={expense} dated={props.groupBy === "month"} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ExpenseItem({ dated, expense }: { dated: boolean; expense: Expense }) {
  const category = categoryOf(expense);
  const details = [dated && dayjs(expense.date).format("MMM D"), expense.description || (!dated && category)];

  return (
    <CardActionAreaLink
      className={"flex min-h-16 items-center gap-4 px-4 py-3"}
      to={"/tracker/$id"}
      params={{ id: expense.id }}
    >
      <span className={"grid size-10 shrink-0 place-items-center rounded-full bg-track text-primary"}>
        <CategoryIcon category={category} />
      </span>
      <span className={"min-w-0 flex-1"}>
        <span className={"line-clamp-2 font-semibold wrap-anywhere"}>{expense.name}</span>
        <span className={"block truncate text-sm text-muted"}>{details.filter(Boolean).join(", ")}</span>
      </span>
      <span className={"shrink-0 text-right tabular-nums"}>
        <span className={"block text-lg font-bold"}>{formatMoney(totalOf([expense]))}</span>
        {expense.quantity !== 1 && (
          <span className={"block text-sm text-muted"}>
            {expense.quantity} × {formatMoney(expense.cost)}
          </span>
        )}
      </span>
    </CardActionAreaLink>
  );
}
