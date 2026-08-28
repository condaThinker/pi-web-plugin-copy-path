export default {
  apiVersion: 2,
  name: "Copy Absolute Path",
  activate: () => {
    let workspacePath = "";
    let menuEl = null;

    function closeMenu() {
      if (menuEl) { menuEl.remove(); menuEl = null; }
    }

    function copyToClipboard(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        return;
      }
      fallbackCopy(text);
    }

    function fallbackCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { document.execCommand("copy"); } catch(e) {}
      document.body.removeChild(ta);
    }

    function showMenu(x, y, absPath) {
      closeMenu();
      const el = document.createElement("div");
      el.style.cssText =
        "position:fixed;z-index:9999;top:" + y + "px;left:" + x +
        "px;min-width:100px;background:var(--pi-surface,#1e1e2e);" +
        "border:1px solid var(--pi-border,#444);border-radius:6px;" +
        "padding:4px 0;box-shadow:0 4px 16px rgba(0,0,0,.45);" +
        "font:13px system-ui,sans-serif;";

      const btn = document.createElement("button");
      btn.textContent = "\uD83D\uDCCB Copy Absolute Path";
      btn.style.cssText =
        "all:unset;display:block;width:100%;padding:8px 16px;" +
        "color:var(--pi-text,#ddd);cursor:pointer;text-align:left;" +
        "font:13px system-ui,sans-serif;white-space:nowrap;" +
        "box-sizing:border-box;";

      btn.onmouseenter = () =>
        (btn.style.background = "var(--pi-surface-hover,#2a2a3e)");
      btn.onmouseleave = () => (btn.style.background = "transparent");
      btn.onclick = (e) => {
        e.stopPropagation();
        copyToClipboard(absPath);
        btn.textContent = "\u2705 Copied!";
        setTimeout(closeMenu, 1000);
      };

      el.appendChild(btn);
      document.body.appendChild(el);
      menuEl = el;
    }

    function buildPath(row) {
      const depth = parseInt(row.style.getPropertyValue("--depth"), 10) || 0;
      const name = (row.textContent || "").trim().replace(/^[▸▾·]\s*/, "");
      if (!name) return null;

      const parts = [name];
      let sib = row.previousElementSibling;
      let seek = depth - 1;

      while (sib && seek >= 0) {
        if (!sib.classList.contains("row")) {
          sib = sib.previousElementSibling;
          continue;
        }
        const sd = parseInt(sib.style.getPropertyValue("--depth"), 10) || 0;
        if (sd === seek) {
          const n = (sib.textContent || "").trim().replace(/^[▸▾·]\s*/, "");
          if (n) parts.unshift(n);
          seek--;
        }
        sib = sib.previousElementSibling;
      }
      return parts.join("/");
    }

    document.addEventListener(
      "contextmenu",
      (e) => {
        try {
          const path = e.composedPath();
          const row = path.find(
            (el) => el.classList && el.classList.contains("row")
          );
          if (!row) return;
          if (!workspacePath) return;

          const rel = buildPath(row);
          if (!rel) return;

          e.preventDefault();
          e.stopPropagation();
          showMenu(e.clientX, e.clientY, workspacePath + "/" + rel);
        } catch (err) {
          /* silent */
        }
      },
      true
    );

    document.addEventListener("click", (e) => {
      if (menuEl) {
        const p = e.composedPath();
        if (!p.includes(menuEl)) closeMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    return {
      contributions: {
        workspaceLabels: [
          {
            id: "path-cache",
            order: 9999,
            items: (ctx) => {
              workspacePath = ctx.workspace.path;
              return [];
            },
          },
        ],
      },
    };
  },
};
