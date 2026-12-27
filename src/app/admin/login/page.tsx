"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

interface HealthInfo {
  supabase?: {
    configured: boolean;
    connected: boolean;
    urlHost: string;
    keyFormat: string;
    message: string;
  };
  auth?: {
    adminCredentialsConfigured: boolean;
    sessionSecretConfigured: boolean;
  };
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<HealthInfo | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json) setHealth(json);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials.");
      }
      window.location.assign("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-offwhite px-4 py-12">
      <div className="w-full max-w-md border border-brand-lightgrey bg-brand-white p-8 shadow-card sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-brand-black text-brand-white">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-charcoal/70">
              Website Control Panel
            </p>
            <h1 className="font-serif text-2xl font-medium text-brand-black">
              Administrator Sign In
            </h1>
          </div>
        </div>

        {health?.auth && !health.auth.adminCredentialsConfigured && (
          <div className="mt-5 border border-red-300 bg-red-50 p-3 text-xs leading-relaxed text-red-900">
            <p className="font-semibold">Production Credentials Required</p>
            <p className="mt-0.5">
              Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>, and{" "}
              <code>ADMIN_SESSION_SECRET</code> in Vercel Environment Variables before signing in.
            </p>
          </div>
        )}

        {health?.supabase && !health.supabase.connected && (
          <div className="mt-4 border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            <p className="font-semibold">Database Notice</p>
            <p className="mt-0.5">{health.supabase.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} method="post" className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter administrator email"
              className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-charcoal"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="h-11 w-full border border-brand-lightgrey bg-brand-offwhite px-4 text-sm text-brand-black focus:border-brand-black focus:bg-brand-white focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center bg-brand-black px-6 text-xs font-medium uppercase tracking-[0.16em] text-brand-white transition-colors hover:bg-brand-charcoal disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 border-t border-brand-lightgrey pt-5 text-xs text-brand-charcoal/75">
          <p>
            Manage credentials via Vercel Environment Variables or inside{" "}
            <strong>Backups & Security</strong> after signing in.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block font-medium text-brand-black underline underline-offset-4"
          >
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
