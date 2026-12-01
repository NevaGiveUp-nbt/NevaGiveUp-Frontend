import { CircleAlert, RefreshCw, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function LibraryState({
  icon: Icon,
  title,
  description,
  action,
  error = false,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  error?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : undefined}
      className={cn(
        "flex flex-col items-center rounded-2xl border bg-muted/25 px-5 text-center",
        compact ? "gap-2 py-5" : "gap-3 py-10 sm:py-14",
        error ? "border-destructive/25" : "border-dashed",
      )}
    >
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-xl",
          compact ? "size-9" : "size-12",
          error
            ? "bg-destructive/10 text-destructive"
            : "bg-muted text-muted-foreground",
        )}
      >
        <Icon aria-hidden="true" className={compact ? "size-4" : "size-6"} />
      </span>
      <p className={cn("font-semibold", compact ? "text-sm" : "text-base")}>
        {title}
      </p>
      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function LibraryError({
  title,
  retry,
  busy,
  compact,
}: {
  title: string;
  retry: () => void;
  busy?: boolean;
  compact?: boolean;
}) {
  return (
    <LibraryState
      icon={CircleAlert}
      title={title}
      error
      compact={compact}
      description="Vui lòng thử tải lại."
      action={
        <Button type="button" variant="outline" disabled={busy} onClick={retry}>
          <RefreshCw
            className={cn("size-4", busy && "motion-safe:animate-spin")}
            aria-hidden="true"
          />
          {busy ? "Đang tải lại…" : "Thử lại"}
        </Button>
      }
    />
  );
}

export function LibrarySkeleton({
  variant,
  label,
}: {
  variant: "courses" | "playlists" | "detail" | "picker";
  label: string;
}) {
  const rows = (
    <div className="divide-y rounded-xl border">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3 p-3">
          <Skeleton className="aspect-video w-20 shrink-0 motion-reduce:animate-none sm:w-24" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-3/4 motion-reduce:animate-none" />
            <Skeleton className="h-2 w-1/2 motion-reduce:animate-none" />
          </div>
          <Skeleton className="size-5 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );

  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">
        {variant === "picker" ? (
          rows
        ) : variant === "detail" ? (
          <div className="grid items-start gap-6 md:grid-cols-[minmax(280px,1fr)_2fr]">
            <div className="space-y-4 rounded-2xl border p-4">
              <Skeleton className="aspect-video w-full motion-reduce:animate-none" />
              <Skeleton className="h-6 w-4/5 motion-reduce:animate-none" />
              <Skeleton className="h-3 w-2/3 motion-reduce:animate-none" />
              <Skeleton className="h-10 w-full rounded-full motion-reduce:animate-none" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-5 w-40 motion-reduce:animate-none" />
              {rows}
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
              variant === "playlists" && "xl:grid-cols-4",
            )}
          >
            {Array.from(
              { length: variant === "courses" ? 3 : 4 },
              (_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl border bg-card"
                >
                  <Skeleton className="aspect-video w-full rounded-none motion-reduce:animate-none" />
                  <div className="space-y-3 p-4">
                    <Skeleton className="h-4 w-3/4 motion-reduce:animate-none" />
                    <Skeleton className="h-3 w-1/2 motion-reduce:animate-none" />
                    {variant === "courses" && (
                      <Skeleton className="h-2 w-full motion-reduce:animate-none" />
                    )}
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
