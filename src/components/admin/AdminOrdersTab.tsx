"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import type { OrderLifecycleStatus, StoredOrder } from "@/lib/serverOrders";
import { formatINR } from "@/lib/format";

const ORDER_STATUSES: OrderLifecycleStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function AdminOrdersTab() {
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<StoredOrder | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmRefundId, setConfirmRefundId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUpdateOrder = async (
    orderId: string,
    patch: {
      orderStatus?: OrderLifecycleStatus;
      paymentStatus?: StoredOrder["paymentStatus"];
      trackingNumber?: string;
      adminNotes?: string;
    }
  ) => {
    setFeedback(null);
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (res.ok && json.order) {
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? json.order : o)));
      if (selectedOrder?.orderId === orderId) {
        setSelectedOrder(json.order);
      }
      setFeedback(`Order ${orderId} updated.`);
    }
  };

  const handleCancelOrRefund = async () => {
    if (!confirmRefundId) return;
    setFeedback(null);
    const res = await fetch(
      `/api/admin/orders/${encodeURIComponent(confirmRefundId)}/refund`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Admin cancellation / refund action" }),
      }
    );
    const json = await res.json();
    if (res.ok && json.order) {
      setOrders((prev) =>
        prev.map((o) => (o.orderId === confirmRefundId ? json.order : o))
      );
      if (selectedOrder?.orderId === confirmRefundId) {
        setSelectedOrder(json.order);
      }
      setFeedback(json.message || `Order ${confirmRefundId} updated.`);
    } else {
      setFeedback(json.error || "Refund / cancellation could not be completed.");
    }
    setConfirmRefundId(null);
  };

  const handleDeleteOrder = async () => {
    if (!confirmDeleteId) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(confirmDeleteId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.orderId !== confirmDeleteId));
      if (selectedOrder?.orderId === confirmDeleteId) {
        setSelectedOrder(null);
      }
      setFeedback(`Order ${confirmDeleteId} deleted.`);
    }
    setConfirmDeleteId(null);
  };

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.orderId.toLowerCase().includes(q) ||
      o.customer.fullName.toLowerCase().includes(q) ||
      o.customer.email.toLowerCase().includes(q) ||
      o.customer.phone.includes(q);
    const status = o.orderStatus || "pending";
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-brand-black">
            Order Management
          </h2>
          <p className="mt-1 text-xs text-brand-charcoal/80">
            Inspect customer orders, update fulfillment statuses, record tracking numbers, and
            handle cancellations or Razorpay refunds.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex h-10 items-center gap-2 border border-brand-black px-4 text-xs font-medium uppercase tracking-wider hover:bg-brand-black hover:text-brand-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Orders
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 border border-brand-lightgrey bg-brand-offwhite p-4 sm:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Order ID, customer name, email, phone..."
          className="h-10 border border-brand-lightgrey bg-brand-white px-3 text-sm sm:col-span-2"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 border border-brand-lightgrey bg-brand-white px-3 text-sm"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <div className="border border-brand-black bg-brand-offwhite px-4 py-3 text-xs text-brand-black">
          {feedback}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-brand-charcoal">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <div className="border border-brand-lightgrey bg-brand-offwhite p-12 text-center text-sm text-brand-charcoal">
          No orders found matching your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="divide-y divide-brand-lightgrey border border-brand-lightgrey bg-brand-white lg:col-span-6">
            {filtered.map((order) => {
              const isSelected = selectedOrder?.orderId === order.orderId;
              return (
                <button
                  key={order.orderId}
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className={`flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-brand-offwhite ${
                    isSelected ? "bg-brand-offwhite" : ""
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-brand-black">{order.orderId}</p>
                    <p className="text-xs text-brand-charcoal">
                      {order.customer.fullName} · {order.customer.city}
                    </p>
                    <p className="mt-1 text-[11px] text-brand-charcoal/70">
                      {new Date(order.createdAt).toLocaleString("en-IN")} ·{" "}
                      {order.paymentMethod.toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-brand-black">
                      {formatINR(order.totalAmount)}
                    </p>
                    <span className="mt-1 inline-block border border-brand-lightgrey bg-brand-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {order.orderStatus || "pending"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Order Detail */}
          <div className="border border-brand-lightgrey bg-brand-white p-6 lg:col-span-6">
            {!selectedOrder ? (
              <p className="py-16 text-center text-sm text-brand-charcoal/70">
                Select an order from the list to view full details and update its status.
              </p>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-lightgrey pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal/70">
                      Order Details
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-brand-black">
                      {selectedOrder.orderId}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedOrder.orderId)}
                    className="inline-flex items-center gap-1 border border-red-300 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                {/* Status, Payment Status & Tracking */}
                <div className="grid grid-cols-1 gap-3 border border-brand-lightgrey bg-brand-offwhite p-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider">
                      Order Status
                    </label>
                    <select
                      value={selectedOrder.orderStatus || "pending"}
                      onChange={(e) =>
                        handleUpdateOrder(selectedOrder.orderId, {
                          orderStatus: e.target.value as OrderLifecycleStatus,
                        })
                      }
                      className="h-9 w-full border border-brand-lightgrey bg-brand-white px-2.5 text-xs uppercase"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider">
                      Payment Status
                    </label>
                    <select
                      value={selectedOrder.paymentStatus}
                      onChange={(e) =>
                        handleUpdateOrder(selectedOrder.orderId, {
                          paymentStatus: e.target.value as StoredOrder["paymentStatus"],
                        })
                      }
                      className="h-9 w-full border border-brand-lightgrey bg-brand-white px-2.5 text-xs uppercase"
                    >
                      <option value="pending_cod">Pending COD</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider">
                      Tracking / Courier Reference
                    </label>
                    <input
                      type="text"
                      value={selectedOrder.trackingNumber || ""}
                      onChange={(e) =>
                        setSelectedOrder({
                          ...selectedOrder,
                          trackingNumber: e.target.value,
                        })
                      }
                      onBlur={(e) =>
                        handleUpdateOrder(selectedOrder.orderId, {
                          trackingNumber: e.target.value,
                        })
                      }
                      placeholder="Enter AWB / tracking ID"
                      className="h-9 w-full border border-brand-lightgrey bg-brand-white px-2.5 text-xs"
                    />
                  </div>
                </div>

                {/* Customer Info */}
                <div className="text-xs leading-relaxed text-brand-charcoal">
                  <p className="font-semibold uppercase tracking-wider text-brand-black">
                    Customer & Delivery Address
                  </p>
                  <p className="mt-1 font-medium text-brand-black">
                    {selectedOrder.customer.fullName}
                  </p>
                  <p>
                    {selectedOrder.customer.email} · {selectedOrder.customer.phone}
                  </p>
                  <p className="mt-1">
                    {selectedOrder.customer.addressLine1}
                    {selectedOrder.customer.addressLine2
                      ? `, ${selectedOrder.customer.addressLine2}`
                      : ""}
                    , {selectedOrder.customer.city}, {selectedOrder.customer.state} –{" "}
                    {selectedOrder.customer.pincode}
                  </p>
                </div>

                {/* Items */}
                <div className="border-t border-brand-lightgrey pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                    Purchased Items
                  </p>
                  <ul className="mt-2 divide-y divide-brand-lightgrey text-xs">
                    {selectedOrder.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between py-2">
                        <span>
                          {item.quantity} × {item.name}
                          {item.variantLabel ? ` (${item.variantLabel})` : ""}
                        </span>
                        <span className="font-medium text-brand-black">
                          {formatINR(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-between border-t border-brand-lightgrey pt-3 text-sm font-semibold text-brand-black">
                    <span>Total ({selectedOrder.paymentStatus})</span>
                    <span>{formatINR(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                {/* Notes & Cancel/Refund */}
                <div className="space-y-3 border-t border-brand-lightgrey pt-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider">
                      Admin Notes
                    </label>
                    <textarea
                      rows={2}
                      value={selectedOrder.adminNotes || ""}
                      onChange={(e) =>
                        setSelectedOrder({ ...selectedOrder, adminNotes: e.target.value })
                      }
                      onBlur={(e) =>
                        handleUpdateOrder(selectedOrder.orderId, {
                          adminNotes: e.target.value,
                        })
                      }
                      placeholder="Internal order notes..."
                      className="w-full border border-brand-lightgrey p-2.5 text-xs"
                    />
                  </div>

                  {selectedOrder.orderStatus !== "cancelled" &&
                    selectedOrder.orderStatus !== "refunded" && (
                      <button
                        type="button"
                        onClick={() => setConfirmRefundId(selectedOrder.orderId)}
                        className="inline-flex h-9 items-center gap-2 border border-amber-400 bg-amber-50 px-4 text-xs font-medium uppercase tracking-wider text-amber-900 hover:bg-amber-100"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {selectedOrder.paymentMethod === "razorpay" &&
                        selectedOrder.paymentStatus === "paid"
                          ? "Cancel & Issue Razorpay Refund"
                          : "Cancel Order"}
                      </button>
                    )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cancel / Refund Confirmation Modal */}
      {confirmRefundId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Confirm Cancellation / Refund</h3>
            <p className="mt-2 text-xs leading-relaxed text-brand-charcoal">
              Proceed with cancelling order <strong>{confirmRefundId}</strong>? If paid online via
              Razorpay with gateway keys configured, this will attempt a Razorpay refund.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmRefundId(null)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleCancelOrRefund}
                className="h-9 bg-amber-700 px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Confirm Permanent Order Deletion</h3>
            <p className="mt-2 text-xs leading-relaxed text-brand-charcoal">
              Are you sure you want to permanently delete order{" "}
              <strong>{confirmDeleteId}</strong>? This action cannot be undone unless restored
              from a backup.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteOrder}
                className="h-9 bg-red-700 px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
