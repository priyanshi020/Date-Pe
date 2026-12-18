export function ThumbnailList({ photos, onRemove }) {
  if (!photos.length) return null;

  return (
    <div className="thumbs">
      {photos.map((photo, index) => (
        <div className="thumb" key={photo.id}>
          <img src={photo.url} alt={`Selected photo ${index + 1}`} />
          <button type="button" aria-label="Remove photo" onClick={() => onRemove(photo.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
