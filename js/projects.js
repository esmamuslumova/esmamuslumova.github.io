// Keyboard-accessible project photo lightbox.
(() => {
  const lightbox = document.querySelector("#project-lightbox");
  const lightboxImage = lightbox?.querySelector(".lightbox-image");
  const lightboxCaption = lightbox?.querySelector(".lightbox-caption");
  const closeButton = lightbox?.querySelector(".lightbox-close");

  if (
    !(lightbox instanceof HTMLDialogElement) ||
    !(lightboxImage instanceof HTMLImageElement) ||
    !(lightboxCaption instanceof HTMLElement) ||
    !(closeButton instanceof HTMLButtonElement)
  ) {
    console.error("Project photo lightbox markup is incomplete.");
    return;
  }

  let lastTrigger = null;

  document.querySelectorAll(".gallery-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const thumbnail = trigger.querySelector("img");
      if (!thumbnail) {
        console.error("A project photo button is missing its image.");
        return;
      }

      lastTrigger = trigger;
      lightboxImage.src = thumbnail.currentSrc || thumbnail.src;
      lightboxImage.alt = thumbnail.alt;
      lightboxImage.classList.toggle("lightbox-image-thumbnail", trigger.hasAttribute("data-thumbnail-only"));
      lightboxCaption.textContent = thumbnail.alt;
      lightbox.showModal();
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", () => lightbox.close());

  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      lightbox.close();
    }
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });

  lightbox.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
    lightboxImage.classList.remove("lightbox-image-thumbnail");
    lightboxCaption.textContent = "";
    lastTrigger?.focus();
    lastTrigger = null;
  });
})();