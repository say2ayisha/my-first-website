import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getDataDir } from "@/lib/dataDir";

export interface CustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = getDataDir();
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readCustomers(): CustomerRecord[] {
  ensureDir();
  if (!fs.existsSync(CUSTOMERS_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(CUSTOMERS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCustomers(customers: CustomerRecord[]): void {
  ensureDir();
  const tmp = `${CUSTOMERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(customers, null, 2), "utf8");
  fs.renameSync(tmp, CUSTOMERS_FILE);
}

export function upsertCustomer(input: {
  fullName: string;
  email: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
}): CustomerRecord {
  const customers = readCustomers();
  const normalizedEmail = input.email.trim().toLowerCase();
  const now = new Date().toISOString();

  const existingIdx = customers.findIndex(
    (c) => c.email.toLowerCase() === normalizedEmail
  );

  if (existingIdx >= 0) {
    const existing = customers[existingIdx];
    const updated: CustomerRecord = {
      ...existing,
      fullName: input.fullName.trim() || existing.fullName,
      phone: input.phone?.trim() || existing.phone,
      addressLine1: input.addressLine1?.trim() || existing.addressLine1,
      addressLine2: input.addressLine2?.trim() ?? existing.addressLine2,
      city: input.city?.trim() || existing.city,
      state: input.state?.trim() || existing.state,
      pincode: input.pincode?.trim() || existing.pincode,
      updatedAt: now,
    };
    customers[existingIdx] = updated;
    writeCustomers(customers);
    return updated;
  }

  const created: CustomerRecord = {
    id: `CUST-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    phone: (input.phone || "").trim(),
    addressLine1: (input.addressLine1 || "").trim(),
    addressLine2: (input.addressLine2 || "").trim(),
    city: (input.city || "").trim(),
    state: (input.state || "").trim(),
    pincode: (input.pincode || "").trim(),
    notes: "",
    createdAt: now,
    updatedAt: now,
  };

  customers.unshift(created);
  writeCustomers(customers);
  return created;
}

export function updateCustomerRecord(
  customerId: string,
  patch: Partial<Omit<CustomerRecord, "id" | "createdAt">>
): CustomerRecord | null {
  const customers = readCustomers();
  const idx = customers.findIndex((c) => c.id === customerId);
  if (idx < 0) return null;
  customers[idx] = {
    ...customers[idx],
    ...patch,
    email: patch.email ? patch.email.trim().toLowerCase() : customers[idx].email,
    updatedAt: new Date().toISOString(),
  };
  writeCustomers(customers);
  return customers[idx];
}

export function updateCustomerNotes(customerId: string, notes: string): CustomerRecord | null {
  return updateCustomerRecord(customerId, { notes });
}

export function deleteCustomer(customerId: string): boolean {
  const customers = readCustomers();
  const next = customers.filter((c) => c.id !== customerId);
  if (next.length === customers.length) return false;
  writeCustomers(next);
  return true;
}
