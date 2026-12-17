"use client";

import React, { useEffect, useState } from "react";
import { Edit2, Plus, RefreshCw, Trash2, X } from "lucide-react";
import type { CustomerRecord } from "@/lib/customerStore";
import type { StoredOrder } from "@/lib/serverOrders";
import type { ChatThread } from "@/lib/chatStore";
import { formatINR } from "@/lib/format";

interface EnrichedCustomer extends CustomerRecord {
  orderCount: number;
  totalSpent: number;
  orders: StoredOrder[];
  enquiriesCount: number;
  enquiries: ChatThread[];
}

export function AdminCustomersTab() {
  const [customers, setCustomers] = useState<EnrichedCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EnrichedCustomer | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [noteMessage, setNoteMessage] = useState<string | null>(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [customerForm, setCustomerForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [formError, setFormError] = useState<string | null>(null);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/customers", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const list = (json.customers || []) as EnrichedCustomer[];
        setCustomers(list);
        if (selected) {
          const refreshed = list.find((c) => c.id === selected.id) || null;
          setSelected(refreshed);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAddModal = () => {
    setEditingCustomerId(null);
    setFormError(null);
    setCustomerForm({
      fullName: "",
      email: "",
      phone: "",
      addressLine1: "",
      city: "",
      state: "",
      pincode: "",
    });
    setFormModalOpen(true);
  };

  const openEditModal = (c: EnrichedCustomer) => {
    setEditingCustomerId(c.id);
    setFormError(null);
    setCustomerForm({
      fullName: c.fullName,
      email: c.email,
      phone: c.phone,
      addressLine1: c.addressLine1,
      city: c.city,
      state: c.state,
      pincode: c.pincode,
    });
    setFormModalOpen(true);
  };

  const handleSaveCustomerForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerForm.fullName.trim().length < 2) {
      setFormError("Please enter a valid customer name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerForm.email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }

    const res = editingCustomerId
      ? await fetch(`/api/admin/customers/${encodeURIComponent(editingCustomerId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(customerForm),
        })
      : await fetch("/api/admin/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(customerForm),
        });

    const json = await res.json();
    if (!res.ok) {
      setFormError(json.error || "Could not save customer.");
      return;
    }

    setFormModalOpen(false);
    await loadCustomers();
  };

  const handleSaveNotes = async (customerId: string, notes: string) => {
    const res = await fetch(`/api/admin/customers/${encodeURIComponent(customerId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    if (res.ok) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === customerId ? { ...c, notes } : c))
      );
      setNoteMessage("Customer notes saved.");
      setTimeout(() => setNoteMessage(null), 2000);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!confirmDeleteId) return;
    const res = await fetch(`/api/admin/customers/${encodeURIComponent(confirmDeleteId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCustomers((prev) => prev.filter((c) => c.id !== confirmDeleteId));
      if (selected?.id === confirmDeleteId) setSelected(null);
    }
    setConfirmDeleteId(null);
  };

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-brand-black">
            Customer Management
          </h2>
          <p className="mt-1 text-xs text-brand-charcoal/80">
            View and manage customer records, contact information, order history, and support
            enquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex h-10 items-center gap-2 bg-brand-black px-4 text-xs font-medium uppercase tracking-wider text-brand-white hover:bg-brand-charcoal"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Customer
          </button>
          <button
            type="button"
            onClick={loadCustomers}
            className="inline-flex h-10 items-center gap-2 border border-brand-black px-4 text-xs font-medium uppercase tracking-wider hover:bg-brand-black hover:text-brand-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      <div className="border border-brand-lightgrey bg-brand-offwhite p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email, phone, or city..."
          className="h-10 w-full max-w-md border border-brand-lightgrey bg-brand-white px-3 text-sm"
        />
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-brand-charcoal">Loading customers...</p>
      ) : filtered.length === 0 ? (
        <div className="border border-brand-lightgrey bg-brand-offwhite p-12 text-center text-sm text-brand-charcoal">
          No customer records yet. Customer records are created automatically from orders and
          enquiries, or can be added manually above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="divide-y divide-brand-lightgrey border border-brand-lightgrey bg-brand-white lg:col-span-5">
            {filtered.map((customer) => (
              <button
                key={customer.id}
                type="button"
                onClick={() => setSelected(customer)}
                className={`flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-brand-offwhite ${
                  selected?.id === customer.id ? "bg-brand-offwhite" : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-black">
                    {customer.fullName}
                  </p>
                  <p className="truncate text-xs text-brand-charcoal">{customer.email}</p>
                  <p className="text-[11px] text-brand-charcoal/70">
                    {customer.phone || "No phone"} · {customer.city || "India"}
                  </p>
                </div>
                <div className="shrink-0 text-right text-xs">
                  <p className="font-semibold text-brand-black">
                    {formatINR(customer.totalSpent)}
                  </p>
                  <p className="text-[11px] text-brand-charcoal/75">
                    {customer.orderCount} orders · {customer.enquiriesCount} chats
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="border border-brand-lightgrey bg-brand-white p-6 lg:col-span-7">
            {!selected ? (
              <p className="py-16 text-center text-sm text-brand-charcoal/70">
                Select a customer to view their profile, order history, and enquiries.
              </p>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-lightgrey pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal/70">
                      Customer ID: {selected.id}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-brand-black">
                      {selected.fullName}
                    </h3>
                    <p className="text-xs text-brand-charcoal">
                      {selected.email} · {selected.phone || "—"}
                    </p>
                    {selected.addressLine1 && (
                      <p className="mt-1 text-xs text-brand-charcoal/80">
                        {selected.addressLine1}, {selected.city}, {selected.state}{" "}
                        {selected.pincode}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(selected)}
                      className="inline-flex items-center gap-1 border border-brand-black px-3 py-1.5 text-xs hover:bg-brand-black hover:text-brand-white"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      className="inline-flex items-center gap-1 border border-red-300 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider">
                      Customer Notes
                    </label>
                    {noteMessage && (
                      <span className="text-xs text-emerald-700">{noteMessage}</span>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={selected.notes}
                    onChange={(e) => setSelected({ ...selected, notes: e.target.value })}
                    onBlur={(e) => handleSaveNotes(selected.id, e.target.value)}
                    placeholder="Add contractor preferences, project notes..."
                    className="mt-1.5 w-full border border-brand-lightgrey p-2.5 text-xs"
                  />
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                    Order History ({selected.orders.length})
                  </h4>
                  {selected.orders.length === 0 ? (
                    <p className="mt-2 text-xs text-brand-charcoal/70">No orders placed yet.</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-brand-lightgrey border border-brand-lightgrey text-xs">
                      {selected.orders.map((ord) => (
                        <li
                          key={ord.orderId}
                          className="flex items-center justify-between p-3"
                        >
                          <div>
                            <p className="font-semibold text-brand-black">{ord.orderId}</p>
                            <p className="text-brand-charcoal/75">
                              {new Date(ord.createdAt).toLocaleDateString("en-IN")} ·{" "}
                              {ord.orderStatus || "pending"}
                            </p>
                          </div>
                          <span className="font-semibold text-brand-black">
                            {formatINR(ord.totalAmount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-black">
                    Enquiries & Chat Threads ({selected.enquiries.length})
                  </h4>
                  {selected.enquiries.length === 0 ? (
                    <p className="mt-2 text-xs text-brand-charcoal/70">No enquiries recorded.</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-brand-lightgrey border border-brand-lightgrey text-xs">
                      {selected.enquiries.map((enq) => (
                        <li key={enq.threadId} className="p-3">
                          <div className="flex justify-between">
                            <span className="font-semibold text-brand-black">
                              {enq.subject}
                            </span>
                            <span className="uppercase">{enq.status}</span>
                          </div>
                          <p className="mt-1 text-brand-charcoal/80">
                            {enq.messages[enq.messages.length - 1]?.text}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg border border-brand-black bg-brand-white p-6">
            <div className="flex items-center justify-between border-b border-brand-lightgrey pb-3">
              <h3 className="font-serif text-xl font-medium">
                {editingCustomerId ? "Edit Customer Record" : "Add Customer"}
              </h3>
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="p-1 text-brand-charcoal hover:text-brand-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerForm} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerForm.fullName}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, fullName: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerForm.email}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, email: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={customerForm.phone}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, phone: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    value={customerForm.pincode}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, pincode: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={customerForm.addressLine1}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, addressLine1: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    City
                  </label>
                  <input
                    type="text"
                    value={customerForm.city}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, city: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
                    State
                  </label>
                  <input
                    type="text"
                    value={customerForm.state}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, state: e.target.value })
                    }
                    className="h-9 w-full border border-brand-lightgrey px-3 text-xs"
                  />
                </div>
              </div>

              {formError && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="h-9 border border-brand-lightgrey px-4 text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 bg-brand-black px-5 text-xs font-medium uppercase tracking-wider text-brand-white"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-brand-black bg-brand-white p-6">
            <h3 className="font-serif text-xl font-medium">Confirm Customer Deletion</h3>
            <p className="mt-2 text-xs text-brand-charcoal">
              Remove this customer record from the directory? Existing order history files remain
              preserved.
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
                onClick={handleDeleteCustomer}
                className="h-9 bg-red-700 px-4 text-xs font-medium uppercase tracking-wider text-white"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
