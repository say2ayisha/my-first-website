"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Check,
  Database,
  Eye,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Save,
  ShoppingBag,
  Undo2,
  Users,
} from "lucide-react";
import { CmsDatabaseFile, SiteCmsData } from "@/lib/cmsTypes";
import { useStorefront } from "@/context/StorefrontContext";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminCompanyTab } from "@/components/admin/AdminCompanyTab";
import { AdminContentTab } from "@/components/admin/AdminContentTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import { AdminCustomersTab } from "@/components/admin/AdminCustomersTab";
import { AdminInboxTab } from "@/components/admin/AdminInboxTab";
import { AdminBackupSecurityTab } from "@/components/admin/AdminBackupSecurityTab";

type AdminTabId =
  | "overview"
  | "products"
  | "company"
  | "content"
  | "orders"
  | "customers"
  | "inbox"
  | "backup";

interface AdminDashboardClientProps {
  initialDb: CmsDatabaseFile;
  initialAdminEmail: string;
  initialUsingDefaultPassword: boolean;
  supabaseHealth: {
    configured: boolean;
    connected: boolean;
    message: string;
  };
}

export function AdminDashboardClient({
  initialDb,
  initialAdminEmail,
  initialUsingDefaultPassword,
  supabaseHealth,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { refreshStorefront } = useStorefront();

  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [draft, setDraft] = useState<SiteCmsData>(initialDb.draft);
  const [publishedAt, setPublishedAt] = useState<string>(initialDb.publishedAt);
  const [hasUnpublished, setHasUnpublished] = useState<boolean>(
    initialDb.hasUnpublishedChanges
  );
  const [dirtyLocal, setDirtyLocal] = useState(false);

  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(
    initialUsingDefaultPassword
  );

  const [unreadChats, setUnreadChats] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [customersCount, setCustomersCount] = useState(0);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [liveAlert, setLiveAlert] = useState<string | null>(null);

  const prevUnreadRef = React.useRef<number | null>(null);
  const prevOrdersRef = React.useRef<number | null>(null);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifEnabled(window.Notification.permission === "granted");
    }
  }, []);

  const requestDesktopNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await window.Notification.requestPermission();
    setNotifEnabled(perm === "granted");
  };

  const loadSummaryMetrics = async () => {
    try {
      const [ordRes, custRes, chatRes] = await Promise.all([
        fetch("/api/admin/orders", { cache: "no-store" }),
        fetch("/api/admin/customers", { cache: "no-store" }),
        fetch("/api/admin/chats", { cache: "no-store" }),
      ]);
      if (ordRes.ok) {
        const j = await ordRes.json();
        const nextOrders = (j.orders || []).length;
        if (prevOrdersRef.current !== null && nextOrders > prevOrdersRef.current) {
          const msg = "New customer order received!";
          setLiveAlert(msg);
          if (typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") {
            new window.Notification("New Order", { body: msg });
          }
        }
        prevOrdersRef.current = nextOrders;
        setOrdersCount(nextOrders);
      }
      if (custRes.ok) {
        const j = await custRes.json();
        setCustomersCount((j.customers || []).length);
      }
      if (chatRes.ok) {
        const j = await chatRes.json();
        const threads = j.threads || [];
        const nextUnread = threads.filter(
          (t: { unreadByAdmin?: boolean }) => t.unreadByAdmin
        ).length;
        if (prevUnreadRef.current !== null && nextUnread > prevUnreadRef.current) {
          const msg = "New customer chat or enquiry arrived!";
          setLiveAlert(msg);
          if (typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") {
            new window.Notification("New Customer Enquiry", { body: msg });
          }
        }
        prevUnreadRef.current = nextUnread;
        setUnreadChats(nextUnread);
      }
    } catch {
      // Ignore polling error
    }
  };

  useEffect(() => {
    loadSummaryMetrics();
    const timer = setInterval(loadSummaryMetrics, 15000);
    return () => clearInterval(timer);
  }, []);

  const updateDraft = (next: SiteCmsData) => {
    setDraft(next);
    setDirtyLocal(true);
    setHasUnpublished(true);
  };

  const persistDraftPayload = async (
    payload: SiteCmsData,
    customSuccessText?: string
  ): Promise<boolean> => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: payload }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save draft failed.");
      setDraft(json.draft);
      setHasUnpublished(json.hasUnpublishedChanges);
      setDirtyLocal(false);
      setStatusMessage({
        type: "success",
        text:
          customSuccessText ||
          "Draft saved permanently. Preview your changes or Publish Live when ready.",
      });
      return true;
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save draft.",
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    return persistDraftPayload(draft);
  };

  const handlePreviewDraft = async () => {
    const saved = await handleSaveDraft();
    if (!saved) return;
    await fetch("/api/admin/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: true }),
    });
    await refreshStorefront();
    router.push("/");
    router.refresh();
  };

  const handlePublishLive = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/cms/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Publish failed.");
      setDraft(json.draft);
      setPublishedAt(json.publishedAt);
      setHasUnpublished(false);
      setDirtyLocal(false);
      await refreshStorefront();
      router.refresh();
      setStatusMessage({
        type: "success",
        text: "All changes are saved and published to the live website.",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Publish failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardDraft = async () => {
    setConfirmDiscardOpen(false);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to discard draft.");
      setDraft(json.draft);
      setHasUnpublished(false);
      setDirtyLocal(false);
      setStatusMessage({
        type: "info",
        text: "Unpublished draft changes discarded.",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to discard draft.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.assign("/admin/login");
  };

  const reloadFromServer = async () => {
    const res = await fetch("/api/admin/cms", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as CmsDatabaseFile;
      setDraft(json.draft);
      setPublishedAt(json.publishedAt);
      setHasUnpublished(json.hasUnpublishedChanges);
      setDirtyLocal(false);
      await refreshStorefront();
      await loadSummaryMetrics();
      router.refresh();
    }
  };

  const NAV_ITEMS: {
    id: AdminTabId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: "products",
      label: "Products",
      icon: <Package className="h-4 w-4" />,
      badge: draft.products.length,
    },
    { id: "company", label: "Company & Settings", icon: <Building2 className="h-4 w-4" /> },
    { id: "content", label: "Website Content", icon: <FileText className="h-4 w-4" /> },
    {
      id: "orders",
      label: "Orders",
      icon: <ShoppingBag className="h-4 w-4" />,
      badge: ordersCount,
    },
    {
      id: "customers",
      label: "Customers",
      icon: <Users className="h-4 w-4" />,
      badge: customersCount,
    },
    {
      id: "inbox",
      label: "Chat & Enquiries",
      icon: <MessageSquare className="h-4 w-4" />,
      badge: unreadChats > 0 ? unreadChats : undefined,
    },
    { id: "backup", label: "Backups & Security", icon: <Database className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-brand-offwhite text-brand-black">
      {/* Top Admin Control Bar */}
      <header className="sticky top-0 z-40 border-b border-brand-lightgrey bg-brand-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-brand-black text-xs font-semibold tracking-widest text-brand-white">
              {draft.company.brandShortMark}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg font-semibold tracking-wide sm:text-xl">
                  {draft.company.brandName} Admin
                </h1>
                <span
                  className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    hasUnpublished || dirtyLocal
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-emerald-300 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {hasUnpublished || dirtyLocal ? "Unpublished Draft" : "Live Published"}
                </span>
              </div>
              <p className="text-[11px] text-brand-charcoal/70">
                Signed in as {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(hasUnpublished || dirtyLocal) && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmDiscardOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 border border-brand-lightgrey px-3 text-[11px] font-medium uppercase tracking-wider text-brand-charcoal hover:border-brand-black"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Discard Draft
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveDraft}
              className="inline-flex h-9 items-center gap-1.5 border border-brand-black bg-brand-white px-3.5 text-[11px] font-medium uppercase tracking-wider text-brand-black hover:bg-brand-offwhite disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handlePreviewDraft}
              className="inline-flex h-9 items-center gap-1.5 border border-brand-black bg-brand-white px-3.5 text-[11px] font-medium uppercase tracking-wider text-brand-black hover:bg-brand-offwhite disabled:opacity-60"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handlePublishLive}
              className="inline-flex h-9 items-center gap-1.5 bg-brand-black px-4 text-[11px] font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              Publish Live
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="inline-flex h-9 items-center gap-1.5 border border-brand-lightgrey px-3 text-[11px] font-medium uppercase tracking-wider text-brand-charcoal hover:border-brand-black"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {!supabaseHealth.connected && (
          <div className="border-t border-red-300 bg-red-50 px-4 py-2 text-center text-xs font-medium text-red-900">
            Database Alert: {supabaseHealth.message}
          </div>
        )}
        {statusMessage && (
          <div
            role="status"
            className={`border-t px-4 py-2 text-center text-xs font-medium ${
              statusMessage.type === "error"
                ? "border-red-300 bg-red-50 text-red-900"
                : statusMessage.type === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-brand-lightgrey bg-brand-offwhite text-brand-black"
            }`}
          >
            {statusMessage.text}
          </div>
        )}
        {liveAlert && (
          <div className="flex items-center justify-center gap-3 border-t border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-900">
            <Bell className="h-3.5 w-3.5" />
            <span>{liveAlert}</span>
            <button
              type="button"
              onClick={() => {
                setLiveAlert(null);
                setActiveTab(liveAlert.includes("Order") ? "orders" : "inbox");
              }}
              className="underline"
            >
              View Now
            </button>
          </div>
        )}
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex gap-2 overflow-x-auto border border-brand-lightgrey bg-brand-white p-2 lg:flex-col"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-medium uppercase tracking-wider transition-colors ${
                    active
                      ? "bg-brand-black text-brand-white"
                      : "text-brand-charcoal hover:bg-brand-offwhite hover:text-brand-black"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-brand-white/20 text-brand-white"
                          : "bg-brand-offwhite text-brand-black"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl font-medium text-brand-black">
                    Store Control Overview
                  </h2>
                  <p className="mt-1 text-xs text-brand-charcoal/80">
                    Last published: {new Date(publishedAt).toLocaleString("en-IN")}
                  </p>
                </div>

                {!notifEnabled && (
                  <button
                    type="button"
                    onClick={requestDesktopNotifications}
                    className="inline-flex h-9 items-center gap-2 border border-brand-black bg-brand-white px-4 text-xs font-medium uppercase tracking-wider hover:bg-brand-offwhite"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    Enable New Enquiry Alerts
                  </button>
                )}
              </div>

              <div
                className={`border px-4 py-3 text-xs ${
                  supabaseHealth.connected
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                }`}
              >
                <strong>Database Status:</strong> {supabaseHealth.message}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("products")}
                  className="border border-brand-lightgrey bg-brand-white p-5 text-left hover:border-brand-black"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-charcoal/70">
                    Products
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-brand-black">
                    {draft.products.length}
                  </p>
                  <p className="mt-1 text-xs text-brand-charcoal">Manage catalogue & prices →</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="border border-brand-lightgrey bg-brand-white p-5 text-left hover:border-brand-black"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-charcoal/70">
                    Orders
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-brand-black">
                    {ordersCount}
                  </p>
                  <p className="mt-1 text-xs text-brand-charcoal">Process & update orders →</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("customers")}
                  className="border border-brand-lightgrey bg-brand-white p-5 text-left hover:border-brand-black"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-charcoal/70">
                    Customers
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-brand-black">
                    {customersCount}
                  </p>
                  <p className="mt-1 text-xs text-brand-charcoal">View customer records →</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("inbox")}
                  className="border border-brand-lightgrey bg-brand-white p-5 text-left hover:border-brand-black"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-charcoal/70">
                    Unread Enquiries
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-brand-black">
                    {unreadChats}
                  </p>
                  <p className="mt-1 text-xs text-brand-charcoal">Reply to customers →</p>
                </button>
              </div>

              <div className="border border-brand-lightgrey bg-brand-white p-6">
                <h3 className="font-serif text-xl font-medium text-brand-black">
                  How Draft, Preview & Publish Works
                </h3>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-brand-charcoal">
                  <li>
                    Make edits across <strong>Products</strong>,{" "}
                    <strong>Company & Settings</strong>, or <strong>Website Content</strong>.
                  </li>
                  <li>
                    Click <strong>Save Draft</strong> to store unfinished changes safely without
                    affecting public visitors.
                  </li>
                  <li>
                    Click <strong>Preview Draft</strong> to view the live storefront with your
                    draft changes before going live.
                  </li>
                  <li>
                    Click <strong>Publish Live</strong> to update the public website, cart prices,
                    and checkout immediately.
                  </li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <AdminProductsTab
              products={draft.products}
              collections={draft.collections}
              onChangeProducts={(nextProducts) => {
                const nextDraft = { ...draft, products: nextProducts };
                updateDraft(nextDraft);
                void persistDraftPayload(
                  nextDraft,
                  "Product changes saved to draft. Click Publish Live to update the customer storefront."
                );
              }}
            />
          )}

          {activeTab === "company" && (
            <AdminCompanyTab
              company={draft.company}
              settings={draft.settings}
              onChangeCompany={(nextCompany) =>
                updateDraft({ ...draft, company: nextCompany })
              }
              onChangeSettings={(nextSettings) =>
                updateDraft({ ...draft, settings: nextSettings })
              }
            />
          )}

          {activeTab === "content" && (
            <AdminContentTab draft={draft} onChangeDraft={updateDraft} />
          )}

          {activeTab === "orders" && <AdminOrdersTab />}

          {activeTab === "customers" && <AdminCustomersTab />}

          {activeTab === "inbox" && (
            <AdminInboxTab onUnreadCountChange={setUnreadChats} />
          )}

          {activeTab === "backup" && (
            <AdminBackupSecurityTab
              adminEmail={adminEmail}
              usingDefaultPassword={usingDefaultPassword}
              onRestoredData={reloadFromServer}
              onCredentialsUpdated={(email) => {
                setAdminEmail(email);
                setUsingDefaultPassword(false);
              }}
            />
          )}
        </main>
      </div>

      {/* Discard Draft Confirmation Modal */}
      {confirmDiscardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Discard Unpublished Draft?</h3>
            <p className="mt-2 text-xs text-brand-charcoal">
              This will revert your draft back to the currently published live website version.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDiscardOpen(false)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="h-9 bg-red-700 px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Discard Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
