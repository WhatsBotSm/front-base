import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const LoadingRows = ({ rows = 5, cols = 4, className }) => (
  <div className={cn("space-y-2", className)}>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 px-4 py-2">
        {Array.from({ length: cols }).map((_, j) => (
          <Skeleton
            key={j}
            className="h-4 rounded"
            style={{ width: `${75 + ((i * 3 + j * 7) % 25)}%`, flex: 1 }}
          />
        ))}
      </div>
    ))}
  </div>
);

export default LoadingRows;
