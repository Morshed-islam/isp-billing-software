export function getPagination(page?: number, limit?: number) {
  const safeLimit = Math.min(Math.max(limit || 20, 1), 100);
  const safePage = Math.max(page || 1, 1);
  const offset = (safePage - 1) * safeLimit;
  return { limit: safeLimit, offset };
}
