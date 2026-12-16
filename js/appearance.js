(() => {
  const root = document.documentElement;
  const storageKey = "page-theme";

  function setTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#252420" : "#faf9f5";
  }

  try {
    if (localStorage.getItem(storageKey) === "dark") setTheme("dark");
  } catch {
    // Keep the default light palette if browser storage is unavailable.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".theme");
    toggle.hidden = false;
    toggle.setAttribute("aria-pressed", root.dataset.theme === "dark");
    toggle.addEventListener("click", () => {
      const dark = root.dataset.theme !== "dark";
      setTheme(dark ? "dark" : "light");
      toggle.setAttribute("aria-pressed", dark);
      try {
        localStorage.setItem(storageKey, root.dataset.theme);
      } catch {
        // Changing the theme works in this tab even without storage.
      }
    });
  });
})();
