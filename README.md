# AssetVault — Chrome Extension

A minimal, fast Chrome Extension for storing and accessing personal digital assets locally in your browser. No backend. No cloud. Just IndexedDB.

## Features

- Upload images, logos, PDFs, ZIPs, text, and prompt files
- Predefined categories: Logos, Images, Prompts, Banners, Documents, Other
- Instant search by filename
- Filter by category with live counts
- Grid and list view toggle
- Sort by newest, oldest, name, or size
- One-click download
- Open files in a new tab
- Star/favorite assets
- Recent uploads strip
- Delete with confirmation
- Toast notifications
- Fully offline — all data stored in IndexedDB

## Stack

- **React 18** + **Vite 5**
- **TailwindCSS 3**
- **IndexedDB** via [idb](https://github.com/jakearchibald/idb)
- **Manifest V3**

## Setup & Build

```bash
npm install
npm run build
```

Then in Chrome:
1. Go to `chrome://extensions/`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `dist/` folder

## Development

```bash
npm run dev
```

Opens `http://localhost:5173/popup.html` for browser-based development with hot reload.

## Project Structure

```
src/
├── App.jsx                  # Root component, global state
├── components/
│   ├── Dashboard.jsx        # Main view (search, filter, asset list)
│   ├── UploadModal.jsx      # Upload flow with drag & drop
│   ├── AssetCard.jsx        # Grid view card
│   ├── AssetListItem.jsx    # List view row
│   ├── CategoryFilter.jsx   # Category tab filter
│   ├── SearchBar.jsx        # Search input
│   ├── EmptyState.jsx       # Empty / no-results state
│   ├── ConfirmDialog.jsx    # Delete confirmation
│   ├── ToastContainer.jsx   # Toast notifications
│   ├── Header.jsx           # App header
│   └── Icons.jsx            # SVG icon components
└── utils/
    ├── db.js                # IndexedDB wrapper (idb)
    └── fileUtils.js         # File helpers, thumbnail generation
```
