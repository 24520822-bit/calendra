import type { LucideIcon } from "lucide-react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadingState({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-slate-600"
    >
      <LoaderCircle
        className="size-4 animate-spin text-brand"
        aria-hidden="true"
      />{" "}
      {label}
    </div>
  );
}

export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 px-5 py-12 text-center text-sm text-slate-700"
    >
      <AlertCircle className="size-6 text-rose-600" aria-hidden="true" />
      <p>{message}</p>
      {retry && (
        <Button type="button" variant="outline" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="grid justify-items-center gap-2 px-5 py-14 text-center">
      <span className="mb-1 grid size-11 place-items-center rounded-xl bg-indigo-50 text-brand">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="text-sm text-slate-600">{description}</p>
    </div>
  );
}
