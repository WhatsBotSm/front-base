import React from "react";
import { cn } from "@/lib/utils";

const EmptyState = ({ icon: Icon, title = "Sin resultados", description, action, className }) => (
  <div
    className={cn("flex flex-col items-center justify-center gap-3 py-14 text-center", className)}
  >
    {Icon && (
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <Icon className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
      </div>
    )}
    <div className="space-y-1">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">{description}</p>
      )}
    </div>
    {action && <div className="mt-1">{action}</div>}
  </div>
);

export default EmptyState;
