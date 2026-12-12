// Game state, input, dialogs, saved progress, and animation loop.
(() => {
  const canvas = document.querySelector("#play-canvas");
  const stage = document.querySelector("#play-stage");
  const status = document.querySelector("#play-live-status");
  const progress = document.querySelector("#play-progress");
  const progressLabel = document.querySelector("#play-progress-label");
  const pauseButton = document.querySelector("#play-pause");
  const restartButton = document.querySelector("#play-restart");
  const mapButton = document.querySelector("#play-map-open");
  const mapDialog = document.querySelector("#play-map-dialog");
  const mapList = document.querySelector("#play-map-stops");
  const mapProgress = document.querySelector("#play-map-progress");
  const mapProgressLabel = document.querySelector("#play-map-progress-label");
  const stopDialog = document.querySelector("#play-stop-dialog");
  const stopCard = document.querySelector("#play-stop-card");
  const stopNumber = document.querySelector("#play-stop-number");
  const stopTitle = document.querySelector("#play-stop-title");
  const stopCopy = document.querySelector("#play-stop-copy");
  const stopLinks = document.querySelector("#play-stop-links");
  const world = window.AsmaPlay?.world;
  const drawCharacter = window.AsmaPlay?.drawCharacter;
  const createMap = window.AsmaPlay?.createMap;
  const context = canvas?.getContext("2d");

  if (!canvas || !context || !world || !drawCharacter || !createMap) {
    console.error("The Play game could not start because a required canvas or game module is missing.");
    return;
  }

  const stops = world.stops;
  const XP_KEY = "asma-portfolio-xp";
  const PROGRESS_KEY = "asma-portfolio-play-progress";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = {
    x: 82,
    cameraX: 0,
    jumpY: 0,
    jumpVelocity: 0,
    facing: 1,
    frame: 0,
    time: 0,
    xp: 0,
    visited: new Set(),
    held: { left: false, right: false },
    targetX: null,
    nearStop: -1,
    currentMapStop: -1,
    userPaused: false,
  };
  let frameHandle = 0;
  let travelTimer = 0;
  let previousTime = 0;
  let closeMapButton;

  function readProgress() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "null");
      if (saved && Array.isArray(saved.visited)) {
        state.visited = new Set(saved.visited.filter(
          (index) => Number.isInteger(index) && index >= 0 && index < stops.length,
        ));
      }
      // Reuse the site's existing XP key so the navbar counter stays in sync.
      const savedXP = Number.parseInt(window.localStorage.getItem(XP_KEY) ?? "0", 10);
      state.xp = Number.isFinite(savedXP) && savedXP >= 0 ? savedXP : 0;
    } catch (error) {
      console.warn("Could not read the Play game progress from local storage.", error);
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        visited: [...state.visited].sort((a, b) => a - b),
      }));
      window.localStorage.setItem(XP_KEY, String(state.xp));
    } catch (error) {
      console.warn("Could not save the Play game progress to local storage.", error);
    }
    window.dispatchEvent(new CustomEvent("portfolio:xp-change", { detail: { xp: state.xp } }));
  }

  function nearestStopIndex() {
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    stops.forEach((stop, index) => {
      const nextDistance = Math.abs(stop.x - state.x);
      if (nextDistance < distance) {
        nearest = index;
        distance = nextDistance;
      }
    });
    return nearest;
  }

  function syncMap() {
    const nearest = nearestStopIndex();
    if (nearest !== state.currentMapStop) {
      state.currentMapStop = nearest;
      renderMap(state.visited, nearest);
    }
  }

  function renderProgress() {
    const explored = state.visited.size;
    progress.value = explored;
    progressLabel.textContent = `${explored}/9 explored`;
    syncMap();
  }

  function markVisited(index) {
    if (state.visited.has(index)) {
      return;
    }
    state.visited.add(index);
    state.xp += 100;
    saveProgress();
    renderProgress();
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function togglePause() {
    state.userPaused = !state.userPaused;
    if (state.userPaused) {
      stopWalking();
    }
    pauseButton.textContent = state.userPaused ? "Resume" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(state.userPaused));
    setStatus(state.userPaused ? "Game paused." : "Game resumed.");
    syncLoop();
  }

  function stopWalking() {
    state.held.left = false;
    state.held.right = false;
    state.targetX = null;
  }

  function draw(time = state.time) {
    const maxCamera = Math.max(0, world.width - 960);
    state.cameraX = Math.max(0, Math.min(maxCamera, state.x - 960 * 0.36));
    world.drawWorld(context, state.cameraX, state.visited, reducedMotion.matches);
    const mode = state.jumpY < 0
      ? "jump"
      : (state.held.left || state.held.right || state.targetX !== null) && !state.userPaused
        ? "run"
        : "idle";
    drawCharacter(context, state.x, world.ground, state.cameraX, {
      facing: state.facing,
      mode,
      frame: state.frame,
      jumpY: state.jumpY,
      time,
      reducedMotion: reducedMotion.matches,
    });
  }

  function isPaused() {
    return state.userPaused || document.hidden || mapDialog.open || stopDialog.open;
  }

  function stopLoop() {
    if (frameHandle) {
      window.cancelAnimationFrame(frameHandle);
      frameHandle = 0;
    }
    previousTime = 0;
  }

  function syncLoop() {
    if (isPaused()) {
      stopLoop();
      draw();
      return;
    }
    if (!frameHandle) {
      previousTime = 0;
      frameHandle = window.requestAnimationFrame(tick);
    }
  }

  function openStop(index) {
    if (stopDialog.open || mapDialog.open || index < 0 || index >= stops.length) {
      return;
    }
    stopWalking();
    state.nearStop = index;
    const stop = stops[index];
    markVisited(index);
    stopCard.dataset.accent = stop.accent;
    stopNumber.textContent = `STOP ${String(index + 1).padStart(2, "0")} / 09`;
    stopTitle.textContent = stop.title;
    stopCopy.replaceChildren(...stop.details.map((detail) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = detail;
      return paragraph;
    }));
    stopLinks.replaceChildren(...(stop.actions ?? []).map((action) => {
      const link = document.createElement("a");
      link.className = "button button-dark";
      link.href = action.href;
      link.textContent = action.label;
      if (action.external) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      return link;
    }));
    stopDialog.showModal();
    setStatus(`Stop ${index + 1} of 9: ${stop.title}.`);
    syncLoop();
  }

  function closeStop() {
    if (stopDialog.open) {
      stopDialog.close();
    }
  }

  function finishTravel(index) {
    state.x = stops[index].x;
    state.jumpY = 0;
    state.jumpVelocity = 0;
    state.nearStop = index;
    syncMap();
    draw();
    stage.classList.remove("is-traveling");
    openStop(index);
  }

  function travelToStop(index) {
    if (stopDialog.open) {
      return;
    }
    stopWalking();
    if (travelTimer) {
      window.clearTimeout(travelTimer);
      travelTimer = 0;
    }
    if (mapDialog.open) {
      mapDialog.close();
    }
    stage.classList.add("is-traveling");
    if (reducedMotion.matches) {
      finishTravel(index);
      return;
    }
    travelTimer = window.setTimeout(() => {
      travelTimer = 0;
      finishTravel(index);
    }, 110);
  }

  function openMap() {
    stopWalking();
    closeMapButton = document.activeElement;
    renderMap(state.visited, nearestStopIndex());
    mapDialog.showModal();
    mapButton.setAttribute("aria-expanded", "true");
    syncLoop();
  }

  function closeMap() {
    if (mapDialog.open) {
      mapDialog.close();
    }
  }

  function jump() {
    if (isPaused() || reducedMotion.matches || state.jumpY < 0) {
      return;
    }
    state.jumpVelocity = -465;
  }

  function openNearbyStop() {
    if (state.userPaused || document.hidden) {
      return;
    }
    const nearest = nearestStopIndex();
    if (Math.abs(stops[nearest].x - state.x) <= 140) {
      openStop(nearest);
    } else {
      setStatus("Walk closer to a building before opening its stop.");
    }
  }

  function update(delta) {
    state.time += delta;
    const direction = state.targetX !== null
      ? Math.sign(state.targetX - state.x)
      : Number(state.held.right) - Number(state.held.left);

    if (direction) {
      state.facing = direction;
      state.x += direction * 250 * delta;
      state.frame = Math.floor(state.time * 10) % 4;
      if (state.targetX !== null && Math.abs(state.targetX - state.x) < 8) {
        state.x = state.targetX;
        state.targetX = null;
      }
    }
    state.x = Math.max(42, Math.min(world.width - 42, state.x));

    if (state.jumpY < 0 || state.jumpVelocity) {
      state.jumpVelocity += 1250 * delta;
      state.jumpY += state.jumpVelocity * delta;
      if (state.jumpY >= 0) {
        state.jumpY = 0;
        state.jumpVelocity = 0;
      }
    }

    const approached = stops.findIndex((stop) => Math.abs(stop.x - state.x) <= 48);
    if (approached >= 0) {
      if (state.nearStop !== approached && !stopDialog.open && !mapDialog.open) {
        openStop(approached);
      }
    } else if (state.nearStop >= 0 && Math.abs(stops[state.nearStop].x - state.x) > 112) {
      state.nearStop = -1;
    }
    syncMap();
  }

  function tick(timestamp) {
    frameHandle = 0;
    if (isPaused()) {
      draw();
      return;
    }
    const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
    previousTime = timestamp;
    update(delta);
    draw(state.time);
    if (!isPaused()) {
      frameHandle = window.requestAnimationFrame(tick);
    }
  }

  function walkStep(direction) {
    if (isPaused()) {
      return;
    }
    state.targetX = null;
    state.facing = direction;
    state.x = Math.max(42, Math.min(world.width - 42, state.x + direction * 95));
    state.frame = (state.frame + 1) % 4;
    update(0);
    draw();
  }

  function handleCanvasTap(event) {
    if (isPaused()) {
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const pointX = ((event.clientX - bounds.left) / bounds.width) * 960;
    const pointY = ((event.clientY - bounds.top) / bounds.height) * 540;
    const worldX = state.cameraX + pointX;
    const tappedStop = stops.findIndex((stop) => Math.abs(stop.x - worldX) < 102 && pointY < world.ground);
    if (tappedStop >= 0) {
      travelToStop(tappedStop);
      return;
    }
    state.targetX = Math.max(42, Math.min(world.width - 42, worldX));
    if (reducedMotion.matches) {
      state.x = state.targetX;
      state.targetX = null;
      update(0);
      draw();
    }
  }

  const renderMap = createMap(mapList, mapProgress, mapProgressLabel, stops, state.visited, travelToStop);

  document.querySelectorAll("[data-game-control]").forEach((button) => {
    const control = button.dataset.gameControl;
    if (control === "left" || control === "right") {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        if (isPaused()) {
          return;
        }
        if (reducedMotion.matches) {
          walkStep(control === "right" ? 1 : -1);
          return;
        }
        button.setPointerCapture(event.pointerId);
        state.targetX = null;
        state.held[control] = true;
      });
      const release = () => {
        state.held[control] = false;
      };
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
      button.addEventListener("click", (event) => {
        if (event.detail === 0) {
          walkStep(control === "right" ? 1 : -1);
        }
      });
    } else if (control === "jump") {
      button.addEventListener("click", jump);
    } else if (control === "action") {
      button.addEventListener("click", openNearbyStop);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (stopDialog.open) {
        event.preventDefault();
        closeStop();
        return;
      }
      if (mapDialog.open) {
        event.preventDefault();
        closeMap();
        return;
      }
    }
    const target = event.target instanceof Element ? event.target : null;
    const inControl = target?.closest("button, a, input, select, textarea, summary");
    if (!stopDialog.open && /^[1-9]$/.test(event.key) && (mapDialog.open || !inControl)) {
      event.preventDefault();
      travelToStop(Number(event.key) - 1);
      return;
    }
    if (inControl || stopDialog.open || mapDialog.open) {
      return;
    }

    const key = event.key.toLowerCase();
    if (key === "p") {
      event.preventDefault();
      togglePause();
      return;
    }
    if (key === "m") {
      event.preventDefault();
      openMap();
      return;
    }
    if (state.userPaused || document.hidden) {
      return;
    }
    if (key === "arrowleft" || key === "a" || key === "arrowright" || key === "d") {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      const direction = key === "arrowleft" || key === "a" ? -1 : 1;
      if (reducedMotion.matches) {
        walkStep(direction);
      } else {
        state.targetX = null;
        state.held[direction < 0 ? "left" : "right"] = true;
      }
    } else if (key === "arrowup" || key === "w" || event.code === "Space") {
      event.preventDefault();
      jump();
    } else if (key === "e" || key === "enter") {
      event.preventDefault();
      openNearbyStop();
    }
  });

  document.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") {
      state.held.left = false;
    } else if (key === "arrowright" || key === "d") {
      state.held.right = false;
    }
  });

  window.addEventListener("blur", stopWalking);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopWalking();
    }
    syncLoop();
  });
  window.addEventListener("resize", draw);
  reducedMotion.addEventListener("change", () => {
    stopWalking();
    draw();
  });
  canvas.addEventListener("click", handleCanvasTap);

  pauseButton.addEventListener("click", () => {
    togglePause();
  });

  restartButton.addEventListener("click", () => {
    if (travelTimer) {
      window.clearTimeout(travelTimer);
      travelTimer = 0;
    }
    stage.classList.remove("is-traveling");
    state.x = stops[0].x;
    state.jumpY = 0;
    state.jumpVelocity = 0;
    state.nearStop = 0;
    state.userPaused = false;
    pauseButton.textContent = "Pause";
    pauseButton.setAttribute("aria-pressed", "false");
    stopWalking();
    closeMap();
    closeStop();
    setStatus("Back at Start. Explored stops are saved.");
    draw();
    syncLoop();
  });

  mapButton.addEventListener("click", openMap);
  document.querySelector("[data-close-stop]").addEventListener("click", closeStop);
  document.querySelector("[data-close-map]").addEventListener("click", closeMap);
  stopDialog.addEventListener("close", syncLoop);
  mapDialog.addEventListener("close", () => {
    mapButton.setAttribute("aria-expanded", "false");
    syncLoop();
    if (closeMapButton instanceof HTMLElement) {
      closeMapButton.focus();
    }
  });

  readProgress();
  renderProgress();
  state.nearStop = -1;
  if (state.visited.has(0)) {
    state.nearStop = 0;
  }
  draw();
  syncLoop();
})();
