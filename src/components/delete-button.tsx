"use client";

import { useFormStatus } from "react-dom";

type DeleteButtonProps = {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  confirmMessage: string;
  label?: string;
  className?: string;
};

function DeleteSubmit({ label, className }: Pick<DeleteButtonProps, "label" | "className">) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={className || "rounded-lg px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"}
      disabled={pending}
    >
      {pending ? "Deleting..." : label}
    </button>
  );
}

export function DeleteButton({
  action,
  id,
  confirmMessage,
  label = "Delete",
  className,
}: DeleteButtonProps) {
  return (
    <form
      action={action}
      onSubmit={event => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <DeleteSubmit label={label} className={className} />
    </form>
  );
}
