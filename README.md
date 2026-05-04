# JSON Visual Editor

**Live demo → [https://thasneem36.github.io/json-visual](https://thasneem36.github.io/json-visual)**

A dark, minimal, developer-tool–style JSON editor that runs entirely in the browser. Drop any JSON file and get an auto-generated form UI with a live syntax-highlighted preview — no backend, no account, no data leaves your machine.

---

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Building for Production](#building-for-production)
- [Deploying to GitHub Pages](#deploying-to-github-pages)
- [How to Use](#how-to-use)
  - [Opening a File](#opening-a-file)
  - [The Editor Layout](#the-editor-layout)
  - [Adding New Items](#adding-new-items)
  - [Editing Existing Data](#editing-existing-data)
  - [Array Sub-Fields](#array-sub-fields)
  - [Saving Changes](#saving-changes)
  - [Searching and Filtering](#searching-and-filtering)
  - [Copying and Downloading](#copying-and-downloading)
- [File System Access API](#file-system-access-api)
- [Browser Support](#browser-support)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)

---

## Features

- **Open File** — native file picker via the File System Access API; holds a writable handle so you can save back to the original file with one click
- **Drag & Drop** — drop any `.json` file onto the landing screen (fallback mode, download to save)
- **Paste from Clipboard** — press `Ctrl+V` / `Cmd+V` anywhere on the landing screen
- **Auto-generated form** — recursively reads your JSON structure and renders the right input for every type
  - `string` → text input
  - `number` → number input
  - `boolean` → animated toggle switch
  - `null` → display-only chip
  - `object` → collapsible section with all child fields
  - `array` → collapsible list with all items
- **Add New Item form** — schema-inferred input form at the top of the editor; supports multi-row sub-field entry for array-type fields and auto-assigns `id`
- **Live JSON preview** — syntax-highlighted, line-numbered, updates on every keystroke
- **Save to disk** — writes back to the exact same file with no rename or download dialog (requires File System Access API)
- **Download fallback** — saves a `.json` file when no file handle is available
- **Search / filter keys** — type in the topbar to show only matching branches
- **Copy JSON** — copies the full prettified JSON to the clipboard
- **Dark theme** — `#0e0e10` background, lime `#c8f564` accents throughout
- **No backend, no storage, no external APIs** — everything runs client-side

---

## Prerequisites

- [Node.js](https://nodejs.org/) v16 or later
- npm v7 or later (comes with Node.js)

---

## Installation

```bash
# 1. Clone or download the repository
git clone https://github.com/your-username/json-visual-editor.git

# 2. Enter the project directory
cd json-visual-editor

# 3. Install dependencies
npm install
```

---

## Running Locally

```bash
npm run dev
```

Vite starts a dev server (usually at `http://localhost:5173`). Open that URL in your browser. The page hot-reloads automatically whenever you edit a source file.

---

## Building for Production

```bash
npm run build
```

Output lands in the `dist/` folder. You can preview the production build locally before deploying:

```bash
npm run preview
```

---

## Deploying to GitHub Pages

`vite.config.js` already sets `base: './'` so all asset paths are relative — the build works from any subdirectory.

**Option A — Manual upload**

1. Run `npm run build`
2. Push the contents of `dist/` to the `gh-pages` branch of your repository
3. In your repo settings → Pages → set the source to the `gh-pages` branch

**Option B — GitHub Actions (recommended)**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Install dependencies
        run: npm install

      - name: Build
        run: npm run build

      - name: Deploy
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

Push to `main` and the site deploys automatically on every commit.

---

## How to Use

### Opening a File

When you first open the app you land on the **landing screen**.

#### Via the Open File button *(recommended)*

Click **Open File** — your OS native file picker appears. Select any `.json` file. The app reads it and holds a **writable file handle**, which means you can save changes directly back to the same file on disk without any download or rename.

#### Via drag & drop

Drag a `.json` file from your file explorer and drop it onto the dashed drop zone. The file loads in **download-only mode** — the browser's drag-and-drop API does not expose a writable handle, so changes are saved by downloading a new copy.

#### Via clipboard

Copy a JSON string from anywhere (another editor, a terminal, a browser devtools panel), then press `Ctrl+V` (Windows/Linux) or `Cmd+V` (macOS) while the landing screen is focused. The app parses the clipboard content and opens it immediately. Also works with the **Paste from clipboard** button.

#### Load example JSON

Click **Load example JSON** to open a pre-built sample object so you can explore the editor without having a file handy.

---

### The Editor Layout

Once a file is open the UI splits into two panels:

```
┌─────────────────────────────────┬────────────────────────────────┐
│  FORM EDITOR                    │  LIVE JSON              [live] │
│                                 │                                │
│  ┌ Add new item ──────────────┐ │   1  {                        │
│  │  name   [string] [_______] │ │   2    "name": "Alice",       │
│  │  age    [number] [_______] │ │   3    "age": 30,             │
│  │  skills [array]            │ │   4    "skills": [            │
│  │    [_______] + Add Sub     │ │   5      "react"              │
│  │  [ Add item ]              │ │   6    ]                      │
│  └────────────────────────────┘ │   7  }                        │
│                                 │                                │
│  ▼ object  7 keys               │                                │
│    name   [string] [Alice     ] │                                │
│    age    [number] [30        ] │                                │
│    ▼ skills [array] 1 item      │                                │
│      [0] [string] [react     ] │                                │
│      + add item                 │                                │
└─────────────────────────────────┴────────────────────────────────┘
```

- **Left panel** — Form Editor: auto-generated inputs for every field in your JSON
- **Right panel** — Live JSON: syntax-highlighted prettified JSON that updates in real time as you type

The **topbar** (sticky, always visible) contains:
- `{}` logo and the current filename
- A save-status indicator (`● Saved` / `● Unsaved changes`) when a file handle exists
- A **Filter keys** search box
- **New** — returns to the landing screen
- **Copy JSON** — copies the full JSON string to the clipboard
- **Save** (lime button) — writes back to the original file, or **Download** in fallback mode

---

### Adding New Items

At the very top of the Form Editor panel sits the **Add New Item** form. It auto-detects the shape of your data and renders the appropriate inputs:

| JSON shape | What you see |
|---|---|
| Array of objects `[{…}, …]` | One labeled input per key, typed correctly |
| Array of primitives `["a", "b"]` | A single value input |
| Empty array `[]` | A single value input |
| Plain object `{…}` | A `key` + `value` row |

**How to add an item (array of objects)**

1. Fill in each field in the form at the top
2. For array-type fields (e.g. `skills`), use the sub-field rows — see [Array Sub-Fields](#array-sub-fields)
3. Click **Add item**
4. The new object is appended to the array
5. The form clears so you can enter the next item immediately
6. If your objects have an `id` field, it is auto-assigned as `max(existing ids) + 1` — you never set it manually

**How to add a field (plain object)**

1. Type a key name in the left input
2. Type a value in the right input (plain strings work; valid JSON is also parsed, so `true`, `42`, `[1,2,3]`, and `{"a":1}` all work)
3. Press `Enter` or click **Add field**

---

### Editing Existing Data

The existing items tree appears below the Add New Item form. Every value is directly editable:

- **Strings** — click the text input and type; the JSON preview updates on every keystroke
- **Numbers** — click the number input and type or use the up/down arrows
- **Booleans** — click the toggle switch to flip between `true` and `false`
- **Null** — displayed as a non-editable `null` chip (to change the value, delete the field and re-add it)
- **Objects** — shown as a collapsible section; click the chevron or the header row to expand / collapse
- **Arrays** — same collapsible treatment; each item has its own typed input

**Deleting a field or item**

Hover over any row — a `×` button appears on the right. Click it to remove that field from the parent object or that item from the parent array. The deletion is immediate and reflected in the live JSON preview.

**Adding a nested field or item**

Every object section has a **+ add field** button at the bottom of its children. Every array section has a **+ add item** button. Click either to reveal an inline input; press `Enter` to confirm or `Escape` to cancel.

**Collapsing sections**

Click the chevron `›` or anywhere on the header row of an object or array to collapse it. Collapsed sections still show the type badge and a count of keys / items so you know what's inside.

---

### Array Sub-Fields

When adding a new item whose schema includes an array-type field (e.g. `skills: ["react", "node"]`), the Add New Item form renders a multi-row input instead of a single box:

```
skills  [array]
  [_______________]  + Add Sub Field
  [_______________]  + Add Sub Field   ×
  [_______________]  + Add Sub Field   ×
```

- **+ Add Sub Field** — appends a new empty input row below the current one
- **×** — removes that row (hidden when only one row remains so the field can't accidentally go empty)
- When you click **Add item**, all non-empty rows are collected into a real JS array and stored as the field value
- Empty rows are automatically stripped before saving

---

### Saving Changes

#### With a file handle (Open File path)

The topbar shows a status indicator next to the filename:

| Indicator | Meaning |
|---|---|
| *(none)* | File is up to date, no edits since last save |
| `● Unsaved changes` (amber) | Edits have been made since the last save |
| `● Saving…` | Write in progress |
| `● Saved` (green) | Last save succeeded |
| `● Save failed` (red) | Write was rejected (disk full, permissions, etc.) |

Click the lime **Save** button to write changes back to the original file instantly. No dialog, no download, no rename — the file on disk is updated in place.

#### Without a file handle (drag-drop / paste / example)

The Save button is replaced by a **Download** button. Clicking it downloads a `.json` file with the original filename (or `untitled.json` / `pasted.json` / `example.json` as appropriate).

---

### Searching and Filtering

Type any text into the **Filter keys…** input in the topbar. The Form Editor instantly collapses or hides branches that have no matching keys, making it easy to find a specific field in a large or deeply nested JSON file.

- Matching is **case-insensitive** and checks key names
- Parent objects and arrays that contain a matching descendant stay visible even if they don't match directly
- Clear the search with the `×` button inside the search box or by deleting the text

---

### Copying and Downloading

**Copy JSON** — copies the full prettified (2-space indented) JSON string to the clipboard. The button briefly shows `Copied!` in green to confirm.

**Download** — available when no file handle exists. Saves the current JSON as a `.json` file using the original filename. The file reflects all edits made in the session.

---

## File System Access API

The **File System Access API** (`showOpenFilePicker` / `createWritable`) is what enables true in-place saving. When you open a file via the **Open File** button, the browser asks for your permission to read and write that specific file. Once granted, the app holds a `FileSystemFileHandle` for the entire session and uses it every time you click **Save**.

**What it means for you:**
- No downloads, no duplicate files, no renaming — the original file is updated
- The permission is scoped to the one file you opened and lasts for the browser session
- You can revoke it at any time from your browser's site permissions

**Fallback behaviour:**

If your browser does not support the API (Firefox, Safari as of this writing), the app shows an amber warning banner on the landing screen and falls back gracefully — drag-and-drop, clipboard paste, and the example loader all still work; the only difference is that saving produces a downloaded file instead of writing in place.

---

## Browser Support

| Browser | Open File + Save | Drag & Drop | Clipboard Paste |
|---|---|---|---|
| Chrome 86+ | ✅ Full support | ✅ | ✅ |
| Edge 86+ | ✅ Full support | ✅ | ✅ |
| Opera 72+ | ✅ Full support | ✅ | ✅ |
| Firefox | ⚠ Download only | ✅ | ✅ |
| Safari | ⚠ Download only | ✅ | ✅ |

---

## Project Structure

```
json-visual-editor/
├── index.html                  # HTML entry point (loads fonts, mounts #root)
├── vite.config.js              # Vite config — base: './' for GitHub Pages
├── package.json
├── .gitignore
│
└── src/
    ├── main.jsx                # ReactDOM.createRoot entry
    ├── App.jsx                 # Root state: screen, jsonData, filename, fileHandle
    ├── App.css                 # All styles (single flat file, CSS custom properties)
    │
    └── components/
        ├── Landing.jsx         # Landing screen — Open File, drop zone, clipboard
        ├── Editor.jsx          # Editor shell — topbar + two-column layout + save logic
        ├── TopBar.jsx          # Sticky topbar — filename, status dot, search, buttons
        ├── NewItemForm.jsx     # Schema-inferred "Add new item" form at top of left panel
        ├── FormEditor.jsx      # Recursive form tree for existing JSON data
        └── JSONPreview.jsx     # Syntax-highlighted, line-numbered JSON preview
```

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| UI framework | React 18 | Declarative, component-based, no unnecessary complexity |
| Build tool | Vite 4 | Instant dev server, fast HMR, clean production builds |
| Styling | Plain CSS (custom properties) | No build-time dependencies, full control, zero overhead |
| Fonts | DM Mono + DM Sans (Google Fonts) | Clean developer-aesthetic pairing |
| File I/O | File System Access API + FileReader | Native save-in-place; graceful fallback for unsupported browsers |
| Deployment | GitHub Pages (`base: './'`) | Free, static, no server needed |
| Dependencies | React + ReactDOM only | No UI libraries, no state managers, no extra weight |

---

## License

MIT — do whatever you like with it.
