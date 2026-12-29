import { useCallback, useEffect, useMemo, useState } from "react";
import FolderPicker from "./components/FolderPicker.jsx";
import PhotoCard from "./components/PhotoCard.jsx";
import PhotoViewer from "./components/PhotoViewer.jsx";
import { useVirtualGrid } from "./hooks/useVirtualGrid.js";

function App() {
  const [photos, setPhotos] = useState([]);
  const [folderName, setFolderName] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [viewerIndex, setViewerIndex] = useState(null);

  useEffect(() => () => {
    photos.forEach(photo => URL.revokeObjectURL(photo.url));
  }, [photos]);

  const handleFiles = useCallback((files) => {
    setLoading(true);
    setNotice("");
    setViewerIndex(null);
    // Defer processing so the interface can paint before handling a huge FileList.
    window.setTimeout(() => {
      const images = [];
      let skipped = 0;
      for (const file of files) {
        if (!file.type.startsWith("image/")) { skipped++; continue; }
        try {
          images.push({
            id: `${file.name}-${file.lastModified}-${file.size}-${images.length}`,
            name: file.name,
            size: file.size,
            type: file.type,
            relativePath: file.webkitRelativePath || file.name,
            url: URL.createObjectURL(file)
          });
        } catch {
          skipped++;
        }
      }
      setPhotos(images);
      const firstPath = files.find(file => file.webkitRelativePath)?.webkitRelativePath;
      setFolderName(firstPath ? firstPath.split("/")[0] : "Selected folder");
      setNotice(images.length
        ? `${images.length.toLocaleString()} photos ready${skipped ? ` · ${skipped.toLocaleString()} non-image or unreadable files skipped` : ""}`
        : "No supported images were found in that folder.");
      setQuery("");
      setLoading(false);
    }, 0);
  }, []);

  const filteredPhotos = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term ? photos.filter(photo => photo.name.toLowerCase().includes(term)) : photos;
  }, [photos, query]);

  const virtual = useVirtualGrid(filteredPhotos);
  const openPhoto = useCallback((index) => setViewerIndex(index), []);
  const closeViewer = useCallback(() => setViewerIndex(null), []);
  const navigateViewer = useCallback((direction) => {
    setViewerIndex(current => current === null ? null : Math.max(0, Math.min(filteredPhotos.length - 1, current + direction)));
  }, [filteredPhotos.length]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="PixelVault home"><span className="brand-mark">▦</span> pixelvault</a>
        <div className="privacy"><span className="privacy-dot" /> PRIVATE BY DESIGN <span className="privacy-separator">·</span> FILES STAY ON YOUR DEVICE</div>
      </header>

      <section className="intro">
        <div className="eyebrow">YOUR LOCAL PHOTO LIBRARY</div>
        <h1>Every memory.<br /><span>Instantly in view.</span></h1>
        <p>A fast, private photo browser built for massive folders.<br className="desktop-break" /> No uploads. No waiting. Just your photos.</p>
        <FolderPicker onFiles={handleFiles} loading={loading} />
        <div className="privacy-note">⌁ &nbsp;Your photos never leave this browser.</div>
      </section>

      <section className="library">
        <div className="library-heading">
          <div>
            <div className="eyebrow">LIBRARY {folderName && <span className="folder-label">/ {folderName}</span>}</div>
            <h2>{photos.length ? "Your collection" : "Ready when you are"}</h2>
          </div>
          {photos.length > 0 && (
            <div className="library-stats">
              <span><strong>{filteredPhotos.length.toLocaleString()}</strong> photos</span>
              <span className="stat-divider" />
              <span><strong>{virtual.visibleItems.length}</strong> rendered</span>
            </div>
          )}
        </div>

        {photos.length > 0 && (
          <div className="toolbar">
            <label className="search-box">
              <span>⌕</span>
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search filenames…" />
              {query && <button onClick={() => setQuery("")} aria-label="Clear search">×</button>}
            </label>
            <span className="render-hint">VIRTUAL GRID · {virtual.visibleItems.length} / {filteredPhotos.length} IN DOM</span>
          </div>
        )}

        {notice && <div className="notice">{notice}</div>}
        {photos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">▧</div>
            <strong>Your gallery is waiting</strong>
            <span>Choose a folder to browse its images. Your files remain local.</span>
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="empty-state compact"><strong>No matching photos</strong><span>Try another filename.</span></div>
        ) : (
          <div className="grid-scroller" ref={virtual.scrollerRef} onScroll={virtual.onScroll}>
            <div className="grid-spacer" style={{ height: virtual.totalHeight }}>
              <div className="photo-grid" style={{
                transform: `translateY(${virtual.offsetY}px)`,
                gridTemplateColumns: `repeat(${virtual.columns}, minmax(0, 1fr))`
              }}>
                {virtual.visibleItems.map(photo => (
                  <PhotoCard key={photo.id} photo={photo} onOpen={openPhoto} />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>PIXELVAULT © 2026</span>
        <span>BUILT FOR BIG LIBRARIES <b>✳</b></span>
      </footer>

      {viewerIndex !== null && (
        <PhotoViewer photos={filteredPhotos} index={viewerIndex} onClose={closeViewer} onNavigate={navigateViewer} />
      )}
    </main>
  );
}

export default App;