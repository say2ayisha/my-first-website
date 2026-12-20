import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin, readAdminAuth } from "@/lib/adminAuth";
import { readCmsDatabase } from "@/lib/cmsStore";
import { getSupabaseHealthStatus } from "@/lib/supabaseAdmin";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const [db, auth, supabaseHealth] = await Promise.all([
    readCmsDatabase(),
    readAdminAuth(),
    getSupabaseHealthStatus(),
  ]);

  return (
    <AdminDashboardClient
      initialDb={db}
      initialAdminEmail={auth.email}
      initialUsingDefaultPassword={auth.usingDefaultPassword}
      supabaseHealth={supabaseHealth}
    />
  );
}
