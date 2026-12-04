import { ReactNode } from "react";
import { formStyles } from "./formStyles";

interface FormFieldProps {
  label: string;
  children: ReactNode;
  hint?: string;
  htmlFor?: string;
  error?: string;
}

export function FormField({
  label,
  children,
  hint,
  htmlFor,
  error,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className={formStyles.label}>
        {label}
      </label>
      {children}
      {hint && (
        <p
          id={htmlFor && `${htmlFor}-hint`}
          className="mt-1.5 text-xs text-muted-foreground/70"
        >
          {hint}
        </p>
      )}
      {error && (
        <p
          id={htmlFor && `${htmlFor}-error`}
          className="mt-1.5 text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
