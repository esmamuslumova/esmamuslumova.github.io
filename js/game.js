(() => {
  const game = document.querySelector("#story-game");
  if (!game) {
    return;
  }

  const mapToggle = game.querySelector("#story-map-toggle");
  const mapMenu = game.querySelector("#story-map-menu");
  const mapStops = game.querySelector("#story-map-stops");
  const chaptersList = game.querySelector("#story-chapters");
  const playArea = game.querySelector("#story-play-area");
  const listView = game.querySelector("#story-list-view");
  const viewToggle = game.querySelector("#story-view-toggle");
  const viewport = game.querySelector("#story-viewport");
  const world = game.querySelector("#story-world");
  const checkpoints = game.querySelector("#story-checkpoints");
  const character = game.querySelector("#story-character");
  const checkpointCard = game.querySelector("#checkpoint-card");
  const checkpointLabel = game.querySelector("#checkpoint-label");
  const checkpointTitle = game.querySelector("#checkpoint-title");
  const checkpointDetails = game.querySelector("#checkpoint-details");
  const checkpointReward = game.querySelector("#checkpoint-reward");
  const checkpointContinue = game.querySelector("#checkpoint-continue");
  const checkpointClose = game.querySelector("#checkpoint-close");
  const resetButton = game.querySelector("#story-reset");
  const xpProgress = game.querySelector("#story-xp-progress");
  const xpLabel = game.querySelector("#story-xp-label");
  const levelLabel = game.querySelector("#story-level");
  const characterLevel = game.querySelector("#character-level");
  const characterXP = game.querySelector("#character-xp");
  const characterChapters = game.querySelector("#character-chapters");
  const characterCurrent = game.querySelector("#character-current");
  const badges = [...game.querySelectorAll(".achievement-badge")];
  const clouds = game.querySelector("#story-clouds");
  const skyline = game.querySelector("#story-skyline");
  const hills = game.querySelector("#story-hills");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const requiredElements = [
    mapToggle, mapMenu, mapStops, chaptersList, playArea, listView, viewToggle, viewport, world, checkpoints,
    character, checkpointCard, checkpointLabel, checkpointTitle, checkpointDetails,
    checkpointReward, checkpointContinue, checkpointClose, resetButton, xpProgress,
    xpLabel, levelLabel, characterLevel, characterXP, characterChapters, characterCurrent,
    clouds, skyline, hills,
  ];
  if (requiredElements.some((element) => !element)) {
    console.error("The story game could not start because required page elements are missing.");
    return;
  }

  const WORLD_WIDTH = 2600;
  const CHARACTER_WIDTH = 64;
  const START_X = 72;
  const WALK_SPEED = 260;
  const XP_PER_CHAPTER = 100;
  const XP_KEY = "asma-portfolio-xp";
  const PROGRESS_KEY = "asma-portfolio-story-progress";
  const chapters = [...chaptersList.querySelectorAll("li")].map((item, index) => {
    const heading = item.querySelector("h4")?.cloneNode(true);
    heading?.querySelector(".in-progress-label")?.remove();
    return {
      index,
      x: Number(item.dataset.worldX),
      title: heading?.textContent.trim() ?? "",
      details: [...item.querySelectorAll("p")].map((paragraph) => paragraph.textContent.trim()),
      current: item.dataset.current === "true",
    };
  });
  const state = { position: START_X, xp: 0, unlocked: [] };
  let movementDirection = 0;
  let animationFrame = 0;
  let previousFrameTime = 0;
  let dragStart = null;
  let controlPointer = null;

  if (chapters.length !== 6 || chapters.some((chapter) => !chapter.title || !Number.isFinite(chapter.x))) {
    console.error("The story game needs six titled chapters with valid positions.");
    return;
  }

  world.style.width = `${WORLD_WIDTH}px`;

  function loadProgress() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "null");
      const savedXP = Number.parseInt(window.localStorage.getItem(XP_KEY) ?? "0", 10);
      if (saved && Array.isArray(saved.unlocked)) {
        state.unlocked = [...new Set(saved.unlocked)].filter(
          (index) => Number.isInteger(index) && index >= 0 && index < chapters.length,
        );
        const savedPosition = Number(saved.position);
        if (Number.isFinite(savedPosition)) {
          state.position = Math.max(START_X, Math.min(WORLD_WIDTH - CHARACTER_WIDTH, savedPosition));
        }
      }
      state.xp = Number.isFinite(savedXP) && savedXP >= 0 ? savedXP : 0;
    } catch (error) {
      console.warn("Could not load the story game progress from local storage.", error);
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        position: state.position,
        unlocked: state.unlocked,
      }));
      window.localStorage.setItem(XP_KEY, String(state.xp));
    } catch (error) {
      console.warn("Could not save the story game progress to local storage.", error);
    }
  }

  function buildCheckpointSigns() {
    const fragment = document.createDocumentFragment();
    chapters.forEach((chapter) => {
      const sign = document.createElement("div");
      sign.className = `story-sign${chapter.current ? " story-sign-current" : ""}`;
      sign.style.left = `${chapter.x}px`;

      const flag = document.createElement("span");
      flag.className = "story-sign-flag";
      flag.textContent = String(chapter.index + 1).padStart(2, "0");

      const post = document.createElement("span");
      post.className = "story-sign-post";

      sign.append(flag, post);
      fragment.append(sign);
    });
    checkpoints.replaceChildren(fragment);
  }

  function closeMap(restoreFocus = false) {
    mapMenu.hidden = true;
    mapToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      mapToggle.focus();
    }
  }

  function buildMapStops() {
    const fragment = document.createDocumentFragment();
    chapters.forEach((chapter) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.chapter = String(chapter.index);
      button.textContent = `${String(chapter.index + 1).padStart(2, "0")} · ${chapter.title}`;
      button.addEventListener("click", () => {
        stopWalking();
        closeCheckpointCard();
        state.position = chapter.x;
        updateScene();
        openCheckpoint(chapter.index);
        saveProgress();
        closeMap(true);
      });
      item.append(button);
      fragment.append(item);
    });
    mapStops.replaceChildren(fragment);
  }

  function updateCharacterSheet() {
    const level = Math.floor(state.xp / XP_PER_CHAPTER) + 1;
    const completed = state.unlocked.length;
    const lastReached = [...chapters].reverse().find((chapter) => state.position >= chapter.x);

    levelLabel.textContent = String(level).padStart(2, "0");
    characterLevel.textContent = String(level).padStart(2, "0");
    characterXP.textContent = String(state.xp);
    characterChapters.textContent = `${completed} / ${chapters.length}`;
    characterCurrent.textContent = lastReached
      ? `${lastReached.title}${lastReached.current ? " — in progress" : ""}`
      : "Baku, Azerbaijan";
    xpLabel.textContent = `${state.xp} / ${chapters.length * XP_PER_CHAPTER} XP`;
    xpProgress.value = Math.min(state.xp, chapters.length * XP_PER_CHAPTER);

    badges.forEach((badge) => {
      const index = Number(badge.dataset.badge);
      const unlocked = state.unlocked.includes(index);
      badge.classList.toggle("is-unlocked", unlocked);
      badge.setAttribute(
        "aria-label",
        `${unlocked ? "Unlocked" : "Locked"} badge: ${chapters[index]?.title ?? "Story chapter"}`,
      );
    });

    window.dispatchEvent(new CustomEvent("portfolio:xp-change", { detail: { xp: state.xp } }));
  }

  // Keep the player near the left third while the layered scenery drifts at different speeds.
  function updateScene() {
    const viewportWidth = viewport.clientWidth;
    const cameraX = Math.max(0, Math.min(
      WORLD_WIDTH - viewportWidth,
      state.position - viewportWidth * 0.34,
    ));

    character.style.left = `${state.position}px`;
    world.style.transform = `translate3d(-${cameraX}px, 0, 0)`;
    if (reducedMotion.matches) {
      clouds.style.transform = "none";
      skyline.style.transform = "none";
      hills.style.transform = "none";
      return;
    }
    clouds.style.transform = `translate3d(-${cameraX * 0.16}px, 0, 0)`;
    skyline.style.transform = `translate3d(-${cameraX * 0.38}px, 0, 0)`;
    hills.style.transform = `translate3d(-${cameraX * 0.68}px, 0, 0)`;
  }

  function closeCheckpointCard() {
    checkpointCard.hidden = true;
  }

  function openCheckpoint(index) {
    const chapter = chapters[index];
    const isNew = !state.unlocked.includes(index);
    if (isNew) {
      state.unlocked.push(index);
      state.xp += XP_PER_CHAPTER;
      saveProgress();
    }
    updateCharacterSheet();

    checkpointLabel.textContent = `CHAPTER ${String(index + 1).padStart(2, "0")} / 06`;
    checkpointTitle.textContent = chapter.title;
    checkpointDetails.replaceChildren(...chapter.details.map((detail) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = detail;
      return paragraph;
    }));
    checkpointReward.textContent = isNew
      ? `Checkpoint reached · +${XP_PER_CHAPTER} XP`
      : "You’ve already collected this chapter’s XP.";
    checkpointCard.hidden = false;
  }

  function playJump() {
    if (reducedMotion.matches) {
      return;
    }
    character.classList.remove("is-jumping");
    void character.offsetWidth;
    character.classList.add("is-jumping");
    window.setTimeout(() => character.classList.remove("is-jumping"), 320);
  }

  function stopWalking() {
    movementDirection = 0;
    previousFrameTime = 0;
    character.classList.remove("is-walking");
    if (animationFrame) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
    saveProgress();
  }

  function moveToPosition(nextPosition) {
    const previousPosition = state.position;
    const targetPosition = Math.max(
      START_X,
      Math.min(WORLD_WIDTH - CHARACTER_WIDTH, nextPosition),
    );
    const direction = Math.sign(targetPosition - previousPosition);
    const crossed = direction > 0
      ? chapters.find((chapter) => chapter.x > previousPosition && chapter.x <= targetPosition)
      : [...chapters].reverse().find(
        (chapter) => direction < 0 && chapter.x < previousPosition && chapter.x >= targetPosition,
      );

    if (crossed) {
      state.position = crossed.x;
      stopWalking();
      updateScene();
      playJump();
      openCheckpoint(crossed.index);
      return true;
    }

    state.position = targetPosition;
    character.dataset.frame = String(Math.floor(performance.now() / 120) % 4);
    updateScene();
    return false;
  }

  // Reduced-motion users move directly between chapter markers instead of walking animation.
  function moveToNextCheckpoint(direction) {
    closeCheckpointCard();
    const nextChapter = direction > 0
      ? chapters.find((chapter) => chapter.x > state.position)
      : [...chapters].reverse().find((chapter) => chapter.x < state.position);

    if (nextChapter) {
      moveToPosition(nextChapter.x);
    } else {
      moveToPosition(direction > 0 ? WORLD_WIDTH - CHARACTER_WIDTH : START_X);
    }
    saveProgress();
  }

  function animateWalk(timestamp) {
    if (!movementDirection) {
      return;
    }
    if (previousFrameTime === 0) {
      previousFrameTime = timestamp;
    }
    const elapsed = Math.min((timestamp - previousFrameTime) / 1000, 0.05);
    previousFrameTime = timestamp;
    const reachedCheckpoint = moveToPosition(
      state.position + movementDirection * WALK_SPEED * elapsed,
    );

    if (!reachedCheckpoint && movementDirection) {
      animationFrame = window.requestAnimationFrame(animateWalk);
    }
  }

  function startWalking(direction) {
    if (reducedMotion.matches) {
      closeCheckpointCard();
      moveToNextCheckpoint(direction);
      return;
    }
    if (movementDirection === direction) {
      return;
    }
    closeCheckpointCard();
    movementDirection = direction;
    character.classList.add("is-walking");
    animationFrame = window.requestAnimationFrame(animateWalk);
  }

  function stepWalking(direction) {
    closeCheckpointCard();
    moveToPosition(state.position + direction * 112);
    saveProgress();
  }

  function handleMovementKey(event, isKeyDown) {
    if (
      event.target instanceof Element &&
      event.target.closest("button, a, input, select, textarea")
    ) {
      return;
    }
    const key = event.key.toLowerCase();
    const direction = key === "arrowright" || key === "d"
      ? 1
      : key === "arrowleft" || key === "a"
        ? -1
        : 0;
    if (!direction) {
      return;
    }
    event.preventDefault();
    if (isKeyDown) {
      if (event.repeat) {
        return;
      }
      startWalking(direction);
    } else if (!reducedMotion.matches) {
      stopWalking();
    }
  }

  function setListView(showList) {
    stopWalking();
    closeCheckpointCard();
    listView.hidden = !showList;
    playArea.hidden = showList;
    viewToggle.setAttribute("aria-pressed", String(showList));
    viewToggle.textContent = showList ? "Return to the story game" : "Skip the game, show as a list";
  }

  function handlePointerStart(event, direction) {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    const button = event.currentTarget;
    button.setPointerCapture(event.pointerId);
    controlPointer = { direction, position: state.position, started: performance.now() };
    startWalking(direction);
  }

  function handlePointerEnd() {
    if (!controlPointer) {
      return;
    }
    const { direction, position, started } = controlPointer;
    controlPointer = null;
    if (!reducedMotion.matches) {
      stopWalking();
      if (state.position === position && performance.now() - started < 180) {
        stepWalking(direction);
      }
    }
  }

  function handleScenePointerDown(event) {
    if (event.button !== 0 || event.target.closest("button")) {
      return;
    }
    stopWalking();
    dragStart = { x: event.clientX, position: state.position, moved: false };
    viewport.setPointerCapture(event.pointerId);
  }

  function handleScenePointerMove(event) {
    if (!dragStart) {
      return;
    }
    const delta = dragStart.x - event.clientX;
    if (Math.abs(delta) > 5) {
      dragStart.moved = true;
      closeCheckpointCard();
      if (moveToPosition(dragStart.position + delta)) {
        dragStart = null;
      }
    }
  }

  function handleScenePointerUp() {
    if (!dragStart) {
      return;
    }
    const wasTap = !dragStart.moved;
    dragStart = null;
    if (wasTap) {
      moveToNextCheckpoint(1);
    } else {
      saveProgress();
    }
  }

  loadProgress();
  buildCheckpointSigns();
  buildMapStops();
  game.classList.add("is-enhanced");
  playArea.hidden = false;
  listView.hidden = true;
  viewToggle.hidden = false;
  updateCharacterSheet();
  updateScene();

  game.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mapMenu.hidden) {
      event.preventDefault();
      closeMap(true);
      return;
    }
    handleMovementKey(event, true);
  });
  game.addEventListener("keyup", (event) => handleMovementKey(event, false));
  window.addEventListener("blur", stopWalking);
  viewport.addEventListener("pointerdown", handleScenePointerDown);
  viewport.addEventListener("pointermove", handleScenePointerMove);
  viewport.addEventListener("pointerup", handleScenePointerUp);
  viewport.addEventListener("pointercancel", handleScenePointerUp);
  viewToggle.addEventListener("click", () => setListView(listView.hidden));
  mapToggle.addEventListener("click", () => {
    const open = mapMenu.hidden;
    mapMenu.hidden = !open;
    mapToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      mapStops.querySelector("button")?.focus();
    }
  });
  checkpointContinue.addEventListener("click", closeCheckpointCard);
  checkpointClose.addEventListener("click", closeCheckpointCard);
  resetButton.addEventListener("click", () => {
    stopWalking();
    closeCheckpointCard();
    state.position = START_X;
    state.xp = 0;
    state.unlocked = [];
    saveProgress();
    updateCharacterSheet();
    updateScene();
  });

  game.querySelectorAll(".story-control").forEach((button) => {
    const direction = button.dataset.move === "right" ? 1 : -1;
    button.addEventListener("pointerdown", (event) => handlePointerStart(event, direction));
    button.addEventListener("pointerup", handlePointerEnd);
    button.addEventListener("pointercancel", handlePointerEnd);
    button.addEventListener("click", (event) => {
      if (event.detail === 0) {
        if (reducedMotion.matches) {
          moveToNextCheckpoint(direction);
        } else {
          stepWalking(direction);
        }
      }
    });
  });

  reducedMotion.addEventListener("change", () => {
    stopWalking();
    updateScene();
  });
})();