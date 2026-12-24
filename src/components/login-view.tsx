import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import {
  Alert,
  Button,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  TextField,
  type TextFieldProps,
  Typography,
} from "@mui/material";
import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";

import Form from "#/components/ui/form";
import { useAuth } from "#/hooks/use-auth";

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
  // The landing page's button is for new visitors, so it opens the sign-up form.
  const signUp = useLocation({ select: (location) => location.state.signUp });
  const [phase, setPhase] = useState<"login" | "register">(signUp ? "register" : "login");
  const [error, setError] = useState<string>();
  const [mismatch, setMismatch] = useState(false);
  const registering = phase === "register";

  const handleLogin = async (data: FormData) => {
    try {
      await auth.login(String(data.get("email")).trim(), String(data.get("password")));
    } catch (error) {
      setError(explain(error, "Incorrect email or password."));
    }
  };

  const handleRegister = async (data: FormData) => {
    const password = String(data.get("password"));
    const mismatched = password !== data.get("confirmPassword");
    setMismatch(mismatched);
    if (mismatched) return;
    try {
      await auth.register(String(data.get("email")).trim(), password, String(data.get("name")).trim());
    } catch (error) {
      setError(explain(error, "Unable to create your account. Check your details and try again."));
    }
  };

  return (
    <main className={"flex flex-1 flex-col items-center justify-center px-4 py-10 [view-transition-name:content]"}>
      <Link className={"mb-8 rounded"} to={"/"}>
        <img className={"h-12"} src={"/title.png"} width={226} height={48} alt={"Pennywise"} />
      </Link>
      <div className={"w-full max-w-md rounded-2xl border border-divider bg-surface p-6 sm:p-8"}>
        <Typography className={"text-2xl font-bold"} component={"h1"}>
          {registering ? "Create Your Account" : "Welcome Back"}
        </Typography>
        <Typography className={"mt-1 mb-6"} color={"textSecondary"}>
          {registering
            ? "Take lessons, earn points, and track what you spend."
            : "Sign in to pick up where you left off."}
        </Typography>
        <Form
          key={phase}
          className={"flex flex-col gap-4"}
          onSubmit={(data) => {
            setError(undefined);
            return registering ? handleRegister(data) : handleLogin(data);
          }}
        >
          {(pending) => (
            <>
              {registering && (
                <TextField
                  name={"name"}
                  label={"Name"}
                  helperText={"Other people see this on your posts."}
                  autoComplete={"name"}
                  slotProps={{ htmlInput: { maxLength: 100, pattern: ".*\\S.*", title: "Enter a name." } }}
                  required
                />
              )}
              <TextField type={"email"} name={"email"} label={"Email"} autoComplete={"email"} required />
              <PasswordField
                name={"password"}
                label={"Password"}
                autoComplete={registering ? "new-password" : "current-password"}
                {...(registering && {
                  helperText: "Use at least 8 characters.",
                  slotProps: { htmlInput: { minLength: 8, maxLength: 128 } },
                })}
              />
              {registering && (
                <PasswordField
                  name={"confirmPassword"}
                  label={"Confirm Password"}
                  error={mismatch}
                  helperText={mismatch && "Passwords do not match."}
                  autoComplete={"new-password"}
                  onChange={() => setMismatch(false)}
                />
              )}
              {error && (
                <Alert severity={"error"} variant={"outlined"}>
                  {error}
                </Alert>
              )}
              <Button variant={"contained"} type={"submit"} size={"large"} loading={pending}>
                {registering ? "Sign Up" : "Sign In"}
              </Button>
              {registering && (
                <Typography className={"text-center text-sm"} color={"textSecondary"}>
                  By signing up, you agree to the{" "}
                  <MuiLink href={"https://dennise.me/terms"} rel={"noopener"} target={"_blank"}>
                    Terms of Service
                  </MuiLink>{" "}
                  and{" "}
                  <MuiLink href={"https://dennise.me/privacy"} rel={"noopener"} target={"_blank"}>
                    Privacy Policy
                  </MuiLink>
                  .
                </Typography>
              )}
            </>
          )}
        </Form>
        <Typography className={"mt-4 text-center"} color={"textSecondary"}>
          {registering ? "Already have an account?" : "New to Pennywise?"}{" "}
          <MuiLink
            className={"min-h-11 align-baseline font-semibold"}
            component={"button"}
            type={"button"}
            onClick={() => {
              setError(undefined);
              setMismatch(false);
              setPhase(registering ? "login" : "register");
            }}
          >
            {registering ? "Sign In" : "Sign Up"}
          </MuiLink>
        </Typography>
      </div>
    </main>
  );
}

function PasswordField({ slotProps, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      slotProps={{
        ...slotProps,
        input: {
          endAdornment: (
            <InputAdornment position={"end"}>
              <IconButton
                aria-label={visible ? "Hide password" : "Show password"}
                edge={"end"}
                onClick={() => setVisible((current) => !current)}
              >
                {visible ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      required
    />
  );
}
