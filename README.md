# PixelVault — Virtualized Photo Browser

A client-side React photo browser designed to stay responsive with very large folders. Files are never uploaded.

## Features

- Select a local folder using the browser's folder picker (`webkitdirectory`).
- Displays supported image files in a responsive grid.
- Virtualized rendering: only visible rows plus a small overscan buffer are mounted.
- Search filenames, open a large photo viewer, and navigate with Left/Right arrow keys or on-screen controls.
- Viewer metadata: filename, dimensions, file size, MIME type, and relative path.
- Skips non-image files, handles empty folders, and shows an empty-search state.
- Live rendered-item count and object URL cleanup.
- No backend, account, or API key required.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run build
npm run preview
```

## How virtualization works

`src/hooks/useVirtualGrid.js` measures the scroll viewport and calculates the number of columns from its width. It derives the first and last visible rows from `scrollTop`, viewport height, and a three-row overscan buffer. The full scroll height is represented by a spacer element, while only the calculated slice of photos is rendered and translated to its correct vertical offset. This keeps the DOM small even when the selected folder contains tens of thousands of images.

The grid uses fixed-height rows/cards for predictable calculations. The viewer is separate from the grid and only loads dimensions for the currently selected photo.

## Code structure

- `src/App.jsx` — folder processing, filtering, app layout, viewer state, object URL lifecycle.
- `src/hooks/useVirtualGrid.js` — viewport measurement and virtual row calculation.
- `src/components/FolderPicker.jsx` — local folder input.
- `src/components/PhotoCard.jsx` — individual thumbnail card and file-size formatting.
- `src/components/PhotoViewer.jsx` — full-size viewer, keyboard navigation, metadata.
- `src/styles.css` — responsive dark UI.

## Performance notes

- Uses `URL.createObjectURL()` instead of converting every file to a base64 data URL.
- The grid renders only the visible slice and overscan rows.
- Thumbnail images use lazy loading and asynchronous decoding.
- Image dimensions are read only when a photo is opened, not for all 20,000 files up front.

## Limitations

- Folder selection depends on browser support for the `webkitdirectory` attribute; use a current desktop version of Chrome or Edge for the best experience.
- Browsers do not provide a universal native folder picker API across all platforms.
- The grid uses a uniform row height rather than masonry.
- The browser still receives the selected File objects and creates one object URL per supported image. Extremely large folders are subject to browser memory limits.
- Browsers may restrict local file access after the page is closed; select the folder again in a new session.
- The app filters by the browser-provided image MIME type. Files with missing or incorrect MIME types may be skipped.

## Privacy

All file reading and rendering happen in the browser. There is no upload endpoint or server-side file handling.
