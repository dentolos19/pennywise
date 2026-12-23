import { Box, Button, FormControl, InputAdornment, OutlinedInput, Paper, TextField, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import dayjs from "dayjs";
import { useEffect, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import NotFound from "#/components/not-found";
import Form from "#/components/ui/form";
import MessageView from "#/components/views/message-view";
import type { Expense } from "#/lib/expenses";
import { deleteExpenseAction, getExpenseAction, updateExpenseAction } from "#/lib/functions/expenses";
import { expenseInput } from "#/lib/schemas";

export const Route = createFileRoute("/(platform)/tracker/$id")({
  component: Page,
});

function Page() {
  const { id } = Route.useParams();

  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [expense, setExpense] = useState<Expense | undefined>();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    getExpenseAction({ data: id })
      .then((res) => {
        if (active) setExpense(res);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (loading) return <Loading />;
  if (loadError)
    return (
      <MessageView
        title={"Unable to Load Expense"}
        message={"Check your connection and try again."}
        onRetry={() => setAttempt((current) => current + 1)}
      />
    );
  if (!expense) return <NotFound />;

  const handleSave = async (data: FormData) => {
    if (!auth.user) return;

    try {
      const expense = expenseInput.parse({
        name: data.get("name"),
        description: data.get("description"),
        date: data.get("date"),
        cost: Number.parseFloat(String(data.get("cost") ?? "")),
        quantity: Number.parseInt(String(data.get("quantity") ?? "")),
      });
      await updateExpenseAction({ data: { id, ...expense } });
      toast.show({ message: "Your expense has been updated!", severity: "success" });
      void navigate({ to: "/tracker" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Unable to update your expense! Please try again later.", severity: "error" });
    }
  };

  const handleDelete = async () => {
    if (!auth.user) return;
    try {
      await deleteExpenseAction({ data: id });
      toast.show({ message: "Your expense has been deleted!", severity: "success" });
      void navigate({ to: "/tracker" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Unable to delete your expense! Please try again later.", severity: "error" });
    }
  };

  const handleCancel = () => {
    void navigate({ to: "/tracker" });
  };

  return (
    <Box className={"grid h-full place-items-center"}>
      <Paper className={"w-96 p-8"} variant={"outlined"}>
        <Form className={"flex flex-col gap-4"} onSubmit={handleSave}>
          {(pending) => (
            <>
              <Typography className={"text-center text-2xl font-bold"}>Edit Expense</Typography>
              <Box className={"flex flex-col gap-2"}>
                <TextField
                  type={"text"}
                  name={"name"}
                  placeholder={"Name"}
                  defaultValue={expense.name}
                  hiddenLabel
                  required
                />
                <TextField
                  type={"text"}
                  name={"description"}
                  placeholder={"Description"}
                  defaultValue={expense.description}
                  hiddenLabel
                  multiline
                />
                <DatePicker name={"date"} defaultValue={dayjs(expense.date)} />
                <FormControl variant={"outlined"}>
                  <OutlinedInput
                    type={"number"}
                    name={"cost"}
                    defaultValue={expense.cost}
                    required
                    startAdornment={<InputAdornment position={"start"}>$</InputAdornment>}
                    slotProps={{
                      input: {
                        step: 0.01,
                      },
                    }}
                  />
                </FormControl>
                <TextField
                  type={"number"}
                  name={"quantity"}
                  placeholder={"Quantity"}
                  defaultValue={expense.quantity}
                  hiddenLabel
                  required
                />
              </Box>
              <Box className={"flex flex-col gap-2"}>
                <Button variant={"contained"} color={"primary"} type={"submit"} loading={pending}>
                  Save
                </Button>
                <Button variant={"contained"} color={"error"} onClick={handleDelete}>
                  Delete
                </Button>
                <Button variant={"outlined"} color={"secondary"} onClick={handleCancel}>
                  Cancel
                </Button>
              </Box>
            </>
          )}
        </Form>
      </Paper>
    </Box>
  );
}
