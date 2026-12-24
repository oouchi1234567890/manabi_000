(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RecallStorage = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORAGE_KEY = "recall-matrix.state.v1";
  const SCHEMA_VERSION = 1;

  function freshState() {
    return { schemaVersion: SCHEMA_VERSION, items: {}, dailyStats: {}, settings: {}, lastSession: null, lastCompletedSession: null };
  }

  function resolveStorage(storage) {
    if (storage) return storage;
    if (typeof localStorage !== "undefined") return localStorage;
    throw new Error("保存領域を利用できません");
  }

  function validate(parsed) {
    return parsed && parsed.schemaVersion === SCHEMA_VERSION && parsed.items && parsed.dailyStats && parsed.settings;
  }

  function load(storage) {
    const target = resolveStorage(storage);
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    try {
      const parsed = JSON.parse(raw);
      if (!validate(parsed)) throw new Error("保存形式が一致しません");
      return { ...freshState(), ...parsed };
    } catch (error) {
      try { target.setItem(`${STORAGE_KEY}.corrupt.${Date.now()}`, raw); } catch (_) {}
      return { ...freshState(), recoveryWarning: "保存データを読み込めなかったため、新しい状態で開始しました。" };
    }
  }

  function save(state, storage) {
    const target = resolveStorage(storage);
    const clean = { ...state };
    delete clean.recoveryWarning;
    if (!clean.lastCompletedSession) {
      try {
        const existing = JSON.parse(target.getItem(STORAGE_KEY) || "null");
        if (existing && existing.lastCompletedSession) clean.lastCompletedSession = existing.lastCompletedSession;
      } catch (_) {}
    }
    if (clean.lastCompletedSession) state.lastCompletedSession = clean.lastCompletedSession;
    target.setItem(STORAGE_KEY, JSON.stringify(clean));
    return state;
  }

  function reset(storage) {
    const target = resolveStorage(storage);
    target.removeItem(STORAGE_KEY);
    return freshState();
  }

  function localDateKey(value = new Date()) {
    const date = new Date(value);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function recordReview(state, itemId, progress, now = new Date()) {
    const key = localDateKey(now);
    const day = state.dailyStats[key] || { reviewed: 0, known: 0 };
    state.items[itemId] = progress;
    state.dailyStats[key] = {
      reviewed: day.reviewed + 1,
      known: day.known + (progress.rating === "known" ? 1 : 0),
    };
    return state;
  }

  function toggleFavorite(state, itemId) {
    const current = state.items[itemId] || { reviewCount: 0, knownStreak: 0 };
    state.items[itemId] = { ...current, favorite: !current.favorite };
    return state.items[itemId].favorite;
  }

  function streakDays(state, now = new Date()) {
    let cursor = new Date(now);
    const todayKey = localDateKey(cursor);
    if (!state.dailyStats[todayKey]?.reviewed) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (state.dailyStats[localDateKey(cursor)]?.reviewed) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function summary(state, now = new Date()) {
    const today = state.dailyStats[localDateKey(now)] || { reviewed: 0, known: 0 };
    const reviewedItems = Object.values(state.items).filter((item) => item.reviewCount > 0);
    const known = reviewedItems.filter((item) => item.rating === "known").length;
    return {
      todayReviewed: today.reviewed,
      todayKnown: today.known,
      reviewedItems: reviewedItems.length,
      masteryRate: reviewedItems.length ? Math.round((known / reviewedItems.length) * 100) : 0,
      streakDays: streakDays(state, now),
    };
  }

  return { STORAGE_KEY, freshState, load, save, reset, localDateKey, recordReview, toggleFavorite, streakDays, summary };
});

