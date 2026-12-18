import { useCallback, useEffect, useRef, useState } from 'react';
import { ACCEPTED_TYPES, MAX_FILE_MB, MAX_PHOTOS } from '../constants';

let nextId = 1;

/** Returns an error message if the file cannot be used, otherwise null. */
function validateFile(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) return `"${file.name}" is not a JPG, PNG or WebP image.`;
  if (file.size > MAX_FILE_MB * 1e6) return `"${file.name}" is larger than ${MAX_FILE_MB} MB.`;
  return null;
}

/**
 * The photos the user picked (up to MAX_PHOTOS), with a preview URL for each.
 * Owns the preview URLs, so it also frees them when a photo is removed.
 */
export function usePhotoSelection() {
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  const addFiles = useCallback((fileList) => {
    setError(null);
    const accepted = [];
    let room = MAX_PHOTOS - photosRef.current.length;
    let firstError = null;

    for (const file of fileList) {
      if (room <= 0) {
        firstError ??= `You can add up to ${MAX_PHOTOS} photos.`;
        break;
      }
      const problem = validateFile(file);
      if (problem) {
        firstError ??= problem;
        continue;
      }
      accepted.push({ id: nextId++, file, name: file.name, url: URL.createObjectURL(file) });
      room--;
    }

    if (accepted.length) setPhotos((current) => [...current, ...accepted]);
    if (firstError) setError(firstError);
  }, []);

  const removePhoto = useCallback((id) => {
    setPhotos((current) => {
      const removed = current.find((photo) => photo.id === id);
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((photo) => photo.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.url));
    setPhotos([]);
    setError(null);
  }, []);

  // Free any remaining preview URLs when the app unmounts.
  useEffect(() => () => photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.url)), []);

  return { photos, error, addFiles, removePhoto, clear };
}
