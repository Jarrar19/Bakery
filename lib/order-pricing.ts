export interface RequestedLineItem {
  id: number;
  quantity: number;
}

export interface CatalogProductRecord {
  id: number;
  name: string;
  price: number | string | { toString(): string };
  image: string;
  inStock: boolean;
}

export interface VerifiedLineItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderCalculationResult {
  lineItems: VerifiedLineItem[];
  subtotal: number;
  depositAmount: number;
  balanceDue: number;
}

function roundCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * Deduplicate requested items by product ID and validate integer quantities (1..100).
 */
export function normalizeRequestedItems(rawItems: unknown): RequestedLineItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Order must include at least one item.");
  }

  const merged = new Map<number, number>();
  for (const entry of rawItems) {
    if (!entry || typeof entry !== "object") {
      throw new Error("Invalid order item format.");
    }
    const id = Number((entry as { id?: unknown }).id);
    const qty = Number((entry as { quantity?: unknown }).quantity);

    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
      throw new Error("Invalid product ID in order.");
    }
    if (!Number.isSafeInteger(qty) || qty <= 0 || qty > 100) {
      throw new Error("Item quantity must be between 1 and 100.");
    }

    const nextQty = (merged.get(id) ?? 0) + qty;
    if (nextQty > 100) {
      throw new Error("Total quantity per item cannot exceed 100.");
    }
    merged.set(id, nextQty);
  }

  return Array.from(merged.entries()).map(([id, quantity]) => ({ id, quantity }));
}

/**
 * Calculate authoritative order totals strictly from database catalog records.
 */
export function calculateVerifiedOrder(
  requested: RequestedLineItem[],
  catalogProducts: CatalogProductRecord[]
): OrderCalculationResult {
  const byId = new Map<number, CatalogProductRecord>();
  for (const p of catalogProducts) {
    byId.set(p.id, p);
  }

  let subtotal = 0;
  const lineItems: VerifiedLineItem[] = [];

  for (const reqItem of requested) {
    const product = byId.get(reqItem.id);
    if (!product) {
      throw new Error(`Product #${reqItem.id} is no longer available.`);
    }
    if (!product.inStock) {
      throw new Error(`${product.name} is currently sold out.`);
    }

    const unitPrice = roundCents(Number(product.price));
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error(`Invalid catalog price for ${product.name}.`);
    }

    subtotal = roundCents(subtotal + unitPrice * reqItem.quantity);
    lineItems.push({
      id: product.id,
      name: product.name,
      price: unitPrice,
      quantity: reqItem.quantity,
      image: product.image,
    });
  }

  const depositAmount = roundCents(subtotal * 0.5);
  const balanceDue = roundCents(subtotal - depositAmount);

  return {
    lineItems,
    subtotal,
    depositAmount,
    balanceDue,
  };
}
