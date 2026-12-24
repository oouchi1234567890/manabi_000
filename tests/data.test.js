const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../src/data/knowledge.js");
const english = require("../src/data/english.js");

function stableHash(value) {
  let hash = 0x811c9dc5;
  for (const char of value.normalize("NFKC")) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

test("学習データ780件に必須項目がある", () => {
  const entries = Object.entries(data.topicGroups).flatMap(([category, topics]) =>
    topics.map(([title, description]) => ({ category, title, description })),
  );
  assert.equal(entries.length, 780);
  for (const entry of entries) {
    assert.ok(entry.category);
    assert.ok(entry.title.trim());
    assert.ok(entry.description.trim());
  }
});

test("生成される学習IDが重複しない", () => {
  const ids = Object.entries(data.topicGroups).flatMap(([category, topics]) =>
    topics.map(([title]) => `${category}:${stableHash(`${category}:${title}`)}`),
  );
  assert.equal(new Set(ids).size, ids.length);
});

test("日本語780件すべてに英語の用語と説明がある", () => {
  const titles = Object.values(data.topicGroups).flat().map(([title]) => title);
  assert.equal(titles.length, 780);
  assert.equal(Object.keys(english).length, 780);
  for (const title of titles) {
    assert.ok(Array.isArray(english[title]), title);
    assert.ok(String(english[title][0] || "").trim(), title);
    assert.ok(String(english[title][1] || "").trim(), title);
  }
});
