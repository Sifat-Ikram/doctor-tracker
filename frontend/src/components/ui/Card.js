import { cn } from "@/lib/utils";

export default function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/70 bg-white shadow-sm shadow-slate-900/[0.03]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
