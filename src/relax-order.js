(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RecallRelaxOrder = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function shuffle(ids, random = Math.random) {
    const next = ids.slice();
    for (let index = next.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
    }
    return next;
  }

  function isSameSet(left, right) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
    const seen = new Set(left);
    return seen.size === left.length && right.every((id) => seen.has(id));
  }

  function nextCycle(ids, visibleIds = [], random = Math.random) {
    const order = shuffle(ids, random);
    const visible = new Set(visibleIds);
    return order.filter((id) => !visible.has(id)).concat(order.filter((id) => visible.has(id)));
  }

  return { shuffle, isSameSet, nextCycle };
});
