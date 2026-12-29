import { useEffect, useState } from "react";
import { formatBytes } from "./PhotoCard.jsx";

export default function PhotoViewer({ photos, index, onClose, onNavigate }) {
  const photo = photos[index];
  const [dimensions, setDimensions] = useState("Loading dimensions…");

  useEffect(() => {
    if (!photo) return;
    let active = true;
    const image = new Image();
    image.onload = () => {
      if (active) setDimensions(`${image.naturalWidth} × ${image.naturalHeight}`);
    };
    image.onerror = () => { if (active) setDimensions("Dimensions unavailable"); };
    image.src = photo.url;
    return () => { active = false; image.src = ""; };
  }, [photo]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onNavigate(-1);
      if (event.key === "ArrowRight") onNavigate(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNavigate]);

  if (!photo) return null;
  return (
    <div className="viewer-backdrop" role="dialog" aria-modal="true" aria-label="Photo viewer" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="viewer">
        <header className="viewer-header">
          <div className="viewer-title">
            <strong>{photo.name}</strong>
            <span>{index + 1} of {photos.length}</span>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close viewer">✕</button>
        </header>
        <div className="viewer-stage">
          <button className="nav-button previous" onClick={() => onNavigate(-1)} disabled={index === 0} aria-label="Previous photo">‹</button>
          <img src={photo.url} alt={photo.name} />
          <button className="nav-button next" onClick={() => onNavigate(1)} disabled={index === photos.length - 1} aria-label="Next photo">›</button>
        </div>
        <footer className="metadata">
          <span><small>DIMENSIONS</small>{dimensions}</span>
          <span><small>FILE SIZE</small>{formatBytes(photo.size)}</span>
          <span><small>FILE TYPE</small>{photo.type || "Unknown"}</span>
          <span><small>LOCATION</small>{photo.relativePath || photo.name}</span>
        </footer>
      </div>
    </div>
  );
}