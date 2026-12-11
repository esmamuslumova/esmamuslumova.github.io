(() => {
  const GITHUB_URL = "https://github.com";
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll("[data-github-link]").forEach((link) => {
    link.href = GITHUB_URL;
  });

  document.querySelectorAll(".primary-navigation .nav-link").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll(".current-year").forEach((year) => {
    year.textContent = String(new Date().getFullYear());
  });

  if (menuToggle && navigation) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      navigation.classList.toggle("is-open", !isExpanded);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest(".nav-link")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  const xpCount = document.querySelector("#xp-count");
  const renderXP = (value) => {
    if (!xpCount) {
      return;
    }

    const xp = Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
    const level = Math.floor(xp / 100) + 1;
    xpCount.textContent = String(xp).padStart(2, "0");
    xpCount.closest(".xp-counter")?.setAttribute("aria-label", `Level ${level}, ${xp} experience points`);
    const levelLabel = xpCount.closest(".xp-counter")?.querySelector(".xp-level");
    if (levelLabel) {
      levelLabel.textContent = `LV ${String(level).padStart(2, "0")}`;
    }
  };

  if (xpCount) {
    try {
      const storedXp = Number.parseInt(window.localStorage.getItem("asma-portfolio-xp") ?? "0", 10);
      const xp = Number.isFinite(storedXp) && storedXp >= 0 ? storedXp : 0;
      renderXP(xp);
    } catch (error) {
      console.warn("Could not read the portfolio XP counter from local storage.", error);
    }
  }

  window.addEventListener("portfolio:xp-change", (event) => {
    const xp = Number(event.detail?.xp);
    if (Number.isFinite(xp) && xp >= 0) {
      renderXP(xp);
    }
  });
})();
