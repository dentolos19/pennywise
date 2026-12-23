import { Box, Button, InputAdornment, Paper, TextField, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { type ReactNode, useState } from "react";

import Form from "#/components/ui/form";
import { ButtonLink } from "#/components/ui/links";
import type { Expense } from "#/lib/expenses";
import { type ExpenseInput, expenseInput } from "#/lib/schemas";

export default function ExpenseForm(props: {
  title: string;
  submitLabel: string;
  expense?: Expense;
  onSubmit: (expense: ExpenseInput) => Promise<void>;
  children?: ReactNode;
}) {
  const { expense } = props;
  const [date] = useState(() => dayjs(expense?.date));
  const [dateError, setDateError] = useState<string>();

  const handleSubmit = async (data: FormData) => {
    const input = expenseInput.safeParse({
      name: data.get("name"),
      description: data.get("description"),
      date: data.get("date"),
      cost: Number.parseFloat(String(data.get("cost") ?? "")),
      quantity: Number.parseInt(String(data.get("quantity") ?? "")),
    });
    // The browser checks every other field before submitting.
    setDateError(input.success ? undefined : "Enter a valid date.");
    if (input.success) await props.onSubmit(input.data);
  };

  return (
    <Box className={"grid h-full place-items-center p-4"}>
      <Paper className={"w-full max-w-96 p-8"} variant={"outlined"}>
        <Form className={"flex flex-col gap-4"} onSubmit={handleSubmit}>
          {(pending) => (
            <>
              <Typography className={"text-center text-2xl font-bold"} component={"h1"}>
                {props.title}
              </Typography>
              <Box className={"flex flex-col gap-4"}>
                <TextField
                  name={"name"}
                  label={"Name"}
                  defaultValue={expense?.name}
                  slotProps={{ htmlInput: { maxLength: 200, pattern: ".*\\S.*", title: "Enter a name." } }}
                  required
                />
                <TextField
                  name={"description"}
                  label={"Description"}
                  defaultValue={expense?.description}
                  slotProps={{ htmlInput: { maxLength: 2000 } }}
                  multiline
                />
                <DatePicker
                  name={"date"}
                  label={"Date"}
                  defaultValue={date}
                  slotProps={{ textField: { error: !!dateError, helperText: dateError, required: true } }}
                />
                <TextField
                  type={"number"}
                  name={"cost"}
                  label={"Cost"}
                  defaultValue={expense?.cost ?? "0.00"}
                  slotProps={{
                    htmlInput: { min: 0, step: 0.01 },
                    input: { startAdornment: <InputAdornment position={"start"}>$</InputAdornment> },
                  }}
                  required
                />
                <TextField
                  type={"number"}
                  name={"quantity"}
                  label={"Quantity"}
                  defaultValue={expense?.quantity ?? 1}
                  slotProps={{ htmlInput: { min: 1 } }}
                  required
                />
              </Box>
              <Box className={"flex flex-col gap-2"}>
                <Button variant={"contained"} type={"submit"} loading={pending}>
                  {props.submitLabel}
                </Button>
                {props.children}
                <ButtonLink variant={"outlined"} color={"secondary"} to={"/tracker"}>
                  Cancel
                </ButtonLink>
              </Box>
            </>
          )}
        </Form>
      </Paper>
    </Box>
  );
}
