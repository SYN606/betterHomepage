(function () {
  try {
    var theme = localStorage.getItem("activeMode") || "blossom";
    if (theme === "cyberpunk") {
      document.documentElement.setAttribute("data-theme", "cyberpunk");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    var bg = localStorage.getItem("bgMode");
    if (bg === "wallpaper") {
      document.documentElement.setAttribute("data-bg-mode", "wallpaper");
    }
  } catch {
    // Storage access safety
  }
})();
