import { Box, Button, Link, Paper, TextField, Typography } from "@mui/material";
import { useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Form from "#/components/ui/form";

/** Explains why Better Auth refused a sign-in or sign-up, given the fallback for the most likely reason. */
function explain(error: unknown, fallback: string) {
  const { status, code } = (error ?? {}) as { status?: number; code?: string };
  if (status === 429) return "Too many attempts. Wait a minute and try again.";
  if (code?.startsWith("USER_ALREADY_EXISTS")) return "An account with this email already exists. Sign in instead.";
  if (status && status < 500) return fallback;
  return "Something went wrong. Check your connection and try again.";
}

export default function LoginView() {
  const auth = useAuth();
  const toast = useToast();
  const [phase, setPhase] = useState<"login" | "register">("login");
  const [mismatch, setMismatch] = useState(false);

  const handleLogin = async (data: FormData) => {
    try {
      await auth.login(String(data.get("email")), String(data.get("password")));
    } catch (error) {
      toast.show({ message: explain(error, "Incorrect email or password."), severity: "error" });
    }
  };

  const handleRegister = async (data: FormData) => {
    const password = String(data.get("password"));
    const mismatched = password !== data.get("confirmPassword");
    setMismatch(mismatched);
    if (mismatched) return;
    try {
      await auth.register(String(data.get("email")), password, String(data.get("name")));
    } catch (error) {
      toast.show({
        message: explain(error, "Unable to create your account. Check your details and try again."),
        severity: "error",
      });
    }
  };

  return (
    <Box className={"grid min-h-full place-items-center p-4"} component={"main"}>
      <Paper className={"w-full max-w-96 p-8"} variant={"outlined"}>
        {phase === "login" ? (
          <Form key={"login"} className={"flex flex-col gap-4"} onSubmit={handleLogin}>
            {(pending) => (
              <>
                <Typography className={"text-center text-2xl font-bold"} component={"h1"}>
                  Welcome Back!
                </Typography>
                <Box className={"flex flex-col gap-2"}>
                  <TextField
                    variant={"filled"}
                    type={"email"}
                    name={"email"}
                    label={"Email"}
                    autoComplete={"email"}
                    required
                  />
                  <TextField
                    variant={"filled"}
                    type={"password"}
                    name={"password"}
                    label={"Password"}
                    autoComplete={"current-password"}
                    required
                  />
                </Box>
                <Box className={"flex flex-col gap-2"}>
                  <Button variant={"contained"} type={"submit"} loading={pending}>
                    Sign In
                  </Button>
                  <Typography className={"text-center"}>
                    {"Don't"} have an account?{" "}
                    <Link
                      className={"min-h-10 align-baseline"}
                      component={"button"}
                      type={"button"}
                      onClick={() => setPhase("register")}
                    >
                      Sign Up
                    </Link>
                  </Typography>
                </Box>
              </>
            )}
          </Form>
        ) : (
          <Form key={"register"} className={"flex flex-col gap-4"} onSubmit={handleRegister}>
            {(pending) => (
              <>
                <Typography className={"text-center text-2xl font-bold"} component={"h1"}>
                  Hello There!
                </Typography>
                <Box className={"flex flex-col gap-2"}>
                  <TextField variant={"filled"} name={"name"} label={"Name"} autoComplete={"name"} required />
                  <TextField
                    variant={"filled"}
                    type={"email"}
                    name={"email"}
                    label={"Email"}
                    autoComplete={"email"}
                    required
                  />
                  <TextField
                    variant={"filled"}
                    type={"password"}
                    name={"password"}
                    label={"Password"}
                    helperText={"Use at least 8 characters."}
                    autoComplete={"new-password"}
                    slotProps={{ htmlInput: { minLength: 8, maxLength: 128 } }}
                    required
                  />
                  <TextField
                    variant={"filled"}
                    type={"password"}
                    name={"confirmPassword"}
                    label={"Confirm Password"}
                    error={mismatch}
                    helperText={mismatch && "Passwords do not match."}
                    autoComplete={"new-password"}
                    onChange={() => setMismatch(false)}
                    required
                  />
                </Box>
                <Box className={"flex flex-col gap-2"}>
                  <Button variant={"contained"} type={"submit"} loading={pending}>
                    Sign Up
                  </Button>
                  <Typography className={"text-center"}>
                    Have an account already?{" "}
                    <Link
                      className={"min-h-10 align-baseline"}
                      component={"button"}
                      type={"button"}
                      onClick={() => setPhase("login")}
                    >
                      Sign In
                    </Link>
                  </Typography>
                </Box>
              </>
            )}
          </Form>
        )}
      </Paper>
    </Box>
  );
}
