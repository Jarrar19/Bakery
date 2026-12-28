import { describe, expect, it } from "vitest";
import {
  calculateVerifiedOrder,
  normalizeRequestedItems,
} from "../lib/order-pricing";
import {
  parseNonNegativeNumber,
  parsePositiveIntId,
} from "../lib/validation";

describe("normalizeRequestedItems", () => {
  it("merges duplicate product IDs and validates quantities", () => {
    const items = normalizeRequestedItems([
      { id: 1, quantity: 2 },
      { id: 1, quantity: 3 },
      { id: 4, quantity: 1 },
    ]);
    expect(items).toEqual([
      { id: 1, quantity: 5 },
      { id: 4, quantity: 1 },
    ]);
  });

  it("rejects empty or invalid item payloads", () => {
    expect(() => normalizeRequestedItems([])).toThrow();
    expect(() => normalizeRequestedItems([{ id: "abc", quantity: 1 }])).toThrow();
    expect(() => normalizeRequestedItems([{ id: 1, quantity: 0 }])).toThrow();
    expect(() => normalizeRequestedItems([{ id: 1, quantity: 101 }])).toThrow();
  });
});

describe("calculateVerifiedOrder", () => {
  const catalog = [
    { id: 1, name: "Berry Donut", price: "4.50", image: "/donut.png", inStock: true },
    { id: 2, name: "Lemon Cake", price: "3.50", image: "/cake.png", inStock: false },
  ];

  it("computes subtotal, 50% deposit, and balance from catalog prices", () => {
    const result = calculateVerifiedOrder([{ id: 1, quantity: 3 }], catalog);
    expect(result.subtotal).toBe(13.5);
    expect(result.depositAmount).toBe(6.75);
    expect(result.balanceDue).toBe(6.75);
    expect(result.lineItems).toHaveLength(1);
    expect(result.lineItems[0].price).toBe(4.5);
  });

  it("rejects sold-out or missing products", () => {
    expect(() =>
      calculateVerifiedOrder([{ id: 2, quantity: 1 }], catalog)
    ).toThrow(/sold out/i);
    expect(() =>
      calculateVerifiedOrder([{ id: 999, quantity: 1 }], catalog)
    ).toThrow(/no longer available/i);
  });
});

describe("validation helpers", () => {
  it("parses strict positive 32-bit integer IDs", () => {
    expect(parsePositiveIntId("19")).toBe(19);
    expect(parsePositiveIntId("abc")).toBeNull();
    expect(parsePositiveIntId("19abc")).toBeNull();
    expect(parsePositiveIntId("0")).toBeNull();
    expect(parsePositiveIntId("-5")).toBeNull();
  });

  it("parses finite non-negative numbers", () => {
    expect(parseNonNegativeNumber(0)).toBe(0);
    expect(parseNonNegativeNumber("4.50")).toBe(4.5);
    expect(parseNonNegativeNumber("")).toBeNull();
    expect(parseNonNegativeNumber(false)).toBeNull();
    expect(parseNonNegativeNumber(-1)).toBeNull();
  });
});
