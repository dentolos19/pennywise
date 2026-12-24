import { type Category, categoryOf } from "#/lib/categories";

type Amount = { cost: number; quantity: number };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US");

/** Adds amounts as whole cents, since fractions of a dollar do not add up exactly. */
const toCents = ({ cost, quantity }: Amount) => Math.round(cost * quantity * 100);

export function formatMoney(amount: number) {
  return currency.format(amount);
}

export function formatPoints(points: number) {
  return `${whole.format(points)} ${points === 1 ? "point" : "points"}`;
}

/** Reads a typed amount such as `4.50`, `4,50`, `$4.50`, or `1,234.50`. Returns `NaN` for anything else. */
export function parseMoney(text: string) {
  const value = text.trim().replace(/^\$\s*/, "");
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(value)) return Number(value.replaceAll(",", ""));
  return /^(\d+([.,]\d{0,2})?|[.,]\d{1,2})$/.test(value) ? Number(value.replace(",", ".")) : Number.NaN;
}

export function totalOf(expenses: Amount[]) {
  return expenses.reduce((total, expense) => total + toCents(expense), 0) / 100;
}

/** What can be spent on each remaining day without passing the budget, rounded down to a cent. */
export function dailyAllowance(left: number, days: number) {
  return Math.floor(Math.round(left * 100) / days) / 100;
}

/** The spending in each category, largest first. */
export function totalsByCategory(expenses: (Amount & { tags: string[] })[]) {
  const totals = new Map<Category, (Amount & { tags: string[] })[]>();
  for (const expense of expenses) {
    const category = categoryOf(expense);
    totals.set(category, [...(totals.get(category) ?? []), expense]);
  }
  return [...totals]
    .map(([category, items]) => ({ category, total: totalOf(items) }))
    .sort((first, second) => second.total - first.total);
}
