import { type FormEvent, type ReactNode, useState } from "react";

/**
 * A form that gives its children the pending state. It does not use a form action, since React clears the fields after
 * an action even when saving failed.
 */
export default function Form(props: {
  className?: string;
  /** Skips the browser's own messages, for a form that shows its own beside each field. */
  noValidate?: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  children: (pending: boolean) => ReactNode;
}) {
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    try {
      await props.onSubmit(new FormData(event.currentTarget));
    } finally {
      setPending(false);
    }
  };

  return (
    <form className={props.className} noValidate={props.noValidate} onSubmit={handleSubmit}>
      {props.children(pending)}
    </form>
  );
}
