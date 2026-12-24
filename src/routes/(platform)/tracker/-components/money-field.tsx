import { InputAdornment, TextField, type TextFieldProps } from "@mui/material";

/** A text field for an amount, which opens the number pad on phones. Read its value with `parseMoney`. */
export default function MoneyField({ slotProps, ...props }: TextFieldProps) {
  return (
    <TextField
      {...props}
      autoComplete={"off"}
      placeholder={"0.00"}
      slotProps={{
        ...slotProps,
        htmlInput: { inputMode: "decimal", maxLength: 16 },
        input: { startAdornment: <InputAdornment position={"start"}>$</InputAdornment> },
        inputLabel: { shrink: true },
      }}
    />
  );
}
