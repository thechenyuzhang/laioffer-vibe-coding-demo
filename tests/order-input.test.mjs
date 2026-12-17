import assert from "node:assert/strict";
import { test } from "node:test";
import { parseOrderInput } from "../src/lib/order-input.ts";

test("only the menu reference and quantity travel to pricing", () => {
  const line = { menuItemId: "rice", quantity: 2 };
  assert.deepEqual(parseOrderInput({ items: [{ ...line, price: 1 }] }), {
    items: [line], note: "",
  });
  assert.deepEqual(parseOrderInput({ items: [line], note: "no onions" }), {
    items: [line], note: "no onions",
  });
});

test("rejects malformed lines, invalid quantities and non-text notes", () => {
  const line = { menuItemId: "rice", quantity: 1 };
  for (const body of [null, {}, { items: [] }, { items: "x" }, { items: [null] },
    { items: [{ ...line, menuItemId: " " }] }, { items: [line], note: {} }]) {
    assert.equal(parseOrderInput(body), null);
  }
  for (const quantity of [undefined, "1", -1, 0, 1.5, 2_147_483_648]) {
    assert.equal(parseOrderInput({ items: [line, { ...line, quantity }] }), null);
  }
});
