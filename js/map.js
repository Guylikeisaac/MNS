(() => {
  // Keyboard support for map dots (show tooltip on focus is handled by CSS)
  const dots = Array.from(document.querySelectorAll(".map-dot[role='button']"));
  dots.forEach((dot) => {
    dot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        // Small haptic-like feedback: toggle tooltip opacity briefly by forcing reflow
        dot.classList.add("map-dot-activate");
        window.setTimeout(() => dot.classList.remove("map-dot-activate"), 150);
      }
    });
  });
})();

