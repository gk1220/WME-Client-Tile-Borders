# WME Client Tile Borders

Displays the borders of the tiles that are built during the nightly cycle. Tiles are built for multiple client zoom levels; the borders displayed represent only the most zoomed-in level.

The borders are turned on and off via the **Layer Switcher** in WME.

---

## For Users

### What does this script do?

Most editors will not have a need to see where the tile borders are on a regular basis, outside of curiosity. There are some scenarios where this is useful, however:

- Determining which trigger objects are on the same tile as an area place polygon that can be used to force a tile update.
- Explaining partial or odd area place polygons in the client.
- Helping to diagnose very rare issues when objects cross tile borders.

### Installation

Install via [Greasy Fork](https://greasyfork.org/en/users/32336-joyriding) using [Tampermonkey](https://www.tampermonkey.net/).

### Usage

1. Open the **Waze Map Editor**.
2. Open the **Layer Switcher** (layers icon, top right of the map).
3. Toggle **"Client Tile Borders"** to show or hide the grid.

The grid redraws automatically whenever you pan or zoom the map. Your on/off preference is saved between sessions.

### Disclaimer

While the displayed borders are reasonably accurate based on existing knowledge of how WME map tiles work, this has not been officially confirmed by Waze.

---

## For Developers

---

### Project structure

```
wme-client-tile-borders/
├── main.user.ts        # Script source (TypeScript) – edit this
├── header.js           # Tampermonkey metadata block for releases
├── header-dev.js       # Tampermonkey metadata block for local development
├── rollup.config.mjs   # Bundler configuration
├── tsconfig.json       # TypeScript compiler configuration
├── package.json        # npm scripts and dependencies
├── .out/               # Generated output – do NOT edit manually
└── releases/           # Built release files
```

### Setup options

Two options – choose one:

- **Option A: Dev Container (recommended)** — no local tooling needed
- **Option B: Local setup** — install Node.js yourself

**Important:** You **must** enable "Allow access to file URLs" for the Tampermonkey extension.  
See: https://www.tampermonkey.net/faq.php?locale=en#Q204

---

### Option A: Dev Container

Requires [VS Code](https://code.visualstudio.com/) and the [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers).

1. Open this folder in VS Code.
2. When prompted, **Reopen in Dev Container** (or via Command Palette: `Dev Containers: Reopen in Container`).
3. Dependencies are installed automatically.
4. Start the watch build:

```bash
npm run watch
```

---

### Option B: Local setup

1. Install [Node.js and npm](https://nodejs.org).
2. Install dependencies:

```bash
npm install
```

3. Start the watch build:

```bash
npm run watch
```

---

### Local development workflow

1. Copy the contents of `header-dev.js` into Tampermonkey's editor and save.
2. Run `npm run watch` — the script is recompiled automatically on every save.
3. Reload the WME page in the browser to pick up changes.

The `@require` line in `header-dev.js` points to `.out/main.user.js`. Adjust the path to match your local clone.

---

### npm scripts

| Script | What it does |
|---|---|
| `npm run watch` | Continuously compile `main.user.ts` → `.out/main.user.js` |
| `npm run compile` | Single compile run |
| `npm run build` | Compile + concatenate header into `releases/` |
| `npm run release` | Bump version in `header.js`, then build |

---

### Creating a release

1. Update `"version"` in `package.json`.
2. Run:

```bash
npm run release
```

A ready-to-publish file is created in the `releases/` folder.

---

### Updating the WME SDK typings

**Production (default):**

```bash
npm install --save-dev https://web-assets.waze.com/wme_sdk_docs/production/latest/wme-sdk-typings.tgz
```

**Beta:**

```bash
npm install --save-dev https://web-assets.waze.com/wme_sdk_docs/beta/latest/wme-sdk-typings.tgz
```

Full SDK documentation: https://web-assets.waze.com/wme_sdk_docs/production/latest/index.html

