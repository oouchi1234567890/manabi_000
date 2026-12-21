const test = require("node:test");
const assert = require("node:assert/strict");
const scheduler = require("../src/scheduler.js");

const now = new Date("2026-01-01T00:00:00.000Z");

test("評価ごとに正しい復習間隔を設定する", () => {
  assert.equal(scheduler.applyReview({}, "unknown", now).nextReviewAt, "2026-01-01T00:10:00.000Z");
  assert.equal(scheduler.applyReview({}, "unsure", now).nextReviewAt, "2026-01-02T00:00:00.000Z");
  const first = scheduler.applyReview({}, "known", now);
  assert.equal(first.nextReviewAt, "2026-01-04T00:00:00.000Z");
  const second = scheduler.applyReview(first, "known", now);
  assert.equal(second.nextReviewAt, "2026-01-08T00:00:00.000Z");
  const third = scheduler.applyReview(second, "known", now);
  assert.equal(third.nextReviewAt, "2026-01-15T00:00:00.000Z");
});

test("期限超過の知らない項目を最優先する", () => {
  const items = [
    { id: "new", category: "ai", title: "新規", description: "説明" },
    { id: "unsure", category: "ai", title: "曖昧", description: "説明" },
    { id: "unknown", category: "ai", title: "未知", description: "説明" },
  ];
  const progress = {
    unsure: { reviewCount: 1, rating: "unsure", nextReviewAt: "2025-12-31T00:00:00.000Z" },
    unknown: { reviewCount: 1, rating: "unknown", nextReviewAt: "2025-12-31T00:00:00.000Z" },
  };
  assert.deepEqual(scheduler.buildQueue(items, progress, { limit: "all" }, now).map((item) => item.id), ["unknown", "unsure", "new"]);
});

test("分野・検索・苦手条件を組み合わせる", () => {
  const items = [
    { id: "a", category: "ai", title: "ニューラルネット", description: "AI" },
    { id: "b", category: "security", title: "ファイアウォール", description: "境界防御" },
  ];
  const progress = { b: { reviewCount: 1, rating: "unsure", nextReviewAt: "2027-01-01T00:00:00.000Z" } };
  const queue = scheduler.buildQueue(items, progress, { category: "security", mode: "weak", query: "境界", limit: 10 }, now);
  assert.deepEqual(queue.map((item) => item.id), ["b"]);
});

