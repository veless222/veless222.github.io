/**
 * Ранний бутстрап темы (до отрисовки). Отдельный файл — без inline в index.html под строгий CSP.
 */
(function () {
  try {
    if (localStorage.getItem("nordicore_vitrine_theme") === "light") {
      document.documentElement.setAttribute("data-color-mode", "light");
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute("content", "#d4e7f5");
    }
  } catch (e) {}
})();
