import { Box, Button, FormControl, InputAdornment, OutlinedInput, Paper, TextField, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import dayjs from "dayjs";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import FormStatus from "#/components/ui/form-status";
import { createExpenseAction } from "#/lib/functions/expenses";
import { expenseInput } from "#/lib/schemas";

export const Route = createFileRoute("/(platform)/tracker/new")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const handleCreate = async (data: FormData) => {
    if (!auth.user) return;

    try {
      const expense = expenseInput.parse({
        name: data.get("name"),
        description: data.get("description"),
        date: data.get("date"),
        cost: Number.parseFloat(String(data.get("cost") ?? "")),
        quantity: Number.parseInt(String(data.get("quantity") ?? "")),
      });
      await createExpenseAction({ data: expense });
      toast.show({ message: "Your expense has been created!", severity: "success" });
      void navigate({ to: "/tracker" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Unable to create your expense! Please try again later.", severity: "error" });
    }
  };

  const handleCancel = () => {
    void navigate({ to: "/tracker" });
  };

  return (
    <Box className={"grid h-full place-items-center"}>
      <Paper className={"w-96 p-8"} variant={"outlined"}>
        <Box component={"form"} className={"flex flex-col gap-4"} action={handleCreate}>
          <Typography className={"text-center text-2xl font-bold"}>Add Expense</Typography>
          <Box className={"flex flex-col gap-2"}>
            <TextField type={"text"} name={"name"} placeholder={"Name"} hiddenLabel required />
            <TextField type={"text"} name={"description"} placeholder={"Description"} hiddenLabel multiline />
            <DatePicker name={"date"} defaultValue={dayjs()} />
            <FormControl variant={"outlined"}>
              <OutlinedInput
                type={"number"}
                name={"cost"}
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
            <TextField type={"number"} name={"quantity"} defaultValue={1} hiddenLabel />
          </Box>
          <Box className={"flex flex-col gap-2"}>
            <FormStatus>
              <FormStatus.Active>
                <Button variant={"contained"} color={"primary"} type={"submit"}>
                  Add
                </Button>
              </FormStatus.Active>
              <FormStatus.Pending>
                <Button variant={"contained"} color={"primary"} disabled>
                  Adding...
                </Button>
              </FormStatus.Pending>
            </FormStatus>
            <Button variant={"outlined"} color={"secondary"} onClick={handleCancel}>
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
