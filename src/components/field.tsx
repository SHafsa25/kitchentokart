import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export const FIELD_CLASS =
  "h-14 rounded-2xl border-2 bg-card px-4 text-xl focus:ring-3 focus-visible:ring-3 aria-invalid:border-destructive aria-invalid:bg-destructive/5 md:text-xl";

type FieldAria = { id: string; "aria-invalid": boolean; "aria-describedby"?: string };

/** A big labelled input: icon and label above, the problem in red below. */
export function Field({
  id,
  label,
  note,
  Icon,
  error = null,
  className = "flex flex-col",
  children,
}: {
  id: string;
  label: string;
  note?: string;
  Icon: LucideIcon;
  error?: string | null;
  className?: string;
  children: (aria: FieldAria) => ReactNode;
}) {
  const errorId = `${id}-error`;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 flex items-start gap-2 text-lg leading-snug font-bold">
        <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
        <span className="min-w-0">
          {label}
          {note && <span className="block text-sm font-medium text-muted-foreground">{note}</span>}
        </span>
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        ...(error ? { "aria-describedby": errorId } : {}),
      })}
      {error && (
        <p id={errorId} className="mt-1 text-base leading-snug font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
