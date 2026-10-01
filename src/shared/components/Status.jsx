import React from "react";
import { AlertCircle, Loader2 } from "lucide-react";

// Small, shared building blocks for loading / error / empty states.

export function Loading({ label = "Loading…" }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-12 text-gray-400">
      <Loader2 className="h-5 w-5 animate-spin text-blue-400" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
      <AlertCircle className="h-5 w-5" aria-hidden="true" />
      <span>{error?.message || "Something went wrong."}</span>
      {onRetry && (
        <button onClick={onRetry} className="rounded-lg border border-rose-400/40 px-3 py-1 font-semibold hover:bg-rose-500/10 cursor-pointer">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="rounded-3xl border border-dashed border-gray-800 px-6 py-10 text-center">
      {Icon && <Icon className="mx-auto mb-3 h-8 w-8 text-gray-500" aria-hidden="true" />}
      <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-gray-400">{children}</div>}
    </div>
  );
}
