import { StatusIndicator } from "./StatusIndicator";
import { StatusData } from "./types";
import { ContactLoader } from "@/components/loader/ContactLoader";

interface SystemAnalyticsProps {
  statusData: StatusData | null;
  isLoading: boolean;
  error: string | null;
}

export function SystemAnalytics({
  statusData,
  isLoading,
  error,
}: SystemAnalyticsProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
        <h3 className="font-mono text-xs text-muted-foreground">
          03. System Status
        </h3>
        <div className="flex items-center gap-3">
          {statusData?.timestamp && (
            <span className="font-mono text-[11px] text-muted-foreground/60 tabular-nums">
              {new Date(statusData.timestamp).toLocaleTimeString()}
            </span>
          )}
          {statusData?.cached && (
            <span className="rounded bg-muted/50 px-1.5 py-0.5 font-sans text-xs text-muted-foreground">
              cached
            </span>
          )}
          {isLoading && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
              <ContactLoader size="xs" />
              polling...
            </span>
          )}
          {error && (
            <span className="font-mono text-[11px] text-destructive">
              {error}
            </span>
          )}
        </div>
      </div>

      <div className="divide-y divide-border/30 px-6 py-2">
        <StatusIndicator status={statusData?.database} label="Database" />
        <StatusIndicator status={statusData?.auth} label="Authentication" />
        <StatusIndicator
          status={statusData?.blobStorage}
          label="Blob Storage"
        />
        <div className="flex items-center justify-between py-3">
          <span className="text-sm text-foreground">Build Version</span>
          <span className="font-mono text-xs text-muted-foreground">
            {statusData?.version ? `v${statusData.version}` : "..."}
          </span>
        </div>
      </div>
    </div>
  );
}
