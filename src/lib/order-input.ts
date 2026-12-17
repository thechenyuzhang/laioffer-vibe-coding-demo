interface OrderLine {
  menuItemId: string;
  quantity: number;
}

export function parseOrderInput(body: unknown) {
  if (!body || typeof body !== "object" || !("items" in body)) return null;
  const note = "note" in body ? body.note : "";
  if (typeof note !== "string" || !Array.isArray(body.items) || !body.items.length) {
    return null;
  }
  const items: OrderLine[] = [];
  for (const line of body.items) {
    if (!line || typeof line !== "object") return null;
    const { menuItemId, quantity } = line;
    if (typeof menuItemId !== "string" || !menuItemId.trim()) return null;
    // Prisma Int is a signed 32-bit value.
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 2_147_483_647) {
      return null;
    }
    items.push({ menuItemId, quantity });
  }
  return { items, note };
}
