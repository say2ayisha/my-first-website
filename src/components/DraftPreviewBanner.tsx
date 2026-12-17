"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Eye, Check, X } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";

export function DraftPreviewBanner() {
  const { previewMode, refreshStorefront } = useStorefront();
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (!previewMode || pathname?.startsWith("/admin")) {
    return null;
  }

  const handleExitPreview = async () => {
    setBusy(true);
    await fetch("/api/admin/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: false }),
    });
    await refreshStorefront();
    router.refresh();
    setBusy(false);
  };

  const handlePublishFromPreview = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/cms/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      await fetch("/api/admin/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: false }),
      });
      await refreshStorefront();
      router.refresh();
    }
    setBusy(false);
  };

  return (
    <div className="bg-amber-950 px-4 py-2.5 text-xs text-amber-50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-amber-300" />
          <span className="font-medium">
            Draft Preview Mode — You are previewing unpublished changes. Public visitors still see
            the live published site.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin"
            className="border border-amber-200/40 px-3 py-1 text-[11px] font-medium uppercase tracking-wider hover:bg-amber-900"
          >
            Back to Admin
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={handlePublishFromPreview}
            className="inline-flex items-center gap-1 bg-emerald-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-black hover:bg-emerald-400 disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            Publish Live
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleExitPreview}
            className="inline-flex items-center gap-1 border border-amber-200/40 px-3 py-1 text-[11px] font-medium uppercase tracking-wider hover:bg-amber-900 disabled:opacity-60"
          >
            <X className="h-3.5 w-3.5" />
            Exit Preview
          </button>
        </div>
      </div>
    </div>
  );
}
