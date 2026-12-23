(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("portfolio_theme") || localStorage.getItem("theme");
  if (saved === "light") {
    root.classList.add("light");
    root.classList.remove("dark");
  }

  const toggleBtn = document.getElementById("themeToggle");
  function syncLabel() {
    if (!toggleBtn) return;
    toggleBtn.textContent = root.classList.contains("light") ? "Dark" : "Light";
  }
  syncLabel();

  toggleBtn?.addEventListener("click", function () {
    const isLight = root.classList.toggle("light");
    root.classList.toggle("dark", !isLight);
    localStorage.setItem("portfolio_theme", isLight ? "light" : "dark");
    syncLabel();
  });

  document.querySelectorAll(".code-block").forEach(function (block) {
    const pre = block.querySelector("pre");
    if (!pre) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(pre.textContent || "");
        btn.textContent = "Copied";
        setTimeout(function () {
          btn.textContent = "Copy";
        }, 1400);
      } catch {}
    });
    block.appendChild(btn);
  });
})();
