const test = require("node:test");
const assert = require("node:assert/strict");
const phrases = require("../src/phrases.js");

test("ポジティブな一言は30個あり重複しない", () => {
  assert.equal(phrases.length, 30);
  assert.equal(new Set(phrases).size, 30);
});

test("すべての一言が10文字以内", () => {
  phrases.forEach((phrase) => assert.ok(Array.from(phrase).length <= 10, phrase));
});

test("英語の一言も30個あり重複しない", () => {
  assert.equal(phrases.en.length, 30);
  assert.equal(new Set(phrases.en).size, 30);
  phrases.en.forEach((phrase) => assert.ok(phrase.trim().length > 0, phrase));
});
