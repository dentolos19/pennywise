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
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import Form from "#/components/ui/form";
import { CardActionAreaLink, FabLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";
import MissingParametersView from "#/components/views/missing-parameters-view";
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

  if (loading) return <Loading />;
  if (loadError)
    return (
      <MessageView title={"Unable to Load Expenses"} message={"Check your connection and try again."} onRetry={load} />
    );
  if (!auth.user) return <MissingParametersView />;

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
        {(allExpenses ? expenses : thisMonth).map((expense) => (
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
        <Form onSubmit={handleModalSave}>
          {(pending) => (
            <>
              <DialogTitle>Set Monthly Budget</DialogTitle>
              <DialogContent>
                <DialogContentText>Please set your monthly budget. Be appropriate in your setting!</DialogContentText>
                <FormControl className={"mt-4 w-full"} variant={"outlined"}>
                  <OutlinedInput
                    type={"number"}
                    name={"budget"}
                    defaultValue={monthlyBudget.toFixed(2)}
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
                <Button type={"submit"} loading={pending}>
                  Save
                </Button>
              </DialogActions>
            </>
          )}
        </Form>
      </Dialog>
    </Box>
  );
}
