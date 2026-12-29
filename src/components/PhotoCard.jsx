export default function PhotoCard({ photo, onOpen }) {
  return (
    <button className="photo-card" onClick={() => onOpen(photo.index)} title={photo.name}>
      <img src={photo.url} alt={photo.name} loading="lazy" decoding="async" />
      <span className="photo-caption">
        <span className="photo-name">{photo.name}</span>
        <span className="photo-size">{formatBytes(photo.size)}</span>
      </span>
    </button>
  );
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}