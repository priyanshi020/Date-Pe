import { useEffect } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { LoadingView } from './components/loading/LoadingView';
import { ResultsView } from './components/results/ResultsView';
import { UploadView } from './components/upload/UploadView';
import { STATUS, useAnalyzer } from './hooks/useAnalyzer';
import { useHealth } from './hooks/useHealth';
import { usePhotoSelection } from './hooks/usePhotoSelection';

export default function App() {
  const health = useHealth();
  const selection = usePhotoSelection();
  const analyzer = useAnalyzer();

  // Every screen change starts at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [analyzer.status]);

  const startOver = () => {
    analyzer.reset();
    selection.clear();
  };

  return (
    <>
      <Header health={health} />

      <main className="main">
        {analyzer.status === STATUS.LOADING && <LoadingView photoCount={selection.photos.length} />}

        {analyzer.status === STATUS.DONE && (
          <ResultsView results={analyzer.results} onReset={startOver} />
        )}

        {analyzer.status === STATUS.IDLE && (
          <UploadView
            photos={selection.photos}
            error={selection.error || analyzer.error}
            onAddFiles={selection.addFiles}
            onRemovePhoto={selection.removePhoto}
            onAnalyze={() => analyzer.run(selection.photos)}
          />
        )}
      </main>

      <Footer />
    </>
  );
}
