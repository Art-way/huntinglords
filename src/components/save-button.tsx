"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useFormStatus } from "react-dom";

export function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary w-full" disabled={pending}>
      {pending ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
      {pending ? "Saving…" : "Save content"}
    </button>
  );
}
