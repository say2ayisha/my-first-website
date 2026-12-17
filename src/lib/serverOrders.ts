import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getCmsProductById, getCmsVariantPrice, getPublishedSiteData } from "@/lib/cmsStore";
import { upsertCustomer } from "@/lib/customerStore";
import { calculateShipping } from "@/lib/format";
import { getDataDir } from "@/lib/dataDir";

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

export function readOrders(): StoredOrder[] {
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

export function writeOrders(orders: StoredOrder[]): void {
  ensureDataDir();
  const tmp = `${ORDERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2), "utf8");
  fs.renameSync(tmp, ORDERS_FILE);
}

export function saveOrder(order: StoredOrder): void {
  ensureDataDir();
  const normalizedOrder: StoredOrder = {
    ...order,
    orderStatus:
      order.orderStatus || (order.paymentStatus === "paid" ? "confirmed" : "pending"),
    updatedAt: new Date().toISOString(),
  };

  const orders = readOrders();
  const existingIdx = orders.findIndex((o) => o.orderId === normalizedOrder.orderId);
  if (existingIdx >= 0) {
    orders[existingIdx] = normalizedOrder;
  } else {
    orders.unshift(normalizedOrder);
  }
  writeOrders(orders);

  // Sync customer directory automatically
  upsertCustomer({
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

export function findOrderById(orderId: string): StoredOrder | undefined {
  const orders = readOrders();
  return orders.find((o) => o.orderId === orderId);
}

export function updateOrderAdmin(
  orderId: string,
  updates: {
    orderStatus?: OrderLifecycleStatus;
    paymentStatus?: StoredOrder["paymentStatus"];
    adminNotes?: string;
    trackingNumber?: string;
    razorpayRefundId?: string;
  }
): StoredOrder | null {
  const orders = readOrders();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx < 0) return null;

  orders[idx] = {
    ...orders[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeOrders(orders);
  return orders[idx];
}

export function deleteOrderById(orderId: string): boolean {
  const orders = readOrders();
  const next = orders.filter((o) => o.orderId !== orderId);
  if (next.length === orders.length) return false;
  writeOrders(next);
  return true;
}

/**
 * Computes authoritative item prices, subtotal, shipping, and total
 * strictly from live published CMS catalogue data (never trusts client prices).
 */
export function computeVerifiedOrderTotals(items: CartOrderItemInput[]) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const liveData = getPublishedSiteData();

  const verifiedItems: VerifiedOrderItem[] = items.map((input) => {
    const product = getCmsProductById(liveData, input.productId);
    if (!product) {
      throw new Error(`Unknown product ID: ${input.productId}`);
    }

    if (product.availability !== "available") {
      throw new Error(`${product.name} is currently ${product.availability.replace(/_/g, " ")}.`);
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
