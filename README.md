# AssetVault — Chrome Extension

A minimal, fast Chrome Extension for storing and accessing personal digital assets locally in your browser. No backend. No cloud. Just IndexedDB.

## Features

- Upload images, logos, PDFs, ZIPs, text, and prompt files — **multiple files at once**
- **Save links** — store URLs, then copy or open them later
- **Notepad** — save plain text or code snippets (with a monospace/code mode) and reuse them anytime
- **Copy to clipboard** — copy images, text, notes, and links with one click
- Predefined categories: Logos, Images, Prompts, Banners, Documents, Other
- Dedicated Links and Notes filters, plus Starred
- Instant search by name (also searches note contents and link URLs)
- Filter by category with live counts
- Grid and list view toggle
- Sort by newest, oldest, name, or size
- One-click download
- Open files or links in a new tab
- Edit saved links and notes
- Star/favorite items
- Recent strip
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
│   ├── Dashboard.jsx        # Main view (search, filter, item list)
│   ├── UploadModal.jsx      # Multi-file upload flow with drag & drop
│   ├── LinkModal.jsx        # Save / edit a URL
│   ├── NoteModal.jsx        # Create / edit a text or code note
│   ├── AssetCard.jsx        # Grid view card (files, links, notes)
│   ├── AssetListItem.jsx    # List view row (files, links, notes)
│   ├── CategoryFilter.jsx   # Category / Links / Notes tab filter
│   ├── SearchBar.jsx        # Search input
│   ├── EmptyState.jsx       # Empty / no-results state
│   ├── ConfirmDialog.jsx    # Delete confirmation
│   ├── ToastContainer.jsx   # Toast notifications
│   ├── Header.jsx           # App header with Add menu
│   └── Icons.jsx            # SVG icon components
└── utils/
    ├── db.js                # IndexedDB wrapper (idb), file/link/note records
    └── fileUtils.js         # File/link/note helpers, thumbnails, clipboard copy
```

`public/icons/` holds the extension icons (16/32/48/128), referenced from `public/manifest.json`.

## Data model

All items live in a single IndexedDB store, distinguished by a `kind` field:

- `kind: 'file'` — uploaded files (image thumbnails, binary data)
- `kind: 'link'` — a saved URL
- `kind: 'note'` — text / code content

Legacy records created before this field are migrated to `kind: 'file'` automatically on first open (DB version 2).
