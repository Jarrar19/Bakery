/**
 * Parse a route segment as a positive 32-bit signed integer ID suitable for SQLite/Prisma.
 */
export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || parsed > 2147483647) {
    return null;
  }
  return parsed;
}

/**
 * Parse a value as a finite non-negative number (rejects booleans, empty strings, null, NaN).
 */
export function parseNonNegativeNumber(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean"
  ) {
    return null;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

/**
 * Check whether an unknown error corresponds to Prisma's P2025 (record not found) error.
 */
export function isPrismaNotFoundError(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    (error as { code: string }).code === "P2025"
  );
}
