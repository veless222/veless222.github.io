/**
 * Фон без WebGL: только классы и уважение к prefers-reduced-motion.
 * Визуал — CSS (#bg-aurora-root::before/::after в styles.css).
 */
(function () {
  const root = document.getElementById("bg-aurora-root");
  if (!root) return;
  root.setAttribute("data-aurora", "1");
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.add("nc-reduced-aurora");
    }
  } catch (e) {
    /* ignore */
  }
})();
