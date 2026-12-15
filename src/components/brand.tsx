import { Link } from "@tanstack/react-router";
import { Coffee } from "lucide-react";

import { cn } from "@/lib/utils";

export function Brand({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Harena Coffee home"
      className={cn("group inline-flex items-center gap-3", className)}
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-full border transition-transform duration-500 group-hover:rotate-12",
          inverse ? "border-cream/30 text-gold" : "border-primary/25 text-primary",
        )}
      >
        <Coffee className="size-4" strokeWidth={1.6} />
      </span>
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-xl leading-none tracking-[0.08em]",
            inverse ? "text-cream" : "text-primary",
          )}
        >
          HARENA COFFEE
        </span>
        <span
          className={cn(
            "mt-1 text-[0.52rem] font-medium tracking-[0.34em]",
            inverse ? "text-cream/60" : "text-muted-foreground",
          )}
        >
          ETHIOPIAN COFFEE HOUSE
        </span>
      </span>
    </Link>
  );
}
