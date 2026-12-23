import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Button, ButtonBase, Collapse, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { type ReactNode, useId, useState } from "react";

import CategoryIcon from "#/components/ui/category-icon";
import Form from "#/components/ui/form";
import { ButtonLink } from "#/components/ui/links";
import MoneyField from "#/components/ui/money-field";
import { Page, PageHeader } from "#/components/ui/page";
import { categories, type Category, isCategory } from "#/lib/categories";
import type { Expense } from "#/lib/expenses";
import { formatMoney, parseMoney, totalOf } from "#/lib/money";
import { type ExpenseInput, expenseInput } from "#/lib/schemas";
import { cn } from "#/lib/utils";

const messages: Record<string, string> = {
  cost: "Enter an amount from $0.01 to $1,000,000.",
  date: "Enter a valid date.",
  quantity: "Enter a whole number from 1 to 10,000.",
};

/** Takes an amount and a tap on a category. Everything else has a default or is optional. */
export default function ExpenseForm(props: {
  title: string;
  submitLabel: string;
  expense?: Expense;
  onSubmit: (expense: ExpenseInput) => Promise<void>;
  children?: ReactNode;
}) {
  const { expense } = props;
  const detailsId = useId();
  const [date] = useState(() => dayjs(expense?.date));
  const [category, setCategory] = useState<Category | undefined>(expense?.tags.find(isCategory));
  const [cost, setCost] = useState(expense ? expense.cost.toFixed(2) : "");
  const [quantity, setQuantity] = useState(String(expense?.quantity ?? 1));
  const [detailed, setDetailed] = useState(!!expense?.description || (expense?.quantity ?? 1) !== 1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const total = totalOf([{ cost: parseMoney(cost), quantity: Number(quantity) }]);

  const handleSubmit = async (data: FormData) => {
    const others = expense?.tags.filter((tag) => !isCategory(tag)) ?? [];
    const input = expenseInput.safeParse({
      name: String(data.get("name") ?? "").trim() || category || "Expense",
      description: data.get("description"),
      date: data.get("date"),
      cost: parseMoney(cost),
      quantity: quantity.trim() ? Number(quantity) : Number.NaN,
      tags: category ? [category, ...others] : others,
    });
    if (input.success) {
      setErrors({});
      await props.onSubmit(input.data);
      return;
    }
    const fields = new Set(input.error.issues.map((issue) => String(issue.path[0])));
    setErrors(Object.fromEntries([...fields].map((field) => [field, messages[field] ?? "Check this field."])));
    if (fields.has("quantity")) setDetailed(true);
    if (fields.has("cost")) document.querySelector<HTMLInputElement>("input[name=cost]")?.focus();
  };

  return (
    <Page className={"max-w-xl"}>
      <PageHeader title={props.title} />
      <Form className={"flex flex-col gap-6"} onSubmit={handleSubmit} noValidate>
        {(pending) => (
          <>
            <MoneyField
              className={
                "[&_.MuiInputAdornment-root_p]:text-3xl [&_input]:h-12 [&_input]:text-4xl [&_input]:font-bold [&_input]:tabular-nums"
              }
              name={"cost"}
              label={"Amount"}
              value={cost}
              error={!!errors.cost}
              helperText={errors.cost}
              onChange={(event) => setCost(event.target.value)}
              autoFocus={!expense}
              required
            />
            <fieldset>
              <legend className={"mb-2 text-sm text-muted"}>Category</legend>
              <div className={"grid grid-cols-4 gap-2"}>
                {categories.map((item) => {
                  const selected = item === category;
                  return (
                    <ButtonBase
                      key={item}
                      aria-pressed={selected}
                      className={cn(
                        "flex min-h-16 min-w-0 flex-col gap-1 rounded-xl border border-divider bg-surface px-1 text-sm font-medium transition-colors",
                        selected ? "border-primary bg-primary text-ground" : "hover:border-primary",
                      )}
                      onClick={() => setCategory(selected ? undefined : item)}
                    >
                      <CategoryIcon category={item} />
                      {item}
                    </ButtonBase>
                  );
                })}
              </div>
            </fieldset>
            <TextField
              name={"name"}
              label={"Name (Optional)"}
              helperText={category ? `Leave blank to call it "${category}".` : "What you spent it on."}
              autoComplete={"off"}
              defaultValue={expense?.name}
              slotProps={{ htmlInput: { maxLength: 200 } }}
            />
            <DatePicker
              name={"date"}
              label={"Date"}
              defaultValue={date}
              slotProps={{ textField: { error: !!errors.date, helperText: errors.date, required: true } }}
            />
            <div>
              <Button
                aria-controls={detailsId}
                aria-expanded={detailed}
                className={"-ml-2 px-2"}
                color={"inherit"}
                endIcon={<ExpandMoreIcon className={cn("transition-transform", detailed && "rotate-180")} />}
                onClick={() => setDetailed((current) => !current)}
              >
                Quantity and Description
              </Button>
              <Collapse id={detailsId} in={detailed}>
                <div className={"flex flex-col gap-5 pt-3"}>
                  <TextField
                    name={"quantity"}
                    label={"Quantity"}
                    value={quantity}
                    error={!!errors.quantity}
                    helperText={
                      errors.quantity ??
                      (Number(quantity) > 1 && !Number.isNaN(total) && `${formatMoney(total)} in total.`)
                    }
                    slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 5 } }}
                    onChange={(event) => setQuantity(event.target.value)}
                    required
                  />
                  <TextField
                    name={"description"}
                    label={"Description (Optional)"}
                    defaultValue={expense?.description}
                    slotProps={{ htmlInput: { maxLength: 2000 } }}
                    minRows={2}
                    multiline
                  />
                </div>
              </Collapse>
            </div>
            <div className={"flex flex-wrap gap-2"}>
              <Button
                className={"max-sm:w-full"}
                variant={"contained"}
                type={"submit"}
                size={"large"}
                loading={pending}
              >
                {props.submitLabel}
              </Button>
              <ButtonLink className={"max-sm:w-full"} color={"inherit"} size={"large"} to={"/tracker"}>
                Cancel
              </ButtonLink>
              {props.children}
            </div>
          </>
        )}
      </Form>
    </Page>
  );
}
