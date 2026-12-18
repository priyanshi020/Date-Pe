import { useRef, useState } from 'react';
import { ACCEPTED_TYPES, MAX_PHOTOS } from '../../constants';

export function Dropzone({ onFiles }) {
  const inputRef = useRef(null);
  const [isOver, setIsOver] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsOver(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    onFiles(event.dataTransfer.files);
  };

  const handleChange = (event) => {
    onFiles(event.target.files);
    event.target.value = ''; // lets the same file be picked again
  };

  return (
    <div
      className={`drop ${isOver ? 'over' : ''}`.trim()}
      role="button"
      tabIndex={0}
      aria-label="Upload photos"
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="drop__inner">
        <div className="drop__icon">📷</div>
        <strong>Drop a photo here, or click to choose</strong>
        <span>
          JPG, PNG or WebP · up to {MAX_PHOTOS} photos · your photo is only used for this check
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        multiple
        hidden
        onChange={handleChange}
      />
    </div>
  );
}
