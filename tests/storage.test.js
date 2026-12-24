const test = require("node:test");
const assert = require("node:assert/strict");
const storageApi = require("../src/storage.js");

class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

test("状態を保存して再読込できる", () => {
  const storage = new MemoryStorage();
  const state = storageApi.freshState();
  state.items.example = { rating: "known", reviewCount: 1 };
  storageApi.save(state, storage);
  assert.equal(storageApi.load(storage).items.example.rating, "known");
});

test("破損データは退避して初期状態へ戻す", () => {
  const storage = new MemoryStorage();
  storage.setItem(storageApi.STORAGE_KEY, "{broken");
  const state = storageApi.load(storage);
  assert.equal(state.schemaVersion, 1);
  assert.match(state.recoveryWarning, /読み込めなかった/);
  assert.equal([...storage.values.keys()].some((key) => key.includes(".corrupt.")), true);
});

test("完了した学習のカード並びを再読込できる", () => {
  const storage = new MemoryStorage();
  const state = storageApi.freshState();
  state.lastCompletedSession = { queueIds: ["ai:one", "ai:two"], filters: { limit: "10" }, completedAt: "2026-12-24T00:00:00.000Z" };
  storageApi.save(state, storage);
  assert.deepEqual(storageApi.load(storage).lastCompletedSession.queueIds, ["ai:one", "ai:two"]);
});

test("古い保存処理でも完了した学習の記録を残す", () => {
  const storage = new MemoryStorage();
  const completed = storageApi.freshState();
  completed.lastCompletedSession = { queueIds: ["ai:one"], filters: { limit: "10" }, completedAt: "2026-12-24T00:00:00.000Z" };
  storageApi.save(completed, storage);
  const stale = storageApi.freshState();
  stale.lastSession = { queueIds: ["ai:two"], index: 0 };
  delete stale.lastCompletedSession;
  storageApi.save(stale, storage);
  assert.deepEqual(storageApi.load(storage).lastCompletedSession.queueIds, ["ai:one"]);
});

test("テーマと文字色を保存して再読込できる", () => {
  const storage = new MemoryStorage();
  const state = storageApi.freshState();
  state.settings.theme = "dark";
  state.settings.textColor = "blue";
  storageApi.save(state, storage);
  const loaded = storageApi.load(storage);
  assert.equal(loaded.settings.theme, "dark");
  assert.equal(loaded.settings.textColor, "blue");
});

test("学習数・習得率・連続日数を集計する", () => {
  const storage = new MemoryStorage();
  const state = storageApi.freshState();
  state.dailyStats["2026-01-01"] = { reviewed: 2, known: 1 };
  state.dailyStats["2025-12-31"] = { reviewed: 1, known: 1 };
  state.items.a = { reviewCount: 1, rating: "known" };
  state.items.b = { reviewCount: 1, rating: "unsure" };
  const result = storageApi.summary(state, new Date(2026, 0, 1, 12));
  assert.deepEqual(result, { todayReviewed: 2, todayKnown: 1, reviewedItems: 2, masteryRate: 50, streakDays: 2 });
  storageApi.save(state, storage);
});
