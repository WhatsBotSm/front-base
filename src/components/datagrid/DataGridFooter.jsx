import React from "react";
import { RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DataGridFooter = ({
  count = 0,
  page = 0,
  rowsPerPage = 6,
  rowsPerPageOptions = [6, 10, 25, 50],
  onPageChange,
  onRowsPerPageChange,
  isLoading = false,
  hasMore = false,
  onLoadMore,
}) => {
  const safeCount = Math.max(0, count);
  const from = safeCount === 0 ? 0 : page * rowsPerPage + 1;
  const to = Math.min(safeCount, (page + 1) * rowsPerPage);
  const canGoPrev = page > 0;
  const canGoNext = to < safeCount;

  const rangeLabel = safeCount === 0 ? "0 registros" : `${from}-${to} de ${safeCount}`;

  return (
    <div
      className={cn(
        "surface-card mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2",
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-muted-foreground tabular-nums">{rangeLabel}</span>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Filas</span>
          <select
            value={rowsPerPage}
            onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
            className="surface-input h-7 w-16 rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {rowsPerPageOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={onLoadMore}
          disabled={!hasMore || isLoading}
          className="h-7 gap-1.5 px-2.5 text-xs"
        >
          <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} />
          <span className="hidden sm:inline">{hasMore ? "Consultar mas" : "Sin mas"}</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onPageChange(page - 1)}
          disabled={!canGoPrev}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onPageChange(page + 1)}
          disabled={!canGoNext}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
};

export default DataGridFooter;
