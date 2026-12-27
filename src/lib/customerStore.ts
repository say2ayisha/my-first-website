import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getDataDir } from "@/lib/dataDir";
import {
  assertPersistentStorageReady,
  getSupabaseAdmin,
  isSupabaseConfigured,
} from "@/lib/supabaseAdmin";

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

function mapRowToCustomer(row: Record<string, unknown>): CustomerRecord {
  return {
    id: String(row.id),
    fullName: String(row.full_name || ""),
    email: String(row.email || ""),
    phone: String(row.phone || ""),
    addressLine1: String(row.address_line1 || ""),
    addressLine2: row.address_line2 ? String(row.address_line2) : "",
    city: String(row.city || ""),
    state: String(row.state || ""),
    pincode: String(row.pincode || ""),
    notes: String(row.notes || ""),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapCustomerToRow(c: CustomerRecord) {
  return {
    id: c.id,
    full_name: c.fullName,
    email: c.email.toLowerCase(),
    phone: c.phone,
    address_line1: c.addressLine1,
    address_line2: c.addressLine2 || "",
    city: c.city,
    state: c.state,
    pincode: c.pincode,
    notes: c.notes,
    created_at: c.createdAt,
    updated_at: c.updatedAt,
  };
}

export async function readCustomers(): Promise<CustomerRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) {
        throw new Error(`Supabase customers read error: ${error.message}`);
      }
      return (data || []).map((r) => mapRowToCustomer(r as Record<string, unknown>));
    } catch (err) {
      console.error("[customerStore] Falling back to local customers:", err);
    }
  }

  ensureDir();
  if (!fs.existsSync(CUSTOMERS_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(CUSTOMERS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeCustomers(customers: CustomerRecord[]): Promise<void> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("customers").delete().neq("id", "");
    if (customers.length > 0) {
      const { error } = await supabase
        .from("customers")
        .upsert(customers.map(mapCustomerToRow), { onConflict: "id" });
      if (error) {
        throw new Error(`Supabase customers write error: ${error.message}`);
      }
    }
    return;
  }

  ensureDir();
  const tmp = `${CUSTOMERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(customers, null, 2), "utf8");
  fs.renameSync(tmp, CUSTOMERS_FILE);
}

export async function upsertCustomer(input: {
  fullName: string;
  email: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
}): Promise<CustomerRecord> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const now = new Date().toISOString();

  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data: existingRow } = await supabase
      .from("customers")
      .select("*")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existingRow) {
      const existing = mapRowToCustomer(existingRow as Record<string, unknown>);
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
      const { error } = await supabase
        .from("customers")
        .update(mapCustomerToRow(updated))
        .eq("id", existing.id);
      if (error) {
        throw new Error(`Supabase customer update error: ${error.message}`);
      }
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
    const { error } = await supabase.from("customers").insert(mapCustomerToRow(created));
    if (error) {
      throw new Error(`Supabase customer insert error: ${error.message}`);
    }
    return created;
  }

  const customers = await readCustomers();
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
    await writeCustomers(customers);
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
  await writeCustomers(customers);
  return created;
}

export async function updateCustomerRecord(
  customerId: string,
  patch: Partial<Omit<CustomerRecord, "id" | "createdAt">>
): Promise<CustomerRecord | null> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data: existingRow } = await supabase
      .from("customers")
      .select("*")
      .eq("id", customerId)
      .maybeSingle();
    if (!existingRow) return null;

    const existing = mapRowToCustomer(existingRow as Record<string, unknown>);
    const updated: CustomerRecord = {
      ...existing,
      ...patch,
      email: patch.email ? patch.email.trim().toLowerCase() : existing.email,
      updatedAt: new Date().toISOString(),
    };
    const { error } = await supabase
      .from("customers")
      .update(mapCustomerToRow(updated))
      .eq("id", customerId);
    if (error) {
      throw new Error(`Supabase customer patch error: ${error.message}`);
    }
    return updated;
  }

  const customers = await readCustomers();
  const idx = customers.findIndex((c) => c.id === customerId);
  if (idx < 0) return null;
  customers[idx] = {
    ...customers[idx],
    ...patch,
    email: patch.email ? patch.email.trim().toLowerCase() : customers[idx].email,
    updatedAt: new Date().toISOString(),
  };
  await writeCustomers(customers);
  return customers[idx];
}

export async function updateCustomerNotes(
  customerId: string,
  notes: string
): Promise<CustomerRecord | null> {
  return updateCustomerRecord(customerId, { notes });
}

export async function deleteCustomer(customerId: string): Promise<boolean> {
  assertPersistentStorageReady();
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("customers")
      .delete()
      .eq("id", customerId)
      .select("id");
    return Boolean(data && data.length > 0);
  }

  const customers = await readCustomers();
  const next = customers.filter((c) => c.id !== customerId);
  if (next.length === customers.length) return false;
  await writeCustomers(next);
  return true;
}
