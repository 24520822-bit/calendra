import { CheckCircle2, Loader2, AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useHealth } from "@/hooks/useHealth";

export default function ConnectionStatus() {
  const { data, isPending, isError, isFetching, refetch } = useHealth();

  if (isPending) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 rounded-lg bg-slate-100 p-4 text-sm text-slate-600"
      >
        <Loader2 className="size-5 animate-spin" />

        <span>Connecting to server...</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-3 rounded-lg bg-red-50 p-4">
        <div
          role="alert"
          className="flex items-center justify-center gap-2 text-sm font-medium text-red-700"
        >
          <AlertCircle className="size-5" />

          <span>Unable to connect to server</span>
        </div>

        <p className="text-xs text-red-600">
          Please check the backend connection.
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="w-full"
        >
          <RefreshCw
            className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
          />

          {isFetching ? "Connecting..." : "Retry connection"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-lg bg-emerald-50 p-4">
      <div
        role="status"
        className="flex items-center justify-center gap-2 text-sm font-medium text-emerald-700"
      >
        <CheckCircle2 className="size-5" />

        <span>Backend connected successfully</span>
      </div>

      <p className="text-xs text-emerald-600">
        {data.service} · v{data.version}
      </p>

      <p className="text-xs text-emerald-600">
        Last checked:{" "}
        {new Date(data.timestamp).toLocaleTimeString("en-GB", {
          timeZone: "Asia/Ho_Chi_Minh",
        })}
      </p>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isFetching}
        onClick={() => void refetch()}
        className="text-emerald-700"
      >
        <RefreshCw
          className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
        />

        {isFetching ? "Checking..." : "Refresh status"}
      </Button>
    </div>
  );
}
