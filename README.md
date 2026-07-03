# AssetVault

<p align="center">
  <strong>A fast, offline-first Chrome extension for storing and organizing your personal digital assets — right inside the browser.</strong>
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="TailwindCSS 3" src="https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white">
  <img alt="Storage IndexedDB" src="https://img.shields.io/badge/Storage-IndexedDB-F9A825">
</p>

---

AssetVault is a browser-action popup that turns Chrome into a personal library for the files you reach for again and again — logos, banners, reusable images, PDFs, and saved prompts. Everything lives in your browser's **IndexedDB**: there is no backend, no account, and no network request. Your files never leave your machine.

## Highlights

- 📦 **Local & private** — files are stored entirely in IndexedDB; nothing is uploaded anywhere.
- ⚡ **Instant** — search, filter, and sort happen in-memory with no round trips.
- 🖼️ **Auto thumbnails** — images get a compact WebP preview generated on upload.
- 🗂️ **Six categories** — Logos, Images, Prompts, Banners, Documents, Other.
- 🌙 **Dark, focused UI** — a 420×600 popup built for quick grab-and-go access.

## Features

| Area | What you get |
| --- | --- |
| **Upload** | Drag & drop or file-picker upload for images, PDFs, ZIPs, and text/prompt files (`.txt`, `.md`, `.prompt`) |
| **Organize** | Assign each asset to a category; filter by category with live counts |
| **Find** | Instant filename search and multi-mode sorting (newest, oldest, name, size) |
| **View** | Toggle between grid and list layouts; browse a "recent uploads" strip |
| **Act** | One-click download, open in a new tab, star/favorite, and delete with confirmation |
| **Feedback** | Non-blocking toast notifications for every action |

## Tech Stack

- **React 18** with hooks for all UI and state
- **Vite 5** for dev server and production builds
- **TailwindCSS 3** (+ PostCSS / Autoprefixer) for styling
- **IndexedDB** via [`idb`](https://github.com/jakearchibald/idb) for persistence
- **Chrome Manifest V3** — the extension only requests the `storage` permission

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm
- Google Chrome (or any Chromium-based browser that supports Manifest V3)

### Build & install

```bash
npm install
npm run build
```

Then load the built extension into Chrome:

1. Open `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the generated **`dist/`** folder

Pin the AssetVault icon to your toolbar and click it to open the popup.

### Local development

```bash
npm run dev
```

This serves the popup at `http://localhost:5173/popup.html` with hot-module reload, so you can build the UI in a normal browser tab without reloading the extension. Data is still stored in IndexedDB, scoped to `localhost`.

> **Tip:** after each `npm run build`, click the reload icon on the AssetVault card in `chrome://extensions/` to pick up your changes.

## How It Works

Uploaded files are read into an `ArrayBuffer` and stored as records in a single IndexedDB object store (`AssetVaultDB` → `assets`), keyed by a unique `id` and indexed by `category`, `uploadDate`, and `favorite`. For images, a downscaled WebP thumbnail (max 160px) is generated on the client so the grid stays snappy. Downloads and "open in new tab" reconstruct a `Blob` from the stored buffer and hand it to the browser via an object URL.

Because all data is local:

- There is **no sync** across machines or profiles.
- Clearing browser data / removing the extension **erases your vault**.
- Storage is bounded by the browser's IndexedDB quota.

## Project Structure

```
AssetVault/
├── popup.html               # Extension popup entry (Vite build input)
├── public/
│   └── manifest.json        # Chrome Manifest V3 (storage permission only)
├── src/
│   ├── main.jsx             # React entry point
│   ├── App.jsx              # Root component, global state & handlers
│   ├── index.css            # Tailwind layers + base styles
│   ├── components/
│   │   ├── Dashboard.jsx        # Main view: search, filter, sort, asset list
│   │   ├── UploadModal.jsx      # Upload flow with drag & drop
│   │   ├── AssetCard.jsx        # Grid-view card
│   │   ├── AssetListItem.jsx    # List-view row
│   │   ├── CategoryFilter.jsx   # Category tab filter with counts
│   │   ├── SearchBar.jsx        # Filename search input
│   │   ├── EmptyState.jsx       # Empty / no-results state
│   │   ├── ConfirmDialog.jsx    # Delete confirmation
│   │   ├── ToastContainer.jsx   # Toast notifications
│   │   ├── Header.jsx           # App header
│   │   └── Icons.jsx            # Inline SVG icon components
│   └── utils/
│       ├── db.js               # IndexedDB wrapper (idb)
│       └── fileUtils.js        # Categories, formatting, thumbnails, download helpers
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## npm Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Produce the production extension in `dist/` |
| `npm run preview` | Preview the production build locally |

## License

No license file is currently included in this repository. Add a `LICENSE` file to define how others may use the project.
