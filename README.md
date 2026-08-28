# PI WEB Plugin · Copy Absolute Path

A browser-side plugin for **[PI WEB](https://github.com/jmfederico/pi-web)** (the web UI for the Pi coding agent).

## What it does

Adds a **"📋 Copy Absolute Path"** context-menu action. Right-click any file row in the PI WEB workspace tree to copy its **absolute** path (rooted at the current workspace) to the clipboard.

- Path is rebuilt from the file tree row depths (`--depth` CSS custom property), so it works even when the displayed label is not the full path.
- Clipboard fallback: uses `navigator.clipboard`, falling back to a hidden-textarea `execCommand("copy")` when the Clipboard API is unavailable (e.g. non-secure contexts).
- Small menu is themed with PI WEB CSS variables (`--pi-surface`, `--pi-border`, `--pi-text`).

## Install

PI WEB discovers local plugins from `~/.pi-web/plugins/<plugin-package>/` — no rebuild or session-daemon restart required.

```bash
mkdir -p ~/.pi-web/plugins
git clone https://github.com/condaThinker/pi-web-plugin-copy-path ~/.pi-web/plugins/copy-path
```

> Or copy/symlink the folder instead of cloning:
> ```bash
> ln -s /path/to/pi-web-plugin-copy-path ~/.pi-web/plugins/copy-path
> ```

Then **reload the PI WEB browser tab**. If the plugin does not appear, enable it under **Settings → PI WEB plugins**.

## Files

- `pi-web-plugin.js` — the plugin (v2 API, `apiVersion: 2`)
- `package.json` — PI WEB plugin metadata (`piWeb.plugins` → id `copy-path`, with `browserRoot` declared)

## Compatibility

- **Requires pi-web >= 1.202608.2** (browser plugin API v2).
- The `package.json` `piWeb.plugins` entry **must** declare `browserRoot`; without it the plugin is silently dropped from the manifest (see `CHANGELOG.md`).
- Verified locally against pi-web 1.202608.2. If the internal DOM/shadow-root structure of the workspace tree evolves, the plugin may need small tweaks (it relies on `.row` classes and the `--depth` custom property).

## License

MIT
