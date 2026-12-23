import { type FormEvent, type ReactNode, useState } from "react";

/**
 * A form that gives its children the pending state. It does not use a form action, since React clears the fields after
 * an action even when saving failed.
 */
export default function Form(props: {
  className?: string;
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
    <form className={props.className} onSubmit={handleSubmit}>
      {props.children(pending)}
    </form>
  );
}
