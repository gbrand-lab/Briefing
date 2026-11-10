import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  ({ className, invalid, ...p }, ref) => <input ref={ref} aria-invalid={invalid || undefined} className={cn("field-base", invalid && "field-error", className)} {...p} />
);
Input.displayName = "Input";

/** Textarea que cresce com o conteúdo. */
export const AutoTextarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean; minRows?: number }>(
  ({ className, invalid, minRows = 4, onChange, value, ...p }, fwd) => {
    const inner = React.useRef<HTMLTextAreaElement | null>(null);
    const fit = React.useCallback(() => {
      const el = inner.current; if (!el) return;
      el.style.height = "auto"; el.style.height = `${el.scrollHeight + 2}px`;
    }, []);
    React.useLayoutEffect(fit, [value, fit]);
    return (
      <textarea
        ref={(el) => { inner.current = el; if (typeof fwd === "function") fwd(el); else if (fwd) fwd.current = el; }}
        rows={minRows} value={value} aria-invalid={invalid || undefined}
        onChange={(e) => { onChange?.(e); fit(); }}
        className={cn("field-base leading-relaxed", invalid && "field-error", className)} {...p}
      />
    );
  }
);
AutoTextarea.displayName = "AutoTextarea";

export function Label({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-medium text-ink", className)} {...p} />;
}
export function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  if (!children) return null;
  return <p id={id} role="alert" className="mt-1.5 text-[13px] font-medium text-danger animate-in fade-in slide-in-from-top-1 duration-200">{children}</p>;
}
export function NativeSelect({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn("field-base appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23737373%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9", className)} {...p} />;
}
