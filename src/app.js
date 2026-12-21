(function () {
  "use strict";

  const data = globalThis.RecallMatrixKnowledge;
  const scheduler = globalThis.RecallScheduler;
  const storage = globalThis.RecallStorage;
  if (!data || !scheduler || !storage) throw new Error("Recall Matrixの初期化に必要なファイルを読み込めませんでした。");

  const CATEGORY_LABELS = {
    ai: "AI・G検定",
    applied: "応用情報・基礎技術",
    security: "セキュリティ",
    infrastructure: "ネットワーク・DB・クラウド",
    governance: "法務・倫理・マネジメント",
  };

  function stableHash(value) {
    let hash = 0x811c9dc5;
    for (const char of value.normalize("NFKC")) {
      hash ^= char.codePointAt(0);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(36);
  }

  const items = Object.entries(data.topicGroups).flatMap(([category, topics]) =>
    topics.map(([title, description]) => ({
      id: `${category}:${stableHash(`${category}:${title}`)}`,
      category,
      title,
      description,
      tags: [],
    })),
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
  const toast = $("#toast");
  let appState = storage.load();
  let sessionItems = [];
  let sessionIndex = 0;
  let isRevealed = false;
  let toastTimer = null;
  let relaxAnimationId = null;
  let relaxResizeObserver = null;
  let relaxCards = [];

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3600);
  }

  function showView(view) {
    if (view !== relaxView) stopRelaxCards();
    [homeView, studyView, relaxView].forEach((candidate) => { candidate.hidden = candidate !== view; });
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
    $("#resultCount").textContent = `${count.toLocaleString("ja-JP")}件中 ${chosen.toLocaleString("ja-JP")}件を学習`;
  }

  function renderDashboard() {
    const summary = storage.summary(appState);
    $("#todayCount").textContent = summary.todayReviewed.toLocaleString("ja-JP");
    $("#masteryRate").textContent = summary.masteryRate;
    $("#streakDays").textContent = summary.streakDays;
    $("#dueCount").textContent = items.filter((item) => scheduler.isDue(appState.items[item.id])).length.toLocaleString("ja-JP");
    $("#termTotal").textContent = `収録用語 ${items.length.toLocaleString("ja-JP")}件`;

    const progressRoot = $("#categoryProgress");
    progressRoot.replaceChildren();
    for (const category of Object.keys(data.topicGroups)) {
      const categoryItems = items.filter((item) => item.category === category);
      const reviewed = categoryItems.filter((item) => appState.items[item.id]?.reviewCount > 0).length;
      const percent = Math.round((reviewed / categoryItems.length) * 100);
      const row = document.createElement("div");
      row.className = "category-row";
      const label = document.createElement("p");
      label.textContent = CATEGORY_LABELS[category] || category;
      const track = document.createElement("div");
      track.className = "progress-track";
      const bar = document.createElement("span");
      bar.style.width = `${percent}%`;
      track.append(bar);
      const value = document.createElement("small");
      value.textContent = `${reviewed} / ${categoryItems.length}（${percent}%）`;
      row.append(label, track, value);
      progressRoot.append(row);
    }

    const last = appState.lastSession;
    continueButton.hidden = !(last && Array.isArray(last.queueIds) && last.index < last.queueIds.length && last.queueIds.some((id) => itemById.has(id)));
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
      showToast("条件に一致する学習項目がありません。条件を変更してください。");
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

  function renderStudyCard() {
    const item = sessionItems[sessionIndex];
    if (!item) return finishSession();
    isRevealed = false;
    $("#studyCategory").textContent = CATEGORY_LABELS[item.category] || item.category;
    $("#studyTitle").textContent = item.title;
    $("#studyDescription").textContent = item.description;
    $("#answerArea").hidden = true;
    $("#ratingPanel").hidden = true;
    $("#revealButton").hidden = false;
    $("#sessionProgressText").textContent = `${sessionIndex + 1} / ${sessionItems.length}`;
    $("#sessionProgressBar").style.width = `${((sessionIndex + 1) / sessionItems.length) * 100}%`;
    $("#previousButton").disabled = sessionIndex === 0;
    const favorite = Boolean(appState.items[item.id]?.favorite);
    const favoriteButton = $("#favoriteButton");
    favoriteButton.textContent = favorite ? "★" : "☆";
    favoriteButton.setAttribute("aria-pressed", String(favorite));
    favoriteButton.setAttribute("aria-label", favorite ? "お気に入りから外す" : "お気に入りに追加");
    $("#studyTitle").focus({ preventScroll: true });
  }

  function revealAnswer() {
    if (isRevealed) return;
    isRevealed = true;
    $("#answerArea").hidden = false;
    $("#ratingPanel").hidden = false;
    $("#revealButton").hidden = true;
    $(".rating[data-rating='unknown']").focus();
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
    appState.lastSession = null;
    storage.save(appState);
    renderDashboard();
    showView(homeView);
    showToast("セッションを完了しました。おつかれさまでした。");
  }

  function leaveSession() {
    persistSession();
    renderDashboard();
    showView(homeView);
    showToast("学習位置を保存しました。");
  }

  function toggleCurrentFavorite() {
    const item = sessionItems[sessionIndex];
    if (!item) return;
    const active = storage.toggleFavorite(appState, item.id);
    storage.save(appState);
    $("#favoriteButton").textContent = active ? "★" : "☆";
    $("#favoriteButton").setAttribute("aria-pressed", String(active));
    $("#favoriteButton").setAttribute("aria-label", active ? "お気に入りから外す" : "お気に入りに追加");
    showToast(active ? "お気に入りに追加しました。" : "お気に入りから外しました。");
  }

  function stopRelaxCards() {
    if (relaxAnimationId !== null) cancelAnimationFrame(relaxAnimationId);
    relaxAnimationId = null;
    relaxResizeObserver?.disconnect();
    relaxResizeObserver = null;
    relaxCards = [];
  }

  function getRelaxLayout(stage) {
    const width = stage.clientWidth;
    const laneCount = width < 540 ? 1 : width < 900 ? 2 : 3;
    const gap = width < 540 ? 10 : 16;
    const cardWidth = Math.min(310, (width - gap * (laneCount + 1)) / laneCount);
    const positions = Array.from({ length: laneCount }, (_, lane) =>
      gap + lane * (cardWidth + gap),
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

  function findDropPosition(card, desiredLane, desiredY, layout) {
    const lanes = Array.from({ length: layout.laneCount }, (_, lane) => lane)
      .sort((a, b) => Math.abs(a - desiredLane) - Math.abs(b - desiredLane));
    const minY = -Math.max(0, card.height - 28);
    const maxY = Math.max(minY, layout.height - card.height);
    const clampedY = Math.min(maxY, Math.max(minY, desiredY));

    for (const lane of lanes) {
      const others = relaxCards.filter((other) => other !== card && other.lane === lane);
      const candidates = [
        clampedY,
        ...others.flatMap((other) => [
          other.y - card.height - 24,
          other.y + other.height + 24,
        ]),
      ]
        .map((y) => Math.min(maxY, Math.max(minY, y)))
        .sort((a, b) => Math.abs(a - clampedY) - Math.abs(b - clampedY));
      const y = candidates.find((candidate) => laneIsClear(lane, candidate, card.height, card, 18));
      if (y !== undefined) return { lane, y };
    }
    return { lane: Math.min(layout.laneCount - 1, Math.max(0, desiredLane)), y: clampedY };
  }

  function attachFlickInteraction(card, getLayout) {
    let start = null;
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
        const dropped = findDropPosition(card, desiredLane, card.y, layout);
        card.lane = dropped.lane;
        card.y = dropped.y;
        card.element.classList.add("is-dodging");
        setTimeout(() => card.element.classList.remove("is-dodging"), 450);
      } else {
        card.boostUntil = performance.now() + 900;
        card.element.classList.add("is-boosted");
        setTimeout(() => card.element.classList.remove("is-boosted"), 900);
      }
      card.dragging = false;
      card.element.classList.remove("is-dragging");
      start = null;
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
        card.boostUntil = performance.now() + 900;
      }
    });
  }

  function renderRelaxCards() {
    stopRelaxCards();
    const stage = $("#matrixStage");
    stage.replaceChildren();
    let layout = getRelaxLayout(stage);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cardsPerLane = reducedMotion ? 3 : 4;
    const sample = [...items].sort(() => Math.random() - .5).slice(0, layout.laneCount * cardsPerLane);
    sample.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "flow-card";
      card.tabIndex = 0;
      const title = document.createElement("strong");
      title.textContent = item.title;
      const description = document.createElement("p");
      description.textContent = item.description;
      card.append(title, description);
      stage.append(card);
      const lane = index % layout.laneCount;
      const slot = Math.floor(index / layout.laneCount);
      const state = {
        element: card,
        lane,
        x: layout.positions[lane],
        y: slot * Math.max(170, layout.height / cardsPerLane) - 120 - lane * 34,
        height: card.offsetHeight,
        baseSpeed: 28 + (index % 5) * 7,
        boostUntil: 0,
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
        const boosted = time < card.boostUntil;
        let speed = card.baseSpeed * (boosted ? 2.7 : 1);
        const ahead = relaxCards
          .filter((other) => other !== card && other.lane === card.lane && other.y > card.y)
          .sort((a, b) => a.y - b.y)[0];

        if (ahead) {
          const freeSpace = ahead.y - (card.y + card.height);
          const aheadSpeed = ahead.baseSpeed * (time < ahead.boostUntil ? 2.7 : 1);
          if (freeSpace < 44 && speed > aheadSpeed) {
            const direction = card.lane === layout.laneCount - 1 ? -1 : 1;
            if (!moveToAdjacentLane(card, direction, layout)) {
              speed = Math.min(speed, aheadSpeed);
              card.y = Math.min(card.y, ahead.y - card.height - 20);
            }
          }
        }

        const paused = (card.element.matches(":hover") || document.activeElement === card.element) && !boosted;
        if (!paused) card.y += speed * elapsed;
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
          const nextItem = items[Math.floor(Math.random() * items.length)];
          card.element.querySelector("strong").textContent = nextItem.title;
          card.element.querySelector("p").textContent = nextItem.description;
        }
        card.element.style.transform = `translate3d(${card.x}px, ${card.y}px, 0)`;
      }
      relaxAnimationId = requestAnimationFrame(animate);
    }
    relaxAnimationId = requestAnimationFrame(animate);

    relaxResizeObserver = new ResizeObserver(() => {
      layout = getRelaxLayout(stage);
      relaxCards.forEach((card) => {
        card.lane = Math.min(card.lane, layout.laneCount - 1);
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
    option.textContent = label;
    categoryFilter.append(option);
  });

  $("#studyForm").addEventListener("submit", (event) => { event.preventDefault(); startSession(); });
  $("#startQuickButton").addEventListener("click", () => startSession(currentFilters()));
  continueButton.addEventListener("click", continueSession);
  $("#revealButton").addEventListener("click", revealAnswer);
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
  [categoryFilter, modeFilter, limitFilter].forEach((element) => element.addEventListener("change", updateResultCount));
  queryFilter.addEventListener("input", updateResultCount);
  $("#resetButton").addEventListener("click", () => {
    if (!confirm("すべての学習履歴、お気に入り、設定を削除します。この操作は元に戻せません。続けますか？")) return;
    appState = storage.reset();
    renderDashboard();
    showView(homeView);
    showToast("学習履歴を初期化しました。");
  });

  document.addEventListener("keydown", (event) => {
    if (studyView.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === "Space" && !isRevealed) { event.preventDefault(); revealAnswer(); }
    if (isRevealed && ["1", "2", "3"].includes(event.key)) {
      rateCurrent({ "1": "unknown", "2": "unsure", "3": "known" }[event.key]);
    }
    if (event.key.toLowerCase() === "f") toggleCurrentFavorite();
    if (event.key === "Escape") leaveSession();
  });

  if (appState.recoveryWarning) showToast(appState.recoveryWarning);
  renderDashboard();
})();
