(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RecallSummary = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function splitSentences(text) {
    return String(text || "")
      .split(/(?<=[。！])/u)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
  }

  function compactLength(sentence) {
    return [...String(sentence).replace(/[。！？\s]/gu, "")].length;
  }

  function isNamingSentence(sentence) {
    if (compactLength(sentence) <= 12) return true;
    if (/とも呼ぶ。$/.test(sentence) || /ともいう。$/.test(sentence) || /のこと。$/.test(sentence)) return true;
    const withoutParens = sentence.replace(/（[^）]*）/g, "");
    return /（[^）]+）。$/.test(sentence) && compactLength(withoutParens) <= 16;
  }

  function contentSentences(description) {
    const sentences = splitSentences(description);
    let index = 0;
    while (index < sentences.length - 1 && isNamingSentence(sentences[index])) index += 1;
    return sentences.slice(index);
  }

  function pickHintSentence(sentences) {
    const later = sentences.slice(1);
    return later.find((sentence) => sentence.includes("例えば"))
      || later.find((sentence) => /イメージ|と同じ|にあたる|ようなもの|目印/.test(sentence))
      || later.find((sentence) => /使われ|用いられ|代表例|役立つ|向く|強み|防ぐ/.test(sentence))
      || later[0]
      || sentences[0]
      || "";
  }

  function splitEnglishSentences(text) {
    return String(text || "")
      .split(/(?<=[.!?])\s+/u)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
  }

  function hintFromEnglish(description) {
    const sentences = splitEnglishSentences(description);
    const later = sentences.slice(1);
    const picked = later.find((sentence) => /for example|e\.g\./i.test(sentence))
      || later.find((sentence) => /like |such as |instead|rather than/i.test(sentence))
      || later[0];
    if (picked) return picked;
    const sentence = (sentences[0] || String(description || "")).replace(/[.!?]$/u, "").trim();
    const comma = sentence.indexOf(",");
    if (comma >= 16 && comma <= sentence.length - 16) {
      const tail = sentence.slice(comma + 1).trim();
      return tail ? `${tail.charAt(0).toUpperCase()}${tail.slice(1)}.` : sentence;
    }
    const words = sentence.split(/\s+/u).filter(Boolean);
    if (words.length >= 6) return `…${words.slice(Math.ceil(words.length / 2)).join(" ")}`;
    if (words.length >= 3) return `…${words.slice(-3).join(" ")}`;
    return sentence;
  }

  function hintFromDescription(description, language = "ja") {
    if (language === "en") return hintFromEnglish(description);
    const sentences = contentSentences(description);
    if (!sentences.length) return String(description || "").trim();
    return pickHintSentence(sentences);
  }

  return { hintFromDescription, hintFromEnglish, splitSentences, splitEnglishSentences };
});
