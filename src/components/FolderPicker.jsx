export default function FolderPicker({ onFiles, loading }) {
  return (
    <label className={`folder-button ${loading ? "disabled" : ""}`}>
      <span className="folder-icon">＋</span>
      {loading ? "Reading folder…" : "Choose a folder"}
      <input
        type="file"
        accept="image/*"
        multiple
        webkitdirectory=""
        directory=""
        onChange={(event) => {
          const files = Array.from(event.target.files || []);
          onFiles(files);
          event.target.value = "";
        }}
        disabled={loading}
      />
    </label>
  );
}