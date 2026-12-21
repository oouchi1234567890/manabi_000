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
