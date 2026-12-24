(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RecallScheduler = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MINUTE = 60 * 1000;
  const DAY = 24 * 60 * MINUTE;
  const RATINGS = new Set(["known", "unsure", "unknown"]);

  function nextInterval(rating, knownStreak) {
    if (rating === "unknown") return 10 * MINUTE;
    if (rating === "unsure") return DAY;
    if (knownStreak <= 1) return 3 * DAY;
    if (knownStreak === 2) return 7 * DAY;
    return 14 * DAY;
  }

  function applyReview(previous, rating, now = new Date()) {
    if (!RATINGS.has(rating)) throw new Error(`不明な評価です: ${rating}`);
    const current = previous || {};
    const knownStreak = rating === "known" ? (current.knownStreak || 0) + 1 : 0;
    const reviewedAt = new Date(now);
    const nextReviewAt = new Date(reviewedAt.getTime() + nextInterval(rating, knownStreak));
    return {
      ...current,
      rating,
      reviewCount: (current.reviewCount || 0) + 1,
      knownStreak,
      lastReviewedAt: reviewedAt.toISOString(),
      nextReviewAt: nextReviewAt.toISOString(),
      favorite: Boolean(current.favorite),
    };
  }

  function isDue(progress, now = new Date()) {
    if (!progress || !progress.nextReviewAt) return false;
    return new Date(progress.nextReviewAt).getTime() <= new Date(now).getTime();
  }

  function rank(progress, now) {
    if (!progress || !progress.reviewCount) return 3;
    if (isDue(progress, now) && progress.rating === "unknown") return 0;
    if (isDue(progress, now) && progress.rating === "unsure") return 1;
    if (isDue(progress, now)) return 2;
    return 4;
  }

  function matchesMode(progress, mode, now) {
    if (mode === "unlearned") return !progress || !progress.reviewCount;
    if (mode === "due") return isDue(progress, now);
    if (mode === "weak") return Boolean(progress && ["unknown", "unsure"].includes(progress.rating));
    if (mode === "favorites") return Boolean(progress && progress.favorite);
    return true;
  }

  function buildQueue(items, progressById, filters = {}, now = new Date()) {
    const query = String(filters.query || "").normalize("NFKC").toLocaleLowerCase("ja-JP").trim();
    const category = filters.category || "all";
    const mode = filters.mode || "all";
    const limit = filters.limit === "all" ? Infinity : Math.max(1, Number(filters.limit) || 20);

    return items
      .filter((item) => category === "all" || item.category === category)
      .filter((item) => {
        if (!query) return true;
        return `${item.title} ${item.description} ${item.titleEn || ""} ${item.descriptionEn || ""}`.normalize("NFKC").toLocaleLowerCase("ja-JP").includes(query);
      })
      .filter((item) => matchesMode(progressById[item.id], mode, now))
      .map((item) => ({ item, priority: rank(progressById[item.id], now), due: progressById[item.id]?.nextReviewAt || "" }))
      .sort((a, b) => a.priority - b.priority || a.due.localeCompare(b.due) || a.item.title.localeCompare(b.item.title, "ja"))
      .slice(0, limit)
      .map(({ item }) => item);
  }

  return { MINUTE, DAY, applyReview, buildQueue, isDue, nextInterval };
});

