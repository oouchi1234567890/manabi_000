(function () {
  "use strict";

  const data = globalThis.RecallMatrixKnowledge;
  const englishData = globalThis.ManabiEnglish;
  const scheduler = globalThis.RecallScheduler;
  const storage = globalThis.RecallStorage;
  const relaxOrder = globalThis.RecallRelaxOrder;
  const positivePhrases = globalThis.RecallPositivePhrases;
  const summaryApi = globalThis.RecallSummary;
  if (!data || !englishData || !scheduler || !storage || !relaxOrder || !positivePhrases || !summaryApi) throw new Error("Recall Matrixの初期化に必要なファイルを読み込めませんでした。");

  const phraseIndex = Math.floor(Math.random() * positivePhrases.length);
  const chosenPhrase = positivePhrases[phraseIndex];
  const chosenPhraseEn = (positivePhrases.en && positivePhrases.en[phraseIndex]) || chosenPhrase;
  const reviewPraise = [
    "今日もイケてる",
    "めちゃめちゃイケてる",
    "かっこいい",
    "すごい！",
    "やったね。",
    "今日もいい日だ",
    "流石",
    "一流の流儀",
    "天才",
    "秀才",
    "博士すごい",
    "今日もキレキレ！",
    "お見事！",
    "その集中力、さすが",
    "ナイスチャレンジ！",
    "やるじゃん！",
    "いいペースだね",
    "頑張る姿が素敵",
    "また一つ賢くなったね",
    "その好奇心、最高！",
    "コツコツの達人",
    "今日もはなまる！",
    "勉強熱心だね",
    "その粘りに拍手！",
    "一問ずつ進んでてえらい",
    "いいぞ、その調子！",
    "学ぶ姿がまぶしい！",
    "努力の天才だね",
    "そのやる気に金メダル！",
    "今日の主役だね！",
  ];
  const RELAX_DARK_PALETTES = {
    green: { word: "#51e681", accent: "#a9cdb5", background: "#030a06", card: "#07190e" },
    blue: { word: "#6eb6ff", accent: "#b7d4f0", background: "#040910", card: "#0a1622" },
    yellow: { word: "#f0d15a", accent: "#e6d59a", background: "#0c0a04", card: "#1a1608" },
    pink: { word: "#ff8ec4", accent: "#f0bdd6", background: "#0c0509", card: "#1a0c14" },
    red: { word: "#ff8a8a", accent: "#f0bcbc", background: "#0c0505", card: "#1a0c0c" },
    white: { word: "#f2f2f2", accent: "#cfcfcf", background: "#0a0a0a", card: "#161616" },
    black: { word: "#e6e6e6", accent: "#c4c4c4", background: "#0a0a0a", card: "#161616" },
  };
  const RELAX_LIGHT_PALETTES = {
    green: { word: "#147a3a", accent: "#3d5c48", background: "#f4fbf6", card: "#ffffff" },
    blue: { word: "#1d6fb8", accent: "#3d5d78", background: "#f4f8fc", card: "#ffffff" },
    yellow: { word: "#8a6a08", accent: "#6b5a1a", background: "#fbf8ee", card: "#ffffff" },
    pink: { word: "#b43370", accent: "#7a4560", background: "#fdf6fa", card: "#ffffff" },
    red: { word: "#b43333", accent: "#7a3a3a", background: "#fdf6f6", card: "#ffffff" },
    white: { word: "#2b2b2b", accent: "#555555", background: "#f7f7f7", card: "#ffffff" },
    black: { word: "#1a1a1a", accent: "#4a4a4a", background: "#f7f7f7", card: "#ffffff" },
  };
  const RELAX_DARK_COLORS = RELAX_DARK_PALETTES.green;
  const RELAX_LIGHT_COLORS = RELAX_LIGHT_PALETTES.black;
  const RELAX_BUILT_IN_PALETTES = [...Object.values(RELAX_DARK_PALETTES), ...Object.values(RELAX_LIGHT_PALETTES)];
  const RELAX_DEFAULTS = {
    ...RELAX_LIGHT_COLORS,
    speed: 1,
    font: 100,
    density: 4,
    category: "all",
    mode: "all",
    query: "",
    offset: 0,
    playOrder: "sequential",
    shuffleIds: [],
    shuffleKey: "",
    shownIds: [],
  };
  const STUDY_FONT_DEFAULT = 100;
  const TEXT_COLORS = ["blue", "green", "yellow", "pink", "red", "white", "black"];

  const CATEGORY_LABELS = {
    ai: "AI・G検定",
    applied: "応用情報・基礎技術",
    security: "セキュリティ",
    infrastructure: "ネットワーク・DB・クラウド",
    governance: "法務・倫理・マネジメント",
  };
  const CATEGORY_LABELS_EN = {
    ai: "AI / G-Certificate",
    applied: "Applied IT / Fundamentals",
    security: "Security",
    infrastructure: "Networks, DBs, Cloud",
    governance: "Law, Ethics, Management",
  };
  const UI_TEXT = {
    ja: {
      speedUnit: "倍",
      densityUnit: "枚",
      resultCount: (count, chosen) => `${count.toLocaleString("ja-JP")}件中 ${chosen.toLocaleString("ja-JP")}件を学習`,
      termTotal: (count) => `収録用語 ${count.toLocaleString("ja-JP")}件`,
      relaxCount: (count) => `${count.toLocaleString("ja-JP")}件`,
      relaxPosition: (index, total) => total ? `${(index + 1).toLocaleString("ja-JP")} / ${total.toLocaleString("ja-JP")}` : "0 / 0",
      relaxPositionAria: "位置",
      relaxOrderAria: "出題",
      progress: (reviewed, total, percent) => `${reviewed} / ${total}（${percent}%）`,
      emptyQueue: "条件に一致する学習項目がありません。条件を変更してください。",
      sessionDone: "セッションを完了しました。おつかれさまでした。",
      sessionSaved: "学習位置を保存しました。",
      repeatMissing: "前回と同じ学習の記録がありません。先に1回学習を終えてください。",
      favoriteOn: "お気に入りに追加しました。",
      favoriteOff: "お気に入りから外しました。",
      favoriteAdd: "お気に入りに追加",
      favoriteRemove: "お気に入りから外す",
      hint: "ヒントを見る",
      answer: "説明を見る",
      searchPlaceholder: "例：ニューラルネット",
      relaxEmpty: "この条件に合う用語がありません。学習内容の条件を変えてみてください。",
      fullscreenFail: "この環境では最大化を開始できませんでした。",
      fullscreenEnter: "⛶ 最大化",
      fullscreenExit: "⛶ 元に戻す",
      resetConfirm: "すべての学習履歴、お気に入り、設定を削除します。この操作は元に戻せません。続けますか？",
      resetDone: "学習履歴を初期化しました。",
      recovery: "保存データを読み込めなかったため、新しい状態で開始しました。",
      home: "ホームへ戻る",
      nav: "主要操作",
      themeToLight: "ホワイト",
      themeToDark: "ダーク",
      themeToLightAria: "ホワイトモードに切り替え",
      themeToDarkAria: "ダークモードに切り替え",
      textColor: "文字色",
      textColorBlue: "青",
      textColorGreen: "緑",
      textColorYellow: "黄色",
      textColorPink: "ピンク",
      textColorRed: "赤",
      textColorWhite: "白",
      textColorBlack: "黒",
    },
    en: {
      speedUnit: "x",
      densityUnit: "",
      resultCount: (count, chosen) => `${chosen.toLocaleString("en-US")} of ${count.toLocaleString("en-US")} cards`,
      termTotal: (count) => `${count.toLocaleString("en-US")} terms`,
      relaxCount: (count) => `${count.toLocaleString("en-US")}`,
      relaxPosition: (index, total) => total ? `${(index + 1).toLocaleString("en-US")} / ${total.toLocaleString("en-US")}` : "0 / 0",
      relaxPositionAria: "Position",
      relaxOrderAria: "Order",
      progress: (reviewed, total, percent) => `${reviewed} / ${total} (${percent}%)`,
      emptyQueue: "No cards match these filters. Change the conditions and try again.",
      sessionDone: "Session complete. Nice work.",
      sessionSaved: "Progress saved.",
      repeatMissing: "No completed session is saved yet. Finish one session first.",
      favoriteOn: "Added to favorites.",
      favoriteOff: "Removed from favorites.",
      favoriteAdd: "Add to favorites",
      favoriteRemove: "Remove from favorites",
      hint: "Show hint",
      answer: "Show definition",
      searchPlaceholder: "e.g. neural network",
      relaxEmpty: "No terms match these filters. Try changing the study content.",
      fullscreenFail: "Full screen is not available in this environment.",
      fullscreenEnter: "⛶ Full screen",
      fullscreenExit: "⛶ Exit full screen",
      resetConfirm: "Delete all study history, favorites, and settings? This cannot be undone.",
      resetDone: "Study history was reset.",
      recovery: "Saved data could not be read, so a new session was started.",
      home: "Back to home",
      nav: "Main actions",
      themeToLight: "White",
      themeToDark: "Dark",
      themeToLightAria: "Switch to white mode",
      themeToDarkAria: "Switch to dark mode",
      textColor: "Text color",
      textColorBlue: "Blue",
      textColorGreen: "Green",
      textColorYellow: "Yellow",
      textColorPink: "Pink",
      textColorRed: "Red",
      textColorWhite: "White",
      textColorBlack: "Black",
    },
  };
  const reviewPraiseEn = [
    "Looking sharp today",
    "Brilliant work",
    "That's the way",
    "Excellent",
    "You got this",
    "Great focus",
    "Nice challenge",
    "Keep it up",
    "Strong pace",
    "Well done",
  ];

  function stableHash(value) {
    let hash = 0x811c9dc5;
    for (const char of value.normalize("NFKC")) {
      hash ^= char.codePointAt(0);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(36);
  }

  const items = Object.entries(data.topicGroups).flatMap(([category, topics]) =>
    topics.map(([title, description]) => {
      const english = englishData[title];
      if (!english) throw new Error(`英語データがありません：${title}`);
      return {
        id: `${category}:${stableHash(`${category}:${title}`)}`,
        category,
        title,
        description,
        titleEn: english[0],
        descriptionEn: english[1],
        tags: [],
      };
    }),
  );
  const itemById = new Map(items.map((item) => [item.id, item]));
  if (itemById.size !== items.length) throw new Error("学習データのIDが重複しています。");

  const $ = (selector) => document.querySelector(selector);
  const homeView = $("#homeView");
  const studyView = $("#studyView");
  const relaxView = $("#relaxView");
  const categoryFilter = $("#categoryFilter");
  const modeFilter = $("#modeFilter");
  const limitFilter = $("#limitFilter");
  const queryFilter = $("#queryFilter");
  const continueButton = $("#continueButton");
  const repeatLastButton = $("#repeatLastButton");
  const toast = $("#toast");
  let appState = storage.load();
  let sessionItems = [];
  let sessionIndex = 0;
  let revealStage = 0;
  let isRevealed = false;
  let language = "ja";
  let theme = "light";
  let textColor = "black";
  let toastTimer = null;
  let relaxAnimationId = null;
  let relaxResizeObserver = null;
  let relaxCards = [];
  let relaxSpeedMultiplier = RELAX_DEFAULTS.speed;
  let relaxStartIndex = 0;
  let relaxPoolSize = 0;
  let relaxPlayback = [];
  let relaxNextIndex = 0;
  let relaxShownIds = [];
  let relaxSeeking = false;
  let relaxSeekFrame = null;
  let relaxOffsetSaveTimer = null;

  function applyHeroPhrase() {
    const phrase = language === "en" ? chosenPhraseEn : chosenPhrase;
    $("#homeTitle").textContent = phrase;
    $("#relaxPhrase").textContent = phrase;
  }

  applyHeroPhrase();

  function t(key) {
    return UI_TEXT[language][key];
  }

  function locale() {
    return language === "en" ? "en-US" : "ja-JP";
  }

  function categoryLabel(category) {
    return (language === "en" ? CATEGORY_LABELS_EN : CATEGORY_LABELS)[category] || category;
  }

  function localizedItem(item) {
    if (!item) return item;
    if (language !== "en") return { title: item.title, description: item.description };
    return { title: item.titleEn || item.title, description: item.descriptionEn || item.description };
  }

  function rememberJapaneseCopy() {
    document.querySelectorAll("[data-en]").forEach((element) => {
      if (element.dataset.ja == null) element.dataset.ja = element.textContent;
    });
  }

  function applyStaticLanguage() {
    document.documentElement.lang = language === "en" ? "en" : "ja";
    document.querySelectorAll("[data-en]").forEach((element) => {
      const next = language === "en" ? element.dataset.en : element.dataset.ja;
      if (next != null) element.textContent = next;
    });
    $("#languageButton").textContent = language === "en" ? "JA" : "EN";
    $("#languageButton").lang = language === "en" ? "ja" : "en";
    updateThemeButton();
    updateTextColorPicker();
    applyHeroPhrase();
    $("#homeButton").setAttribute("aria-label", t("home"));
    document.querySelectorAll(".text-color-picker").forEach((picker) => picker.setAttribute("aria-label", t("textColor")));
    document.querySelector("nav[aria-label]")?.setAttribute("aria-label", t("nav"));
    $("#queryFilter").placeholder = t("searchPlaceholder");
    $("#relaxQueryFilter").placeholder = t("searchPlaceholder");
    $("#relaxProgressControl").setAttribute("aria-label", t("relaxPositionAria"));
    $("#relaxOrder").setAttribute("aria-label", t("relaxOrderAria"));
    const fullscreenActive = document.fullscreenElement === $("#matrixShell");
    $("#relaxFullscreenButton").textContent = fullscreenActive ? t("fullscreenExit") : t("fullscreenEnter");
    document.querySelectorAll("#categoryFilter option[value], #relaxCategoryFilter option[value]").forEach((option) => {
      if (option.value !== "all") option.textContent = categoryLabel(option.value);
    });
  }

  function accentRelaxColors(themeName = theme, colorName = textColor) {
    const palettes = themeName === "light" ? RELAX_LIGHT_PALETTES : RELAX_DARK_PALETTES;
    return palettes[colorName] || palettes.black;
  }

  function themeRelaxColors(themeName = theme) {
    return accentRelaxColors(themeName, textColor);
  }

  function sameRelaxColors(settings, palette) {
    return ["word", "accent", "background", "card"].every((key) => String(settings[key] || "").toLowerCase() === palette[key].toLowerCase());
  }

  function usingDefaultRelaxColors(settings) {
    return !appState.settings.relax || RELAX_BUILT_IN_PALETTES.some((palette) => sameRelaxColors(settings, palette));
  }

  function syncRelaxColorsToAccent({ persist = false } = {}) {
    const current = getRelaxSettings();
    if (!usingDefaultRelaxColors(current)) return false;
    const next = accentRelaxColors();
    if (sameRelaxColors(current, next)) return false;
    appState.settings.relax = { ...current, ...next };
    if (persist) storage.save(appState);
    return true;
  }

  function getRelaxSettings() {
    return { ...RELAX_DEFAULTS, ...themeRelaxColors(), ...(appState.settings.relax || {}) };
  }

  function updateTextColorPicker() {
    document.querySelectorAll("[data-text-color]").forEach((button) => {
      const color = button.dataset.textColor;
      const selected = color === textColor;
      button.setAttribute("aria-pressed", String(selected));
      button.setAttribute("aria-label", t(`textColor${color[0].toUpperCase()}${color.slice(1)}`));
    });
  }

  function applyTextColor(nextColor, { persist = true } = {}) {
    textColor = TEXT_COLORS.includes(nextColor) ? nextColor : "black";
    if (textColor === "green") delete document.documentElement.dataset.accent;
    else document.documentElement.dataset.accent = textColor;
    if (persist) {
      const pairedTheme = textColor === "white" ? "dark" : textColor === "black" ? "light" : theme;
      if (pairedTheme !== theme) applyTheme(pairedTheme);
      appState.settings.textColor = textColor;
    }
    const synced = syncRelaxColorsToAccent();
    if (persist || synced) storage.save(appState);
    applyRelaxSettings();
    if (!relaxView.hidden) renderRelaxCards();
    updateTextColorPicker();
  }

  function updateThemeButton() {
    const button = $("#themeButton");
    const label = button.querySelector("span");
    const toLight = theme !== "light";
    const text = t(toLight ? "themeToLight" : "themeToDark");
    if (label) {
      label.dataset.ja = language === "ja" ? text : (toLight ? "ホワイト" : "ダーク");
      label.dataset.en = toLight ? "White" : "Dark";
      label.textContent = text;
    } else {
      button.textContent = text;
    }
    button.setAttribute("aria-label", t(toLight ? "themeToLightAria" : "themeToDarkAria"));
  }

  function applyTheme(nextTheme, { persist = true, swapRelax = true } = {}) {
    theme = nextTheme === "light" ? "light" : "dark";
    if (theme === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f3f8f4" : "#07120d");
    if (swapRelax) syncRelaxColorsToAccent();
    updateThemeButton();
    if (persist) {
      appState.settings.theme = theme;
      storage.save(appState);
    }
  }

  function applyRelaxSettings(settings = getRelaxSettings()) {
    const shell = $("#matrixShell");
    shell.style.setProperty("--relax-word", settings.word);
    shell.style.setProperty("--relax-accent", settings.accent);
    shell.style.setProperty("--relax-bg", settings.background);
    shell.style.setProperty("--relax-card", settings.card);
    shell.style.setProperty("--relax-font-scale", String(Number(settings.font) / 100));
    relaxSpeedMultiplier = Number(settings.speed) || RELAX_DEFAULTS.speed;

    $("#relaxWordColor").value = settings.word;
    $("#relaxAccentColor").value = settings.accent;
    $("#relaxBackgroundColor").value = settings.background;
    $("#relaxCardColor").value = settings.card;
    $("#relaxSpeedControl").value = String(settings.speed);
    $("#relaxSpeedValue").textContent = `${Number(settings.speed).toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}${t("speedUnit")}`;
    $("#relaxFontControl").value = String(settings.font);
    $("#relaxFontValue").textContent = `${settings.font}%`;
    const density = Math.min(8, Math.max(1, Number(settings.density) || RELAX_DEFAULTS.density));
    $("#relaxDensityControl").value = String(density);
    $("#relaxDensityValue").textContent = `${density}${t("densityUnit")}`;
    $("#relaxCategoryFilter").value = settings.category;
    $("#relaxModeFilter").value = settings.mode;
    if ($("#relaxQueryFilter").value !== settings.query) $("#relaxQueryFilter").value = settings.query;
    const playOrder = settings.playOrder === "random" ? "random" : "sequential";
    document.querySelectorAll("[data-relax-order]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.relaxOrder === playOrder));
    });
  }

  function updateRelaxSetting(name, value) {
    appState.settings.relax = { ...getRelaxSettings(), [name]: value };
    storage.save(appState);
    applyRelaxSettings();
  }

  function studyTitleLines(title) {
    const text = title.firstChild;
    if (!text) return [];
    const lines = {};
    for (let index = 0; index < text.textContent.length; index += 1) {
      const range = document.createRange();
      range.setStart(text, index);
      range.setEnd(text, index + 1);
      const box = range.getBoundingClientRect();
      if (!box.width) continue;
      const key = Math.round(box.top);
      lines[key] = `${lines[key] || ""}${text.textContent[index]}`;
    }
    return Object.values(lines);
  }

  function fitStudyTerm() {
    const title = $("#studyTitle");
    if (!title) return;
    title.style.removeProperty("font-size");
    if (studyView.hidden || !title.clientWidth) return;
    let size = parseFloat(getComputedStyle(title).fontSize);
    if (!Number.isFinite(size)) return;
    title.style.fontSize = `${size}px`;
    const needsFit = () => title.scrollWidth > title.clientWidth + 1
      || studyTitleLines(title).some((line) => line.trim().length === 1);
    if (!needsFit()) return;
    let low = 12;
    let high = size;
    let best = 12;
    while (high - low > 0.4) {
      const mid = (low + high) / 2;
      title.style.fontSize = `${mid}px`;
      if (needsFit()) high = mid;
      else {
        best = mid;
        low = mid;
      }
    }
    title.style.fontSize = `${best}px`;
    let guard = 0;
    while (needsFit() && best > 12 && guard < 8) {
      best = Math.max(12, best - 0.5);
      title.style.fontSize = `${best}px`;
      guard += 1;
    }
  }

  function applyStudyFontSetting(value = appState.settings.studyFont || STUDY_FONT_DEFAULT) {
    const font = Math.min(150, Math.max(25, Number(value) || STUDY_FONT_DEFAULT));
    $("#studyView").style.setProperty("--study-term-scale", String(font / 100));
    $("#studyFontControl").value = String(font);
    $("#studyFontValue").textContent = `${font}%`;
    fitStudyTerm();
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3600);
  }

  function showView(view) {
    if (view !== relaxView) stopRelaxCards();
    [homeView, studyView, relaxView].forEach((candidate) => { candidate.hidden = candidate !== view; });
    $(".site-header").hidden = view === studyView;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function currentFilters() {
    return {
      category: categoryFilter.value,
      mode: modeFilter.value,
      limit: limitFilter.value,
      query: queryFilter.value.trim(),
    };
  }

  function applyFiltersToForm(filters) {
    if (!filters) return;
    categoryFilter.value = filters.category || "all";
    modeFilter.value = filters.mode || "all";
    limitFilter.value = String(filters.limit || "20");
    queryFilter.value = filters.query || "";
  }

  function filteredItems(filters = currentFilters()) {
    return scheduler.buildQueue(items, appState.items, { ...filters, limit: "all" }, new Date());
  }

  function updateResultCount() {
    const count = filteredItems().length;
    const chosen = limitFilter.value === "all" ? count : Math.min(count, Number(limitFilter.value));
    $("#resultCount").textContent = t("resultCount")(count, chosen);
  }

  function renderDashboard() {
    const summary = storage.summary(appState);
    $("#todayCount").textContent = summary.todayReviewed.toLocaleString(locale());
    $("#masteryRate").textContent = summary.masteryRate;
    $("#streakDays").textContent = summary.streakDays;
    $("#dueCount").textContent = items.filter((item) => scheduler.isDue(appState.items[item.id])).length.toLocaleString(locale());
    $("#termTotal").textContent = t("termTotal")(items.length);

    const progressRoot = $("#categoryProgress");
    progressRoot.replaceChildren();
    for (const category of Object.keys(data.topicGroups)) {
      const categoryItems = items.filter((item) => item.category === category);
      const reviewed = categoryItems.filter((item) => appState.items[item.id]?.reviewCount > 0).length;
      const percent = Math.round((reviewed / categoryItems.length) * 100);
      const row = document.createElement("div");
      row.className = "category-row";
      const label = document.createElement("p");
      label.textContent = categoryLabel(category);
      const track = document.createElement("div");
      track.className = "progress-track";
      const bar = document.createElement("span");
      bar.style.width = `${percent}%`;
      track.append(bar);
      const value = document.createElement("small");
      value.textContent = t("progress")(reviewed, categoryItems.length, percent);
      row.append(label, track, value);
      progressRoot.append(row);
    }

    const last = appState.lastSession;
    continueButton.hidden = !(last && Array.isArray(last.queueIds) && last.index < last.queueIds.length && last.queueIds.some((id) => itemById.has(id)));
    const completed = appState.lastCompletedSession;
    repeatLastButton.hidden = !(completed && Array.isArray(completed.queueIds) && completed.queueIds.some((id) => itemById.has(id)));
    updateResultCount();
  }

  function persistSession() {
    appState.lastSession = {
      queueIds: sessionItems.map((item) => item.id),
      index: sessionIndex,
      filters: currentFilters(),
      updatedAt: new Date().toISOString(),
    };
    storage.save(appState);
  }

  function startSession(filters = currentFilters()) {
    applyFiltersToForm(filters);
    sessionItems = scheduler.buildQueue(items, appState.items, filters, new Date());
    sessionIndex = 0;
    if (!sessionItems.length) {
      showToast(t("emptyQueue"));
      showView(homeView);
      return;
    }
    persistSession();
    showView(studyView);
    renderStudyCard();
  }

  function continueSession() {
    const last = appState.lastSession;
    if (!last) return;
    sessionItems = last.queueIds.map((id) => itemById.get(id)).filter(Boolean);
    sessionIndex = Math.min(last.index || 0, Math.max(0, sessionItems.length - 1));
    applyFiltersToForm(last.filters);
    if (!sessionItems.length) return startSession(last.filters);
    showView(studyView);
    renderStudyCard();
  }

  function repeatLastSession() {
    const completed = appState.lastCompletedSession;
    if (!completed || !Array.isArray(completed.queueIds)) {
      showToast(t("repeatMissing"));
      return;
    }
    sessionItems = completed.queueIds.map((id) => itemById.get(id)).filter(Boolean);
    sessionIndex = 0;
    if (completed.filters) applyFiltersToForm(completed.filters);
    if (!sessionItems.length) {
      showToast(t("emptyQueue"));
      showView(homeView);
      return;
    }
    persistSession();
    showView(studyView);
    renderStudyCard();
  }

  function renderStudyCard() {
    const item = sessionItems[sessionIndex];
    if (!item) return finishSession();
    revealStage = 0;
    isRevealed = false;
    const shown = localizedItem(item);
    $("#studyCategory").textContent = categoryLabel(item.category);
    $("#studyTitle").textContent = shown.title;
    $("#studySummary").textContent = summaryApi.hintFromDescription(shown.description, language);
    $("#studyDescription").textContent = shown.description;
    setRevealPending($("#summaryArea"), true);
    setRevealPending($("#answerArea"), true);
    setStudyActionsPending(true);
    $("#reviewPraise").hidden = true;
    setRevealButtonLabel("summary");
    $("#sessionProgressText").textContent = `${sessionIndex + 1} / ${sessionItems.length}`;
    $("#sessionProgressBar").style.width = `${((sessionIndex + 1) / sessionItems.length) * 100}%`;
    $("#previousButton").disabled = sessionIndex === 0;
    fitStudyTerm();
    const favorite = Boolean(appState.items[item.id]?.favorite);
    const favoriteButton = $("#favoriteButton");
    favoriteButton.textContent = favorite ? "★" : "☆";
    favoriteButton.setAttribute("aria-pressed", String(favorite));
    favoriteButton.setAttribute("aria-label", favorite ? t("favoriteRemove") : t("favoriteAdd"));
    $("#studyTitle").focus({ preventScroll: true });
  }

  function setRevealButtonLabel(stage) {
    const label = $("#revealButtonLabel");
    if (stage === "answer") {
      label.dataset.en = "Show definition";
      label.dataset.ja = "説明を見る";
      label.textContent = t("answer");
      return;
    }
    label.dataset.en = "Show hint";
    label.dataset.ja = "ヒントを見る";
    label.textContent = t("hint");
  }

  function setRevealPending(element, pending) {
    element.classList.toggle("is-pending", pending);
    element.setAttribute("aria-hidden", String(pending));
  }

  function setStudyActionsPending(ratingPending) {
    const revealActions = $("#revealActions");
    const ratingPanel = $("#ratingPanel");
    const revealButton = $("#revealButton");
    revealActions.classList.toggle("is-pending", !ratingPending);
    revealActions.setAttribute("aria-hidden", String(!ratingPending));
    revealButton.disabled = !ratingPending;
    ratingPanel.classList.toggle("is-pending", ratingPending);
    ratingPanel.setAttribute("aria-hidden", String(ratingPending));
    ratingPanel.toggleAttribute("inert", ratingPending);
  }

  function showSummary() {
    if (revealStage !== 0) return;
    revealStage = 1;
    setRevealPending($("#summaryArea"), false);
    setRevealButtonLabel("answer");
    $("#revealButton").focus({ preventScroll: true });
  }

  function advanceReveal() {
    if (revealStage === 0) showSummary();
    else if (revealStage === 1) revealAnswer();
  }

  function revealAnswer() {
    if (revealStage !== 1 || isRevealed) return;
    revealStage = 2;
    isRevealed = true;
    setRevealPending($("#summaryArea"), true);
    setRevealPending($("#answerArea"), false);
    const praise = $("#reviewPraise");
    const praisePool = language === "en" ? reviewPraiseEn : reviewPraise;
    const choices = praisePool.filter((phrase) => phrase !== praise.textContent);
    praise.textContent = choices[Math.floor(Math.random() * choices.length)] || praisePool[0];
    praise.hidden = false;
    setStudyActionsPending(false);
    $(".rating[data-rating='unknown']").focus({ preventScroll: true });
  }

  function rateCurrent(rating) {
    if (!isRevealed) return;
    const item = sessionItems[sessionIndex];
    const progress = scheduler.applyReview(appState.items[item.id], rating, new Date());
    storage.recordReview(appState, item.id, progress, new Date());
    sessionIndex += 1;
    persistSession();
    if (sessionIndex >= sessionItems.length) finishSession();
    else renderStudyCard();
  }

  function finishSession() {
    const queueIds = sessionItems.map((item) => item.id);
    if (queueIds.length) {
      appState.lastCompletedSession = {
        queueIds,
        filters: (appState.lastSession && appState.lastSession.filters) || currentFilters(),
        completedAt: new Date().toISOString(),
      };
    }
    appState.lastSession = null;
    storage.save(appState);
    renderDashboard();
    showView(homeView);
    showToast(t("sessionDone"));
  }

  function leaveSession() {
    persistSession();
    renderDashboard();
    showView(homeView);
    showToast(t("sessionSaved"));
  }

  function toggleCurrentFavorite() {
    const item = sessionItems[sessionIndex];
    if (!item) return;
    const active = storage.toggleFavorite(appState, item.id);
    storage.save(appState);
    $("#favoriteButton").textContent = active ? "★" : "☆";
    $("#favoriteButton").setAttribute("aria-pressed", String(active));
    $("#favoriteButton").setAttribute("aria-label", active ? t("favoriteRemove") : t("favoriteAdd"));
    showToast(active ? t("favoriteOn") : t("favoriteOff"));
  }

  function stopRelaxCards() {
    if (relaxAnimationId !== null) cancelAnimationFrame(relaxAnimationId);
    relaxAnimationId = null;
    relaxResizeObserver?.disconnect();
    relaxResizeObserver = null;
    relaxCards = [];
  }

  function relaxPositionLabel(index, total) {
    return t("relaxPosition")(index, total);
  }

  function updateRelaxProgress(total = relaxPoolSize, index = relaxStartIndex) {
    const slider = $("#relaxProgressControl");
    const output = $("#relaxProgressValue");
    relaxPoolSize = total;
    const max = Math.max(0, total - 1);
    const safe = total ? Math.min(max, Math.max(0, index)) : 0;
    slider.max = String(max);
    slider.disabled = total === 0;
    if (!relaxSeeking) slider.value = String(safe);
    const shown = relaxSeeking ? Number(slider.value) : safe;
    output.textContent = relaxPositionLabel(shown, total);
    slider.setAttribute("aria-valuetext", output.textContent);
  }

  function saveRelaxOffset(index = relaxStartIndex) {
    appState.settings.relax = { ...getRelaxSettings(), offset: index, shownIds: relaxShownIds.slice() };
    storage.save(appState);
  }

  function relaxFilterKey(settings = getRelaxSettings()) {
    return `${settings.category}\n${settings.mode}\n${settings.query}`;
  }

  function relaxPlayOrder(settings = getRelaxSettings()) {
    return settings.playOrder === "random" ? "random" : "sequential";
  }

  function rememberRelaxShown(item) {
    if (!item || relaxPlayOrder() !== "random") return;
    if (!relaxShownIds.includes(item.id)) relaxShownIds.push(item.id);
  }

  function relaxPlaybackItems(source) {
    if (relaxPlayOrder() !== "random") return source;
    const settings = getRelaxSettings();
    const ids = source.map((item) => item.id);
    const key = relaxFilterKey(settings);
    let order = Array.isArray(settings.shuffleIds) ? settings.shuffleIds : [];
    if (settings.shuffleKey !== key || !relaxOrder.isSameSet(order, ids)) {
      order = relaxOrder.shuffle(ids);
      relaxStartIndex = 0;
      relaxShownIds = [];
      appState.settings.relax = { ...settings, playOrder: "random", shuffleIds: order, shuffleKey: key, shownIds: [], offset: 0 };
      storage.save(appState);
    }
    const byId = new Map(source.map((item) => [item.id, item]));
    return order.map((id) => byId.get(id)).filter(Boolean);
  }

  function startNextRandomCycle() {
    const source = relaxContentItems();
    const visibleIds = relaxCards.map((card) => relaxPlayback[card.itemIndex]?.id).filter(Boolean);
    const order = relaxOrder.nextCycle(source.map((item) => item.id), visibleIds);
    const byId = new Map(source.map((item) => [item.id, item]));
    relaxPlayback = order.map((id) => byId.get(id)).filter(Boolean);
    relaxShownIds = [];
    relaxStartIndex = 0;
    relaxNextIndex = 0;
    appState.settings.relax = {
      ...getRelaxSettings(),
      playOrder: "random",
      shuffleIds: order,
      shuffleKey: relaxFilterKey(),
      shownIds: [],
      offset: 0,
    };
    storage.save(appState);
  }

  function takeNextRelaxIndex() {
    if (relaxNextIndex >= relaxPlayback.length) {
      if (relaxPlayOrder() === "random") startNextRandomCycle();
      else relaxNextIndex = 0;
    }
    const index = relaxNextIndex;
    relaxNextIndex += 1;
    return index;
  }

  function scheduleRelaxOffsetSave(index = relaxStartIndex) {
    clearTimeout(relaxOffsetSaveTimer);
    relaxOffsetSaveTimer = setTimeout(() => saveRelaxOffset(index), 400);
  }

  function relaxContentItems() {
    const { category, mode, query } = getRelaxSettings();
    return scheduler.buildQueue(items, appState.items, { category, mode, query, limit: "all" }, new Date());
  }

  function isPhoneLandscapeScreen() {
    return window.innerWidth > window.innerHeight && window.innerHeight <= 540 && window.innerWidth <= 1024;
  }

  function getRelaxLayout(stage) {
    const width = stage.clientWidth;
    const phoneLandscape = isPhoneLandscapeScreen();
    const gap = phoneLandscape ? 8 : width < 640 ? 10 : 16;
    const laneCount = phoneLandscape ? 3 : width < 640 ? 1 : Math.max(2, Math.floor((width + gap) / (270 + gap)));
    const cardWidth = Math.min(310, (width - gap * (laneCount + 1)) / laneCount);
    const occupiedWidth = cardWidth * laneCount + gap * (laneCount - 1);
    const startX = Math.max(gap, (width - occupiedWidth) / 2);
    const positions = Array.from({ length: laneCount }, (_, lane) =>
      startX + lane * (cardWidth + gap),
    );
    return { width, height: stage.clientHeight, laneCount, gap, cardWidth, positions };
  }

  function laneIsClear(lane, y, height, movingCard, buffer = 20) {
    return relaxCards.every((other) => {
      if (other === movingCard || other.lane !== lane) return true;
      return y + height + buffer < other.y || y > other.y + other.height + buffer;
    });
  }

  function moveToAdjacentLane(card, direction, layout) {
    if (layout.laneCount < 2) return false;
    const preferred = card.lane + direction;
    const candidates = [preferred, card.lane - direction].filter(
      (lane, index, array) => lane >= 0 && lane < layout.laneCount && array.indexOf(lane) === index,
    );
    const target = candidates.find((lane) => laneIsClear(lane, card.y, card.height, card));
    if (target === undefined) return false;
    card.lane = target;
    card.element.classList.add("is-dodging");
    setTimeout(() => card.element.classList.remove("is-dodging"), 450);
    return true;
  }

  function clampDropY(card, desiredY, layout) {
    const minY = -Math.max(0, card.height - 28);
    const maxY = Math.max(minY, layout.height - card.height);
    return Math.min(maxY, Math.max(minY, desiredY));
  }

  function pushChainBelow(source, time) {
    const gap = 22;
    let frontier = source.y + source.height + gap;
    const cardsBelow = relaxCards
      .filter((other) =>
        other !== source &&
        other.lane === source.lane &&
        other.y + other.height > source.y,
      )
      .sort((a, b) => a.y - b.y);

    for (const card of cardsBelow) {
      const plannedY = card.pushTargetY ?? card.y;
      if (plannedY >= frontier) break;
      card.pushTargetY = Math.max(card.y, frontier);
      card.cascadeUntil = Math.max(card.cascadeUntil || 0, time + 1800);
      card.manualPaused = false;
      card.element.classList.remove("is-paused");
      card.element.classList.add("is-pushed");
      frontier = card.pushTargetY + card.height + gap;
    }
  }

  function attachFlickInteraction(card, getLayout) {
    let start = null;
    let clickTimer = null;
    let suppressClickUntil = 0;
    card.element.addEventListener("pointerdown", (event) => {
      start = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        cardX: card.x,
        cardY: card.y,
        moved: false,
      };
      card.dragging = true;
      card.element.classList.add("is-dragging");
      card.element.setPointerCapture?.(event.pointerId);
    });
    card.element.addEventListener("pointermove", (event) => {
      if (!start || !card.dragging) return;
      const layout = getLayout();
      const dx = event.clientX - start.pointerX;
      const dy = event.clientY - start.pointerY;
      if (Math.hypot(dx, dy) > 6) start.moved = true;
      card.x = Math.min(layout.width - layout.cardWidth - layout.gap, Math.max(layout.gap, start.cardX + dx));
      card.y = Math.min(layout.height - 28, Math.max(-card.height + 28, start.cardY + dy));
      card.element.style.transform = `translate3d(${card.x}px, ${card.y}px, 0)`;
    });
    card.element.addEventListener("pointerup", (event) => {
      if (!start) return;
      const layout = getLayout();
      if (start.moved) {
        const desiredLane = layout.positions.reduce((best, position, lane) =>
          Math.abs(position - card.x) < Math.abs(layout.positions[best] - card.x) ? lane : best,
        0);
        card.lane = desiredLane;
        card.y = clampDropY(card, card.y, layout);
        card.x = layout.positions[card.lane];
        pushChainBelow(card, performance.now());
        card.element.classList.add("is-dodging");
        setTimeout(() => card.element.classList.remove("is-dodging"), 450);
        suppressClickUntil = performance.now() + 280;
      }
      card.dragging = false;
      card.element.classList.remove("is-dragging");
      start = null;
    });
    card.element.addEventListener("click", () => {
      if (performance.now() < suppressClickUntil) return;
      clearTimeout(clickTimer);
      clickTimer = setTimeout(() => {
        card.manualPaused = !card.manualPaused;
        card.permanentBoost = false;
        card.element.classList.toggle("is-paused", card.manualPaused);
        card.element.classList.remove("is-permanent-boost");
      }, 240);
    });
    card.element.addEventListener("dblclick", (event) => {
      event.preventDefault();
      clearTimeout(clickTimer);
      card.manualPaused = false;
      card.permanentBoost = true;
      card.element.classList.remove("is-paused");
      card.element.classList.add("is-permanent-boost");
    });
    card.element.addEventListener("pointercancel", () => {
      card.dragging = false;
      card.element.classList.remove("is-dragging");
      start = null;
    });
    card.element.addEventListener("keydown", (event) => {
      const layout = getLayout();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        moveToAdjacentLane(card, event.key === "ArrowRight" ? 1 : -1, layout);
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        card.manualPaused = false;
        card.permanentBoost = true;
        card.element.classList.remove("is-paused");
        card.element.classList.add("is-permanent-boost");
      }
      if (event.key === " ") {
        event.preventDefault();
        card.manualPaused = !card.manualPaused;
        card.permanentBoost = false;
        card.element.classList.toggle("is-paused", card.manualPaused);
        card.element.classList.remove("is-permanent-boost");
      }
    });
  }

  function renderRelaxCards() {
    stopRelaxCards();
    const stage = $("#matrixStage");
    stage.replaceChildren();
    let layout = getRelaxLayout(stage);
    const source = relaxContentItems();
    const pool = relaxPlaybackItems(source);
    relaxPlayback = pool;
    $("#relaxContentCount").textContent = t("relaxCount")(pool.length);
    if (!pool.length) {
      relaxStartIndex = 0;
      relaxNextIndex = 0;
      relaxShownIds = [];
      updateRelaxProgress(0, 0);
      const empty = document.createElement("p");
      empty.className = "relax-empty";
      empty.textContent = t("relaxEmpty");
      stage.append(empty);
      return;
    }
    const randomOrder = relaxPlayOrder() === "random";
    relaxStartIndex = Math.min(relaxStartIndex, pool.length - 1);
    updateRelaxProgress(pool.length, relaxStartIndex);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cardsPerLane = Math.min(8, Math.max(1, Number(getRelaxSettings().density) || RELAX_DEFAULTS.density));
    const remaining = pool.length - relaxStartIndex;
    const visibleCount = Math.min(pool.length, layout.laneCount * cardsPerLane, randomOrder ? remaining : pool.length);
    const sample = Array.from({ length: visibleCount }, (_, index) => (
      randomOrder ? pool[relaxStartIndex + index] : pool[(relaxStartIndex + index) % pool.length]
    ));
    relaxNextIndex = randomOrder ? relaxStartIndex + visibleCount : (relaxStartIndex + visibleCount) % pool.length;
    if (randomOrder) {
      relaxShownIds = pool.slice(0, relaxStartIndex + visibleCount).map((item) => item.id);
      saveRelaxOffset(relaxStartIndex);
    }
    sample.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "flow-card";
      card.tabIndex = 0;
      const shown = localizedItem(item);
      const title = document.createElement("strong");
      title.textContent = shown.title;
      const description = document.createElement("p");
      description.textContent = shown.description;
      card.append(title, description);
      stage.append(card);
      const lane = index % layout.laneCount;
      const slot = Math.floor(index / layout.laneCount);
      const state = {
        element: card,
        itemIndex: randomOrder ? relaxStartIndex + index : (relaxStartIndex + index) % pool.length,
        lane,
        x: layout.positions[lane],
        y: slot * Math.max(170, layout.height / cardsPerLane) - 120 - lane * 34,
        height: card.offsetHeight,
        baseSpeed: 28 + (index % 5) * 7,
        boostUntil: 0,
        cascadeUntil: 0,
        pushTargetY: null,
        manualPaused: false,
        permanentBoost: false,
        dragging: false,
      };
      card.style.width = `${layout.cardWidth}px`;
      relaxCards.push(state);
      attachFlickInteraction(state, () => layout);
    });

    if (reducedMotion) {
      stage.classList.add("reduced-motion");
      return;
    }
    stage.classList.remove("reduced-motion");

    let previousTime = performance.now();
    function animate(time) {
      const elapsed = Math.min(.05, Math.max(0, (time - previousTime) / 1000));
      previousTime = time;

      for (const card of relaxCards) {
        card.height = card.element.offsetHeight;
        if (card.dragging) {
          card.element.style.transform = `translate3d(${card.x}px, ${card.y}px, 0)`;
          continue;
        }
        const cascading = card.pushTargetY !== null || time < card.cascadeUntil;
        const boosted = card.permanentBoost || time < card.boostUntil || cascading;
        let speed = card.baseSpeed * relaxSpeedMultiplier * (card.permanentBoost ? 2.2 : boosted ? 2.7 : 1);

        if (card.pushTargetY !== null) {
          card.y = Math.min(card.pushTargetY, card.y + Math.max(180 * relaxSpeedMultiplier, speed) * elapsed);
          if (card.y >= card.pushTargetY - .5) {
            card.pushTargetY = null;
            card.element.classList.remove("is-pushed");
          }
        }
        const ahead = relaxCards
          .filter((other) => other !== card && other.lane === card.lane && other.y > card.y)
          .sort((a, b) => a.y - b.y)[0];

        if (ahead) {
          const freeSpace = ahead.y - (card.y + card.height);
          const aheadSpeed = ahead.baseSpeed * relaxSpeedMultiplier * (ahead.permanentBoost ? 2.2 : time < ahead.boostUntil ? 2.7 : 1);
          if (freeSpace < 44 && speed > aheadSpeed) {
            if (cascading) {
              pushChainBelow(card, time);
            } else {
              const direction = card.lane === layout.laneCount - 1 ? -1 : 1;
              if (!moveToAdjacentLane(card, direction, layout)) {
                speed = Math.min(speed, aheadSpeed);
                card.y = Math.min(card.y, ahead.y - card.height - 20);
              }
            }
          }
        }

        const paused = card.manualPaused && !cascading;
        if (!paused && card.pushTargetY === null) card.y += speed * elapsed;
        const targetX = layout.positions[Math.min(card.lane, layout.laneCount - 1)];
        card.x += (targetX - card.x) * Math.min(1, elapsed * 7);

        if (card.y > layout.height + 40) {
          const laneTop = Array.from({ length: layout.laneCount }, (_, lane) => {
            const values = relaxCards.filter((other) => other !== card && other.lane === lane).map((other) => other.y);
            return values.length ? Math.min(...values) : 0;
          });
          card.lane = laneTop.indexOf(Math.max(...laneTop));
          card.x = layout.positions[card.lane];
          card.y = Math.min(-card.height - 30, laneTop[card.lane] - card.height - 70);
          card.baseSpeed = 28 + Math.random() * 30;
          card.boostUntil = 0;
          card.cascadeUntil = 0;
          card.pushTargetY = null;
          card.manualPaused = false;
          card.permanentBoost = false;
          card.element.classList.remove("is-paused", "is-permanent-boost", "is-pushed");
          card.itemIndex = takeNextRelaxIndex();
          const playback = relaxPlayback;
          relaxStartIndex = relaxPlayOrder() === "random"
            ? Math.max(0, relaxNextIndex - relaxCards.length)
            : (relaxNextIndex - relaxCards.length + playback.length) % playback.length;
          updateRelaxProgress(playback.length, relaxStartIndex);
          const nextItem = playback[card.itemIndex];
          rememberRelaxShown(nextItem);
          scheduleRelaxOffsetSave(relaxStartIndex);
          const shownItem = localizedItem(nextItem);
          card.element.querySelector("strong").textContent = shownItem.title;
          card.element.querySelector("p").textContent = shownItem.description;
        }
        card.element.style.transform = `translate3d(${card.x}px, ${card.y}px, 0)`;
      }
      relaxAnimationId = requestAnimationFrame(animate);
    }
    relaxAnimationId = requestAnimationFrame(animate);

    relaxResizeObserver = new ResizeObserver(() => {
      const nextLayout = getRelaxLayout(stage);
      const laneCountChanged = nextLayout.laneCount !== layout.laneCount;
      layout = nextLayout;
      relaxCards.forEach((card, index) => {
        card.lane = laneCountChanged ? index % layout.laneCount : Math.min(card.lane, layout.laneCount - 1);
        card.x = layout.positions[card.lane];
        card.element.style.width = `${layout.cardWidth}px`;
      });
    });
    relaxResizeObserver.observe(stage);
  }

  function showHome() {
    renderDashboard();
    showView(homeView);
  }

  Object.entries(CATEGORY_LABELS).forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = categoryLabel(value);
    categoryFilter.append(option);
  });

  $("#studyForm").addEventListener("submit", (event) => { event.preventDefault(); startSession(); });
  $("#startQuickButton").addEventListener("click", () => startSession(currentFilters()));
  continueButton.addEventListener("click", continueSession);
  repeatLastButton.addEventListener("click", repeatLastSession);
  $("#revealButton").addEventListener("click", advanceReveal);
  $("#ratingPanel").addEventListener("click", (event) => {
    const button = event.target.closest("[data-rating]");
    if (button) rateCurrent(button.dataset.rating);
  });
  $("#favoriteButton").addEventListener("click", toggleCurrentFavorite);
  $("#previousButton").addEventListener("click", () => {
    if (sessionIndex > 0) { sessionIndex -= 1; persistSession(); renderStudyCard(); }
  });
  $("#endStudyButton").addEventListener("click", leaveSession);
  $("#homeButton").addEventListener("click", () => studyView.hidden ? showHome() : leaveSession());
  $("#relaxNavButton").addEventListener("click", () => { showView(relaxView); renderRelaxCards(); });
  $("#relaxBackButton").addEventListener("click", showHome);
  const relaxColorInputs = {
    relaxWordColor: "word",
    relaxAccentColor: "accent",
    relaxBackgroundColor: "background",
    relaxCardColor: "card",
  };
  Object.entries(relaxColorInputs).forEach(([id, setting]) => {
    $(`#${id}`).addEventListener("input", (event) => updateRelaxSetting(setting, event.target.value));
  });
  $("#resetRelaxColors").addEventListener("click", () => {
    const current = getRelaxSettings();
    appState.settings.relax = {
      ...current,
      ...themeRelaxColors(),
    };
    storage.save(appState);
    applyRelaxSettings();
  });
  Object.entries(CATEGORY_LABELS).forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = categoryLabel(value);
    $("#relaxCategoryFilter").append(option);
  });
  function updateRelaxContent(name, value) {
    relaxStartIndex = 0;
    relaxShownIds = [];
    updateRelaxSetting(name, value);
    appState.settings.relax = { ...getRelaxSettings(), offset: 0, shuffleIds: [], shuffleKey: "", shownIds: [] };
    storage.save(appState);
    if (!relaxView.hidden) renderRelaxCards();
  }

  function setRelaxPlayOrder(order) {
    const next = order === "random" ? "random" : "sequential";
    if (relaxPlayOrder() === next) return;
    relaxStartIndex = 0;
    relaxShownIds = [];
    appState.settings.relax = {
      ...getRelaxSettings(),
      playOrder: next,
      offset: 0,
      shuffleIds: [],
      shuffleKey: "",
      shownIds: [],
    };
    storage.save(appState);
    applyRelaxSettings();
    if (!relaxView.hidden) renderRelaxCards();
  }
  let relaxQueryTimer = null;
  $("#relaxCategoryFilter").addEventListener("change", (event) => updateRelaxContent("category", event.target.value));
  $("#relaxModeFilter").addEventListener("change", (event) => updateRelaxContent("mode", event.target.value));
  $("#relaxQueryFilter").addEventListener("input", (event) => {
    clearTimeout(relaxQueryTimer);
    relaxQueryTimer = setTimeout(() => updateRelaxContent("query", event.target.value.trim()), 300);
  });
  $("#relaxDensityControl").addEventListener("input", (event) => {
    updateRelaxSetting("density", Number(event.target.value));
    if (!relaxView.hidden) renderRelaxCards();
  });
  $("#relaxOrder").addEventListener("click", (event) => {
    const button = event.target.closest("[data-relax-order]");
    if (button) setRelaxPlayOrder(button.dataset.relaxOrder);
  });
  const relaxProgressControl = $("#relaxProgressControl");
  relaxProgressControl.addEventListener("pointerdown", () => { relaxSeeking = true; });
  relaxProgressControl.addEventListener("input", (event) => {
    relaxSeeking = true;
    relaxStartIndex = Number(event.target.value) || 0;
    updateRelaxProgress(relaxPoolSize, relaxStartIndex);
    if (seekFramePending()) return;
    relaxSeekFrame = requestAnimationFrame(() => {
      relaxSeekFrame = null;
      if (!relaxView.hidden) renderRelaxCards();
    });
  });
  function finishRelaxSeek() {
    if (!relaxSeeking) return;
    relaxSeeking = false;
    saveRelaxOffset(relaxStartIndex);
    updateRelaxProgress(relaxPoolSize, relaxStartIndex);
  }
  relaxProgressControl.addEventListener("change", finishRelaxSeek);
  relaxProgressControl.addEventListener("pointerup", finishRelaxSeek);
  relaxProgressControl.addEventListener("pointercancel", finishRelaxSeek);
  function seekFramePending() {
    return relaxSeekFrame !== null;
  }
  $("#relaxSpeedControl").addEventListener("input", (event) => updateRelaxSetting("speed", Number(event.target.value)));
  $("#relaxFontControl").addEventListener("input", (event) => updateRelaxSetting("font", Number(event.target.value)));
  $("#studyFontControl").addEventListener("input", (event) => {
    appState.settings.studyFont = Number(event.target.value);
    storage.save(appState);
    applyStudyFontSetting();
  });
  $("#relaxFullscreenButton").addEventListener("click", async () => {
    const shell = $("#matrixShell");
    try {
      if (document.fullscreenElement === shell) await document.exitFullscreen();
      else if (shell.requestFullscreen) await shell.requestFullscreen();
    } catch (_) {
      showToast(t("fullscreenFail"));
    }
  });
  const RELAX_CONTROLS_HIDE_MS = 2000;
  const RELAX_REVEAL_ZONE_PX = 80;
  let relaxControlsTimer = null;
  function relaxFullscreenActive() {
    return document.fullscreenElement === $("#matrixShell");
  }
  function scheduleRelaxControlsHide() {
    clearTimeout(relaxControlsTimer);
    relaxControlsTimer = setTimeout(() => {
      const deck = $("#relaxControlDeck");
      const order = $("#relaxOrder");
      if (!relaxFullscreenActive()) return;
      if (deck.matches(":hover") || deck.contains(document.activeElement) || order.matches(":hover") || order.contains(document.activeElement)) return scheduleRelaxControlsHide();
      $("#matrixShell").classList.add("controls-hidden");
    }, RELAX_CONTROLS_HIDE_MS);
  }
  function revealRelaxControls() {
    $("#matrixShell").classList.remove("controls-hidden");
    scheduleRelaxControlsHide();
  }
  function handleRelaxTopPointer(event) {
    if (!relaxFullscreenActive()) return;
    const shell = $("#matrixShell");
    const deckBottom = shell.classList.contains("controls-hidden") ? 0 : $("#relaxControlDeck").getBoundingClientRect().bottom;
    if (event.clientY <= Math.max(RELAX_REVEAL_ZONE_PX, deckBottom)) revealRelaxControls();
  }
  $("#matrixShell").addEventListener("pointermove", handleRelaxTopPointer);
  $("#matrixShell").addEventListener("pointerdown", handleRelaxTopPointer);
  $("#relaxControlDeck").addEventListener("focusin", () => { if (relaxFullscreenActive()) revealRelaxControls(); });
  $("#relaxOrder").addEventListener("focusin", () => { if (relaxFullscreenActive()) revealRelaxControls(); });
  $("#relaxOrder").addEventListener("pointerdown", () => { if (relaxFullscreenActive()) revealRelaxControls(); });
  document.addEventListener("fullscreenchange", () => {
    const active = relaxFullscreenActive();
    const button = $("#relaxFullscreenButton");
    button.textContent = active ? t("fullscreenExit") : t("fullscreenEnter");
    button.setAttribute("aria-pressed", String(active));
    if (active) revealRelaxControls();
    else {
      clearTimeout(relaxControlsTimer);
      $("#matrixShell").classList.remove("controls-hidden");
    }
  });
  [categoryFilter, modeFilter, limitFilter].forEach((element) => element.addEventListener("change", updateResultCount));
  queryFilter.addEventListener("input", updateResultCount);
  $("#resetButton").addEventListener("click", () => {
    if (!confirm(t("resetConfirm"))) return;
    const keptLanguage = language;
    const keptTheme = theme;
    const keptTextColor = textColor;
    appState = storage.reset();
    appState.settings.language = keptLanguage;
    appState.settings.theme = keptTheme;
    appState.settings.textColor = keptTextColor;
    relaxStartIndex = 0;
    storage.save(appState);
    applyTheme(keptTheme, { persist: false });
    applyTextColor(keptTextColor, { persist: false });
    applyRelaxSettings();
    applyStudyFontSetting();
    renderDashboard();
    showView(homeView);
    showToast(t("resetDone"));
  });

  document.addEventListener("keydown", (event) => {
    if (studyView.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === "Space" && revealStage < 2) { event.preventDefault(); advanceReveal(); }
    if (isRevealed && ["1", "2", "3"].includes(event.key)) {
      rateCurrent({ "1": "unknown", "2": "unsure", "3": "known" }[event.key]);
    }
    if (event.key.toLowerCase() === "f") toggleCurrentFavorite();
    if (event.key === "Escape") leaveSession();
  });

  function refreshLocalizedView() {
    applyStaticLanguage();
    applyTheme(theme, { persist: false, swapRelax: false });
    applyTextColor(textColor, { persist: false });
    applyRelaxSettings();
    applyStudyFontSetting();
    renderDashboard();
    if (!studyView.hidden && sessionItems.length) {
      const stage = revealStage;
      renderStudyCard();
      if (stage >= 1) showSummary();
      if (stage >= 2) revealAnswer();
    }
    if (!relaxView.hidden) renderRelaxCards();
  }

  function setLanguage(nextLanguage) {
    language = nextLanguage === "en" ? "en" : "ja";
    appState.settings.language = language;
    storage.save(appState);
    refreshLocalizedView();
  }

  rememberJapaneseCopy();
  $("#languageButton").addEventListener("click", () => setLanguage(language === "en" ? "ja" : "en"));
  $("#themeButton").addEventListener("click", () => {
    applyTheme(theme === "light" ? "dark" : "light");
    applyRelaxSettings();
    if (!relaxView.hidden) renderRelaxCards();
  });
  document.querySelectorAll(".text-color-picker").forEach((picker) => {
    picker.addEventListener("click", (event) => {
      const button = event.target.closest("[data-text-color]");
      if (button) applyTextColor(button.dataset.textColor);
    });
  });

  window.addEventListener("resize", () => fitStudyTerm());
  if (document.fonts?.ready) document.fonts.ready.then(() => fitStudyTerm());

  language = appState.settings.language === "en" ? "en" : "ja";
  relaxStartIndex = Math.max(0, Number(appState.settings.relax?.offset) || 0);
  relaxShownIds = Array.isArray(appState.settings.relax?.shownIds) ? appState.settings.relax.shownIds.slice() : [];
  applyTheme(appState.settings.theme === "dark" ? "dark" : "light", { persist: false });
  applyTextColor(appState.settings.textColor || "black", { persist: false });
  if (appState.recoveryWarning) showToast(language === "en" ? t("recovery") : appState.recoveryWarning);
  refreshLocalizedView();
})();
