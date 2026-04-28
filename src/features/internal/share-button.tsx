"use client";

import { useState } from "react";

export function ShareButton({
  message,
  supplierName,
}: {
  message: string;
  supplierName: string;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    setStatus(null);

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: `LOT follow-up for ${supplierName}`,
          text: message,
        });

        setStatus("Opened the share sheet.");
        return;
      }

      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(message);
        setStatus("Copied the follow-up text.");
        return;
      }

      setStatus("Sharing is not available on this device.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatus(null);
        return;
      }

      setStatus("Sharing failed. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="inline-flex min-h-10 items-center justify-center rounded-full border border-emerald-200 bg-white px-4 text-sm font-medium text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:text-zinc-400"
      >
        {pending ? "Sharing..." : "Share follow-up"}
      </button>
      <span aria-live="polite" className="text-xs leading-5 text-zinc-500">
        {status ?? "Uses the device share sheet first, then copies to clipboard."}
      </span>
    </div>
  );
}
