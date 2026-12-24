const test = require("node:test");
const assert = require("node:assert/strict");
const summary = require("../src/summary.js");
const data = require("../src/data/knowledge.js");
const english = require("../src/data/english.js");

function descriptionOf(title) {
  return Object.values(data.topicGroups).flat().find(([name]) => name === title)[1];
}

test("ヒントは定義文ではなく、後の手がかりを使う", () => {
  const hint = summary.hintFromDescription(descriptionOf("人工知能"));
  assert.equal(hint, "迷惑メールの判定、顔認証、翻訳、文章作成などに使われている。");
  assert.notEqual(hint, "考える、見分ける、話すといった人間の知的な働きを、コンピュータで実現しようとする技術の総称。");
});

test("たとえ話があればヒントにする", () => {
  assert.equal(
    summary.hintFromDescription(descriptionOf("過学習")),
    "過去問の答えを丸暗記し、本番で少し違う問題が出ると解けないのと同じ。",
  );
});

test("読み仮名のあとの定義文は飛ばし、具体例をヒントにする", () => {
  assert.equal(
    summary.hintFromDescription(descriptionOf("3C分析")),
    "例えば、客は安さより速さを求め、競争相手は遅く、自社は配達が得意、と分かれば「速さ」で勝負できる。",
  );
  assert.equal(
    summary.hintFromDescription(descriptionOf("ELIZA")),
    "型に当てはめて返すだけで意味は理解していない。",
  );
});

test("疑問符では文を分割しない", () => {
  const sentences = summary.splitSentences(descriptionOf("決定木"));
  assert.equal(sentences[0], "「気温は25度以上？」のような質問を枝分かれ状に重ねて答えを出すモデル。");
  assert.equal(summary.hintFromDescription(descriptionOf("決定木")), "判断の理由が人間にも分かりやすい。");
});

test("小数点では文を分割しない", () => {
  assert.equal(
    summary.splitSentences(descriptionOf("浮動小数点"))[0],
    "「1.23×10の5乗」のように、数字の部分（仮数）と桁の部分（指数）で小数を表す方法。",
  );
});

test("収録用語すべてに空でないヒントを作れる", () => {
  const entries = Object.values(data.topicGroups).flat();
  assert.equal(entries.length, 780);
  for (const [title, description] of entries) {
    const hint = summary.hintFromDescription(description);
    assert.ok(hint.trim(), title);
    assert.ok(description.includes(hint.replace(/。$/, "")), title);
  }
});

test("英語のヒントは全文の答えをそのまま出さない", () => {
  const overfitting = english["過学習"][1];
  const hint = summary.hintFromDescription(overfitting, "en");
  assert.ok(hint.trim());
  assert.notEqual(hint.replace(/[.!?]$/, ""), overfitting.replace(/[.!?]$/, ""));
});

test("英語780件すべてに空でないヒントを作れる", () => {
  for (const [title, pair] of Object.entries(english)) {
    const hint = summary.hintFromDescription(pair[1], "en");
    assert.ok(hint.trim(), title);
  }
});
