import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getCmsProductById, getCmsVariantPrice, getPublishedSiteData } from "@/lib/cmsStore";
import { upsertCustomer } from "@/lib/customerStore";
import { calculateShipping } from "@/lib/format";
import { getDataDir } from "@/lib/dataDir";
import {
  assertPersistentStorageReady,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabaseAdmin";

export interface CartOrderItemInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface VerifiedOrderItem {
  productId: string;
  name: string;
  variantId?: string;
  variantLabel?: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CustomerShippingInput {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type OrderLifecycleStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export interface StoredOrder {
  orderId: string;
  createdAt: string;
  updatedAt?: string;
  paymentMethod: "razorpay" | "cod";
  paymentStatus: "paid" | "pending_cod" | "failed" | "refunded";
  orderStatus?: OrderLifecycleStatus;
  adminNotes?: string;
  trackingNumber?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpayRefundId?: string;
  customer: CustomerShippingInput;
  items: VerifiedOrderItem[];
  subtotal: number;
  shippingCharges: number;
  totalAmount: number;
  currency: "INR";
}

const DATA_DIR = getDataDir();
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function mapRowToOrder(row: Record<string, unknown>): StoredOrder {
  const paymentStatus = row.payment_status as StoredOrder["paymentStatus"];
  return {
    orderId: String(row.order_id),
    createdAt: String(row.created_at),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
    paymentMethod: row.payment_method as StoredOrder["paymentMethod"],
    paymentStatus,
    orderStatus:
      (row.order_status as OrderLifecycleStatus) ||
      (paymentStatus === "paid" ? "confirmed" : "pending"),
    adminNotes: row.admin_notes ? String(row.admin_notes) : undefined,
    trackingNumber: row.tracking_number ? String(row.tracking_number) : undefined,
    razorpayOrderId: row.razorpay_order_id ? String(row.razorpay_order_id) : undefined,
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : undefined,
    razorpayRefundId: row.razorpay_refund_id ? String(row.razorpay_refund_id) : undefined,
    customer: row.customer as CustomerShippingInput,
    items: (row.items as VerifiedOrderItem[]) || [],
    subtotal: Number(row.subtotal),
    shippingCharges: Number(row.shipping_charges),
    totalAmount: Number(row.total_amount),
    currency: "INR",
  };
}

function mapOrderToRow(order: StoredOrder) {
  return {
    order_id: order.orderId,
    created_at: order.createdAt,
    updated_at: order.updatedAt || new Date().toISOString(),
    payment_method: order.paymentMethod,
    payment_status: order.paymentStatus,
    order_status:
      order.orderStatus || (order.paymentStatus === "paid" ? "confirmed" : "pending"),
    subtotal: order.subtotal,
    shipping_charges: order.shippingCharges,
    total_amount: order.totalAmount,
    currency: order.currency,
    customer_email: order.customer.email.toLowerCase(),
    customer: order.customer,
    items: order.items,
    tracking_number: order.trackingNumber || null,
    admin_notes: order.adminNotes || null,
    razorpay_order_id: order.razorpayOrderId || null,
    razorpay_payment_id: order.razorpayPaymentId || null,
    razorpay_refund_id: order.razorpayRefundId || null,
  };
}

export async function readOrders(): Promise<StoredOrder[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        throw new Error(`Supabase orders read error: ${error.message}`);
      }
      return (data || []).map((r) => mapRowToOrder(r as Record<string, unknown>));
    } catch (err) {
      console.error("[serverOrders] Falling back to local orders:", err);
    }
  }

  try {
    ensureDataDir();
    if (!fs.existsSync(ORDERS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((o: StoredOrder) => ({
          ...o,
          orderStatus: o.orderStatus || (o.paymentStatus === "paid" ? "confirmed" : "pending"),
        }))
      : [];
  } catch {
    return [];
  }
}

export async function writeOrders(orders: StoredOrder[]): Promise<void> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("orders").delete().neq("order_id", "");
    if (orders.length > 0) {
      const { error } = await supabase
        .from("orders")
        .upsert(orders.map(mapOrderToRow), { onConflict: "order_id" });
      if (error) {
        throw new Error(`Supabase orders write error: ${error.message}`);
      }
    }
    return;
  }

  ensureDataDir();
  const tmp = `${ORDERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2), "utf8");
  fs.renameSync(tmp, ORDERS_FILE);
}

export async function saveOrder(order: StoredOrder): Promise<void> {
  assertPersistentStorageReady();
  const normalizedOrder: StoredOrder = {
    ...order,
    orderStatus:
      order.orderStatus || (order.paymentStatus === "paid" ? "confirmed" : "pending"),
    updatedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("orders")
      .upsert(mapOrderToRow(normalizedOrder), { onConflict: "order_id" });
    if (error) {
      throw new Error(`Supabase order save error: ${error.message}`);
    }
  } else {
    ensureDataDir();
    const orders = await readOrders();
    const existingIdx = orders.findIndex((o) => o.orderId === normalizedOrder.orderId);
    if (existingIdx >= 0) {
      orders[existingIdx] = normalizedOrder;
    } else {
      orders.unshift(normalizedOrder);
    }
    await writeOrders(orders);
  }

  // Sync customer directory automatically
  await upsertCustomer({
    fullName: normalizedOrder.customer.fullName,
    email: normalizedOrder.customer.email,
    phone: normalizedOrder.customer.phone,
    addressLine1: normalizedOrder.customer.addressLine1,
    addressLine2: normalizedOrder.customer.addressLine2,
    city: normalizedOrder.customer.city,
    state: normalizedOrder.customer.state,
    pincode: normalizedOrder.customer.pincode,
  });
}

export async function findOrderById(orderId: string): Promise<StoredOrder | undefined> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle();
    if (error || !data) return undefined;
    return mapRowToOrder(data as Record<string, unknown>);
  }

  const orders = await readOrders();
  return orders.find((o) => o.orderId === orderId);
}

export async function updateOrderAdmin(
  orderId: string,
  updates: {
    orderStatus?: OrderLifecycleStatus;
    paymentStatus?: StoredOrder["paymentStatus"];
    adminNotes?: string;
    trackingNumber?: string;
    razorpayRefundId?: string;
  }
): Promise<StoredOrder | null> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const existing = await findOrderById(orderId);
    if (!existing) return null;
    const merged: StoredOrder = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("orders")
      .update(mapOrderToRow(merged))
      .eq("order_id", orderId);
    if (error) {
      throw new Error(`Supabase order update error: ${error.message}`);
    }
    return merged;
  }

  const orders = await readOrders();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx < 0) return null;

  orders[idx] = {
    ...orders[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await writeOrders(orders);
  return orders[idx];
}

export async function deleteOrderById(orderId: string): Promise<boolean> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("orders")
      .delete()
      .eq("order_id", orderId)
      .select("order_id");
    return Boolean(data && data.length > 0);
  }

  const orders = await readOrders();
  const next = orders.filter((o) => o.orderId !== orderId);
  if (next.length === orders.length) return false;
  await writeOrders(next);
  return true;
}

/**
 * Computes authoritative item prices, subtotal, shipping, and total
 * strictly from live published CMS catalogue data (never trusts client prices).
 */
export async function computeVerifiedOrderTotals(items: CartOrderItemInput[]) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const liveData = await getPublishedSiteData();

  const verifiedItems: VerifiedOrderItem[] = items.map((input) => {
    const product = getCmsProductById(liveData, input.productId);
    if (!product) {
      throw new Error(`Unknown product ID: ${input.productId}`);
    }

    if (product.availability !== "available") {
      throw new Error(
        `${product.name} is currently ${product.availability.replace(/_/g, " ")}.`
      );
    }

    const qty = Math.floor(Number(input.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 500) {
      throw new Error(`Invalid quantity for ${product.name}`);
    }

    let variantLabel: string | undefined;
    let resolvedVariantId: string | undefined;
    if (product.variants && product.variants.length > 0) {
      const matched = input.variantId
        ? product.variants.find((v) => v.id === input.variantId)
        : product.variants[0];
      if (!matched) {
        throw new Error(`Invalid variant "${input.variantId}" for ${product.name}`);
      }
      resolvedVariantId = matched.id;
      variantLabel = matched.label;
    }

    const unitPrice = getCmsVariantPrice(product, resolvedVariantId);
    const lineTotal = Number((unitPrice * qty).toFixed(2));

    return {
      productId: product.id,
      name: product.name,
      variantId: resolvedVariantId,
      variantLabel,
      image: product.image,
      unitPrice,
      quantity: qty,
      lineTotal,
    };
  });

  const subtotal = Number(
    verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const shippingCharges = calculateShipping(
    subtotal,
    liveData.settings.standardShippingRate,
    liveData.settings.freeShippingThreshold
  );
  const totalAmount = Number((subtotal + shippingCharges).toFixed(2));

  return {
    items: verifiedItems,
    subtotal,
    shippingCharges,
    totalAmount,
  };
}

export function generateOrderId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `AS-${datePart}-${randPart}`;
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  keySecret: string
): boolean {
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(payload)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(razorpaySignature, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
