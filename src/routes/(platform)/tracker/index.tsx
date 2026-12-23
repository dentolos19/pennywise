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
  FormControl,
  IconButton,
  InputAdornment,
  OutlinedInput,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import dayjs from "dayjs";
import { useEffect, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import FormStatus from "#/components/ui/form-status";
import { CardActionAreaLink, FabLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";
import MissingParametersView from "#/components/views/missing-parameters-view";
import { authClient } from "#/lib/auth-client";
import type { Expense } from "#/lib/expenses";
import { getExpensesAction } from "#/lib/functions/expenses";

function filterMonth(target: dayjs.Dayjs) {
  const now = dayjs();
  return target.month() === now.month() && target.year() === now.year();
}

export const Route = createFileRoute("/(platform)/tracker/")({
  component: Page,
});

function Page() {
  const auth = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(0);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(0);
  const [allExpenses, setAllExpenses] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!auth.user) return;
    let active = true;
    setLoading(true);
    setLoadError(false);
    getExpensesAction()
      .then((res) => {
        if (!active) return;
        setExpenses(res);
        let totalExpenses = 0;
        res.forEach((expense: Expense) => {
          const expenseDate = dayjs(expense.date);
          if (filterMonth(expenseDate)) {
            totalExpenses += expense.cost * expense.quantity;
          }
        });
        setMonthlyExpenses(totalExpenses);
        setMonthlyBudget(auth.user?.monthlyBudget || 0);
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
  }, [auth.user]);

  if (loading) return <Loading />;
  if (loadError) return <MessageView title={"Unable to load expenses"} message={"Please try again later."} />;
  if (!auth.user) return <MissingParametersView />;

  const handleModalSave = async (data: FormData) => {
    if (!auth.user) return;

    const budget = Number.parseFloat(data.get("budget") as string);

    try {
      const { error } = await authClient.updateUser({
        monthlyBudget: budget,
      });
      if (error) throw error;
      setMonthlyBudget(budget);
      setModalOpen(false);
      await auth.refresh();
      toast.show({ message: "Monthly budget has been saved!", severity: "success" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Failed to save monthly budget! Please try again later.", severity: "error" });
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
      <Stack className={"mx-auto w-[90%] py-4 md:w-[70%] lg:w-[50%]"} spacing={1}>
        <Box className={"flex gap-2"}>
          <Paper className={"flex-1 p-4"}>
            <Typography
              className={"text-2xl font-bold"}
              color={monthlyExpenses > monthlyBudget ? "error" : "textPrimary"}
            >
              ${monthlyExpenses.toFixed(2)}
            </Typography>
            <Typography className={"text-sm"} color={"textSecondary"}>
              This month's expenses
            </Typography>
          </Paper>
          <Paper className={"flex flex-1 p-4"}>
            <Box className={"flex-1"}>
              <Typography className={"text-2xl font-bold"}>${monthlyBudget.toFixed(2)}</Typography>
              <Typography className={"text-sm"} color={"textSecondary"}>
                This month's budget
              </Typography>
            </Box>
            <Box className={"flex items-center"}>
              <IconButton onClick={handleModalOpen}>
                <EditIcon />
              </IconButton>
            </Box>
          </Paper>
        </Box>
        {expenses.length === 0 && (
          <Typography className={"mt-16 text-center"}>Get started by creating a new expense!</Typography>
        )}
        {expenses
          .filter((expense) => {
            if (allExpenses) return true;
            const expenseDate = dayjs(expense.date);
            return filterMonth(expenseDate);
          })
          .map((expense) => (
            <Card key={expense.id}>
              <CardActionAreaLink to={"/tracker/$id"} params={{ id: expense.id }}>
                <CardContent className={"flex"}>
                  <Box className={"flex-1"}>
                    <Typography className={"text-2xl font-bold"}>{expense.name}</Typography>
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
        {allExpenses || (
          <Button variant={"outlined"} onClick={() => setAllExpenses(true)}>
            Show All Expenses
          </Button>
        )}
      </Stack>
      <FabLink className={"fixed right-4 bottom-4 md:right-8 md:bottom-8"} to={"/tracker/new"}>
        <AddIcon />
      </FabLink>
      <Dialog open={modalOpen} onClose={handleModalClose}>
        <form action={handleModalSave}>
          <DialogTitle>Set Monthly Budget</DialogTitle>
          <DialogContent>
            <DialogContentText>Please set your monthly budget. Be appropriate in your setting!</DialogContentText>
            <FormControl className={"mt-4 w-full"} variant={"outlined"}>
              <OutlinedInput
                type={"number"}
                name={"budget"}
                defaultValue={"0.00"}
                required
                startAdornment={<InputAdornment position={"start"}>$</InputAdornment>}
                slotProps={{
                  input: {
                    step: 0.01,
                  },
                }}
              />
            </FormControl>
          </DialogContent>
          <DialogActions>
            <FormStatus>
              <FormStatus.Active>
                <Button type={"submit"}>Save</Button>
              </FormStatus.Active>
              <FormStatus.Pending>
                <Button disabled>Saving...</Button>
              </FormStatus.Pending>
            </FormStatus>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
