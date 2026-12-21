import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin, readAdminAuth } from "@/lib/adminAuth";
import { buildDefaultSiteCmsData, readCmsDatabase } from "@/lib/cmsStore";
import { getSupabaseHealthStatus } from "@/lib/supabaseAdmin";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  let db;
  try {
    db = await readCmsDatabase();
  } catch (err) {
    console.error("[AdminDashboardPage] CMS fallback:", err);
    const initial = buildDefaultSiteCmsData();
    const now = new Date().toISOString();
    db = {
      published: initial,
      draft: JSON.parse(JSON.stringify(initial)),
      publishedAt: now,
      draftUpdatedAt: now,
      hasUnpublishedChanges: false,
    };
  }

  let authEmail = admin.email;
  let usingDefaultPassword = true;
  try {
    const auth = await readAdminAuth();
    authEmail = auth.email;
    usingDefaultPassword = auth.usingDefaultPassword;
  } catch (err) {
    console.error("[AdminDashboardPage] Auth fallback:", err);
  }

  let supabaseHealth = {
    configured: false,
    connected: false,
    message: "Unable to check Supabase status.",
  };
  try {
    supabaseHealth = await getSupabaseHealthStatus();
  } catch (err) {
    console.error("[AdminDashboardPage] Health check fallback:", err);
  }

  return (
    <AdminDashboardClient
      initialDb={db}
      initialAdminEmail={authEmail}
      initialUsingDefaultPassword={usingDefaultPassword}
      supabaseHealth={supabaseHealth}
    />
  );
}
