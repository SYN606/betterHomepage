(function () {
  try {
    var theme = localStorage.getItem("activeMode") || "emerald";
    if (theme && theme !== "default") {
      document.documentElement.setAttribute("data-theme", theme);
    }
    var bg = localStorage.getItem("bgMode");
    if (bg === "wallpaper") {
      document.documentElement.setAttribute("data-bg-mode", "wallpaper");
    }
  } catch {
    // Storage access safety
  }
})();
