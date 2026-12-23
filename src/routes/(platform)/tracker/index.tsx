import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Form from "#/components/ui/form";
import { CardActionAreaLink, FabLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";
import { authClient } from "#/lib/auth-client";
import type { Expense } from "#/lib/expenses";
import { getExpensesAction } from "#/lib/functions/expenses";

export const Route = createFileRoute("/(platform)/tracker/")({
  component: Page,
});

function Page() {
  const auth = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [allExpenses, setAllExpenses] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    getExpensesAction()
      .then(setExpenses)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loadError)
    return (
      <MessageView title={"Unable to Load Expenses"} message={"Check your connection and try again."} onRetry={load} />
    );
  if (!auth.user) return null;

  const monthlyBudget = auth.user.monthlyBudget ?? 0;
  const thisMonth = expenses.filter((expense) => dayjs(expense.date).isSame(dayjs(), "month"));
  const monthlyExpenses = thisMonth.reduce((total, expense) => total + expense.cost * expense.quantity, 0);

  const handleModalSave = async (data: FormData) => {
    if (!auth.user) return;

    const budget = Number.parseFloat(data.get("budget") as string);

    try {
      const { error } = await authClient.updateUser({
        monthlyBudget: budget,
      });
      if (error) throw error;
      setModalOpen(false);
      await auth.refresh();
      toast.show({ message: "Your monthly budget has been saved.", severity: "success" });
    } catch {
      toast.show({ message: "Unable to save your monthly budget. Please try again.", severity: "error" });
    }
  };

  const handleModalOpen = () => {
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
  };

  return (
    <Box>
      <Stack aria-busy={loading} className={"mx-auto w-[90%] pt-4 pb-24 md:w-[70%] lg:w-[50%]"} spacing={1}>
        <Typography className={"sr-only"} component={"h1"}>
          Budgeting
        </Typography>
        <Box className={"flex gap-2"}>
          <Paper className={"flex-1 p-4"}>
            <Typography
              className={"text-2xl font-bold"}
              color={monthlyExpenses > monthlyBudget ? "error" : "textPrimary"}
            >
              {loading ? <Skeleton width={96} /> : `$${monthlyExpenses.toFixed(2)}`}
            </Typography>
            <Typography className={"text-sm"} color={"textSecondary"}>
              This Month's Expenses
            </Typography>
          </Paper>
          <Paper className={"flex flex-1 p-4"}>
            <Box className={"flex-1"}>
              <Typography className={"text-2xl font-bold"}>${monthlyBudget.toFixed(2)}</Typography>
              <Typography className={"text-sm"} color={"textSecondary"}>
                This Month's Budget
              </Typography>
            </Box>
            <Box className={"flex items-center"}>
              <IconButton aria-label={"Edit monthly budget"} onClick={handleModalOpen}>
                <EditIcon />
              </IconButton>
            </Box>
          </Paper>
        </Box>
        {loading && [0, 1, 2].map((index) => <Skeleton key={index} variant={"rounded"} height={88} />)}
        {!loading && expenses.length === 0 && (
          <Typography className={"mt-16 text-center"}>
            No expenses yet. Select the add button to record your first one.
          </Typography>
        )}
        {!loading && !allExpenses && expenses.length > 0 && thisMonth.length === 0 && (
          <Typography className={"py-8 text-center"}>No expenses this month.</Typography>
        )}
        {(allExpenses ? expenses : thisMonth).map((expense) => (
          <Card key={expense.id}>
            <CardActionAreaLink to={"/tracker/$id"} params={{ id: expense.id }}>
              <CardContent className={"flex"}>
                <Box className={"min-w-0 flex-1"}>
                  <Typography className={"text-2xl font-bold wrap-anywhere"} component={"h2"}>
                    {expense.name}
                  </Typography>
                  <Typography className={"text-sm"} color={"textSecondary"}>
                    {dayjs(expense.date).format("MMMM D, YYYY")}
                  </Typography>
                </Box>
                <Box className={"flex items-center justify-center gap-1"}>
                  <Typography className={"text-2xl font-bold"}>${expense.cost.toFixed(2)}</Typography>
                  <Typography className={"text-sm"} color={"textSecondary"}>
                    x{expense.quantity}
                  </Typography>
                </Box>
              </CardContent>
            </CardActionAreaLink>
          </Card>
        ))}
        {!allExpenses && expenses.length > thisMonth.length && (
          <Button variant={"outlined"} onClick={() => setAllExpenses(true)}>
            Show All Expenses
          </Button>
        )}
      </Stack>
      <FabLink
        aria-label={"Add expense"}
        className={
          "fixed right-4 bottom-[calc(1rem+var(--concept-notice-height))] md:right-8 md:bottom-[calc(2rem+var(--concept-notice-height))]"
        }
        to={"/tracker/new"}
      >
        <AddIcon />
      </FabLink>
      <Dialog open={modalOpen} onClose={handleModalClose} aria-labelledby={"budget-title"}>
        <Form onSubmit={handleModalSave}>
          {(pending) => (
            <>
              <DialogTitle id={"budget-title"}>Set Monthly Budget</DialogTitle>
              <DialogContent>
                <DialogContentText>Choose how much you plan to spend each month.</DialogContentText>
                <TextField
                  className={"mt-4"}
                  type={"number"}
                  name={"budget"}
                  label={"Monthly Budget"}
                  defaultValue={monthlyBudget.toFixed(2)}
                  slotProps={{
                    htmlInput: { min: 0, step: 0.01 },
                    input: { startAdornment: <InputAdornment position={"start"}>$</InputAdornment> },
                  }}
                  fullWidth
                  required
                />
              </DialogContent>
              <DialogActions>
                <Button color={"inherit"} onClick={handleModalClose}>
                  Cancel
                </Button>
                <Button variant={"contained"} type={"submit"} loading={pending}>
                  Save Changes
                </Button>
              </DialogActions>
            </>
          )}
        </Form>
      </Dialog>
    </Box>
  );
}
