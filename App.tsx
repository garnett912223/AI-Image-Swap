
import React, { useState, useCallback } from 'react';
import { SwapMode } from './types';
import ImageUploader from './components/ImageUploader';
import { generateSwappedImage } from './services/geminiService';

const App: React.FC = () => {
  const [swapMode, setSwapMode] = useState<SwapMode>(SwapMode.Face);
  const [personImage, setPersonImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [sourceImage, setSourceImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunPrompt = useCallback(async () => {
    if (!personImage || !sourceImage) {
      setError("Please upload both images.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateSwappedImage(personImage, sourceImage, swapMode);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [personImage, sourceImage, swapMode]);

  const sourceLabel = swapMode === SwapMode.Face ? "Source Face Image" : "Source Clothes Image";

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-950 p-6 border-b-2 md:border-b-0 md:border-r-2 border-slate-800">
        <h1 className="text-2xl font-bold text-white mb-8">
          <span className="text-blue-400">AI</span> Image Swap
        </h1>
        <nav className="space-y-4">
          <button
            onClick={() => setSwapMode(SwapMode.Face)}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 ${
              swapMode === SwapMode.Face ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            Face Swap
          </button>
          <button
            onClick={() => setSwapMode(SwapMode.Clothes)}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 ${
              swapMode === SwapMode.Clothes ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            Clothes Swap
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <ImageUploader 
              id="person-image"
              label="Person Image" 
              onImageUpload={(data, mimeType) => setPersonImage({ data, mimeType })} 
            />
            <ImageUploader 
              id="source-image"
              label={sourceLabel}
              onImageUpload={(data, mimeType) => setSourceImage({ data, mimeType })}
            />
          </div>

          <div className="text-center mb-8">
            <button
              onClick={handleRunPrompt}
              disabled={!personImage || !sourceImage || isLoading}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
            >
              {isLoading ? 'Generating...' : 'Run Prompt'}
            </button>
          </div>

          {error && <div className="text-center p-4 bg-red-900/50 text-red-300 border border-red-500 rounded-lg">{error}</div>}

          <div className="w-full aspect-square bg-slate-800 border-2 border-dashed border-slate-600 rounded-lg flex items-center justify-center mt-4">
            {isLoading && (
              <div className="flex flex-col items-center text-slate-400">
                <svg className="animate-spin h-10 w-10 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Generating your image...</span>
              </div>
            )}
            {generatedImage && !isLoading && (
              <img src={generatedImage} alt="Generated result" className="max-w-full max-h-full object-contain rounded-lg" />
            )}
            {!isLoading && !generatedImage && (
              <div className="text-center text-slate-500">
                <p>Your generated image will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
