const test = require("node:test");
const assert = require("node:assert/strict");
const relaxOrder = require("../src/relax-order.js");

test("ランダムの並びは元の用語を重複なくすべて含む", () => {
  const ids = ["a", "b", "c", "d", "e"];
  const order = relaxOrder.shuffle(ids, () => 0.3);
  assert.equal(relaxOrder.isSameSet(order, ids), true);
  assert.deepEqual(order.slice().sort(), ids.slice().sort());
});

test("次の周回では表示中の用語を後ろへ回す", () => {
  const ids = ["a", "b", "c", "d"];
  const order = relaxOrder.nextCycle(ids, ["b", "d"], () => 0);
  assert.equal(relaxOrder.isSameSet(order, ids), true);
  assert.deepEqual(order.slice(-2).sort(), ["b", "d"]);
  assert.equal(order.slice(0, 2).includes("b"), false);
  assert.equal(order.slice(0, 2).includes("d"), false);
});

test("同じ集合かを判定できる", () => {
  assert.equal(relaxOrder.isSameSet(["a", "b"], ["b", "a"]), true);
  assert.equal(relaxOrder.isSameSet(["a", "b"], ["a", "c"]), false);
  assert.equal(relaxOrder.isSameSet(["a", "a"], ["a", "a"]), false);
});
