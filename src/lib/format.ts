/**
 * Formatting & Pricing Utilities
 */

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function makeCartItemKey(productId: string, variantId?: string): string {
  return variantId ? `${productId}__${variantId}` : productId;
}

export function calculateShipping(subtotal: number, standardRate: number, freeThreshold: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= freeThreshold ? 0 : standardRate;
}
