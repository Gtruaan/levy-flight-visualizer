export function fullscreen(toggle: () => void) {
  const main = document.querySelector("main")!;
  let timer = 0;
  function mouse() {
    clearTimeout(timer);
    main.style.cursor = "";
    if (document.fullscreenElement)
      timer = window.setTimeout(() => (main.style.cursor = "none"), 2000);
  }
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) main.classList.remove("performance");
    mouse();
  });
  main.addEventListener("mousemove", mouse);
  window.onkeydown = (e) => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat ||
      document.querySelector("dialog[open]")
    )
      return;
    if (e.key === "Escape" && document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (
      e.key !== "F11" &&
      document.activeElement?.matches(
        "input[type=text],textarea,[contenteditable]",
      )
    )
      return;
    if (e.code === "Space") {
      e.preventDefault();
      toggle();
      return;
    }
    if (e.key !== "F11" && e.key.toLowerCase() !== "f") return;
    e.preventDefault();
    if (
      document.fullscreenElement &&
      main.classList.contains("performance") === e.shiftKey
    ) {
      document.exitFullscreen();
      return;
    }
    main.classList.toggle("performance", e.shiftKey);
    if (!document.fullscreenElement) {
      (document.activeElement as HTMLElement)?.blur();
      main.requestFullscreen();
    }
  };
}
