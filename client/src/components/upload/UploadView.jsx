import { MAX_PHOTOS } from '../../constants';
import { Button } from '../common/Button';
import { Dropzone } from './Dropzone';
import { ThumbnailList } from './ThumbnailList';

export function UploadView({ photos, error, onAddFiles, onRemovePhoto, onAnalyze }) {
  const count = photos.length;
  const buttonLabel = count > 1 ? `Analyze & rank ${count} photos` : 'Analyze photo';

  return (
    <section>
      <div className="hero">
        <h1>
          Is this your best <span className="grad">first impression?</span>
        </h1>
        <p>
          Upload a profile photo and get a clear verdict, a score out of 10, the reasons behind it,
          and exactly how to improve it. Add up to {MAX_PHOTOS} photos to see which one to lead
          with.
        </p>
      </div>

      <Dropzone onFiles={onAddFiles} />
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}

      <ThumbnailList photos={photos} onRemove={onRemovePhoto} />
      {count > 0 && <Button onClick={onAnalyze}>{buttonLabel}</Button>}
    </section>
  );
}
