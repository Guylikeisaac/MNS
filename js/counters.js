(() => {
  const stats = document.getElementById("stats");
  if (!stats) return;

  function countUp(el, target, duration, suffix) {
    let start = 0;
    const step = target / (duration / 16.67);
    const timer = window.setInterval(() => {
      start += step;
      if (start >= target) {
        el.textContent = `${target}${suffix}`;
        window.clearInterval(timer);
      } else {
        el.textContent = `${Math.floor(start)}${suffix}`;
      }
    }, 16.67);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting) return;
      const numbers = Array.from(stats.querySelectorAll(".stat-number"));
      numbers.forEach((el) => {
        const target = Number(el.getAttribute("data-target") || "0");
        const suffix = el.getAttribute("data-suffix") || "";
        countUp(el, target, 2000, suffix);
      });
      observer.disconnect();
    },
    { threshold: 0.4 },
  );

  observer.observe(stats);
})();

