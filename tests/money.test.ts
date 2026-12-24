import { expect, test } from "bun:test";

import { categoryOf } from "#/lib/categories";
import { dailyAllowance, formatMoney, formatPoints, parseMoney, totalOf, totalsByCategory } from "#/lib/money";

test("typed amounts allow a currency sign, a decimal comma, and thousands separators", () => {
  for (const [text, amount] of [
    ["4.50", 4.5],
    [" 4,50 ", 4.5],
    ["$4.5", 4.5],
    [".5", 0.5],
    ["12.", 12],
    ["5,000", 5000],
    ["1,234.50", 1234.5],
  ] as const) {
    expect(parseMoney(text)).toBe(amount);
  }
  for (const text of ["", " ", "-4", "4.505", "1e3", "four", "1.2.3", "."]) expect(parseMoney(text)).toBeNaN();
});

test("totals multiply by the quantity and add up to the cent", () => {
  expect(totalOf([])).toBe(0);
  expect(
    totalOf([
      { cost: 0.1, quantity: 3 },
      { cost: 0.2, quantity: 1 },
    ]),
  ).toBe(0.5);
});

test("spending is grouped by category, largest first", () => {
  const item = (cost: number, ...tags: string[]) => ({ cost, quantity: 1, tags });
  expect(
    totalsByCategory([item(3, "Food"), item(5, "lunch", "Food"), item(20, "Bills"), item(1), item(2, "old")]),
  ).toEqual([
    { category: "Bills", total: 20 },
    { category: "Food", total: 8 },
    { category: "Other", total: 3 },
  ]);
  expect(categoryOf({ tags: [] })).toBe("Other");
});

test("money and points are easy to read", () => {
  expect(formatMoney(1234.5)).toBe("$1,234.50");
  expect(formatPoints(4500)).toBe("4,500 points");
  expect(formatPoints(1)).toBe("1 point");
});

test("the daily allowance never adds up to more than what is left", () => {
  expect(dailyAllowance(128.8, 8)).toBe(16.1);
  expect(dailyAllowance(10, 3)).toBe(3.33);
  expect(dailyAllowance(0.29, 1)).toBe(0.29);
  expect(dailyAllowance(0.05, 8)).toBe(0);
});
