import React, { useState, useEffect, useCallback } from 'react';
import { ImageFile, ResizeSettings, OutputFormat, ProcessedImage } from './types';
import { readFileAsDataURL, loadImage, processImage, formatBytes } from './utils/imageProcessor';
import DropZone from './components/DropZone';
import ResizeControls from './components/ResizeControls';
import { ArrowLeft, ZoomIn, Image as ImageIcon } from 'lucide-react';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [zoom, setZoom] = useState(false);

  const [settings, setSettings] = useState<ResizeSettings>({
    width: 0,
    height: 0,
    maintainAspectRatio: true,
    quality: 0.9,
    format: OutputFormat.JPEG,
  });

  const handleFileSelected = async (file: File) => {
    try {
      const previewUrl = await readFileAsDataURL(file);
      const img = await loadImage(previewUrl);

      setOriginalImage({
        file,
        previewUrl,
        width: img.width,
        height: img.height,
        size: file.size,
        name: file.name,
      });

      setSettings(prev => ({
        ...prev,
        width: img.width,
        height: img.height,
        // Default to JPEG usually better for compression unless transparent
        format: file.type === 'image/png' || file.type === 'image/webp' ? (file.type as OutputFormat) : OutputFormat.JPEG
      }));

    } catch (error) {
      console.error("Failed to load image", error);
    }
  };

  // Debounced processing to avoid lagging while dragging sliders
  useEffect(() => {
    if (!originalImage) return;

    const timer = setTimeout(async () => {
      setIsProcessing(true);
      try {
        const result = await processImage(originalImage.previewUrl, settings);
        setProcessedImage({
          blob: result.blob,
          previewUrl: result.previewUrl,
          width: settings.width,
          height: settings.height,
          size: result.blob.size
        });
      } catch (err) {
        console.error("Processing failed", err);
      } finally {
        setIsProcessing(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [originalImage, settings.width, settings.height, settings.quality, settings.format]);

  const handleReset = () => {
    setOriginalImage(null);
    setProcessedImage(null);
    setSettings({
      width: 0,
      height: 0,
      maintainAspectRatio: true,
      quality: 0.9,
      format: OutputFormat.JPEG,
    });
  };

  const handleDownload = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.href = processedImage.previewUrl;
    const ext = settings.format.split('/')[1];
    const originalName = originalImage?.name.substring(0, originalImage.name.lastIndexOf('.')) || 'image';
    link.download = `${originalName}-resized.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
               <ImageIcon size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Resizify Pro
            </h1>
          </div>
          <div className="text-sm text-slate-500 font-medium hidden sm:block">
             Secure, Client-side Image Processing
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6 overflow-hidden">
        {!originalImage ? (
          <div className="flex-1 flex items-center justify-center animate-in fade-in zoom-in duration-500">
            <DropZone onFileSelected={handleFileSelected} />
          </div>
        ) : (
          <div className="max-w-7xl mx-auto w-full h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6 animate-in slide-in-from-bottom-8 duration-500">
            
            {/* Preview Area */}
            <div className="flex-1 bg-slate-900/50 rounded-3xl border border-slate-800 relative overflow-hidden flex flex-col shadow-2xl">
              
              {/* Toolbar */}
              <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-slate-900/80 to-transparent">
                 <button 
                  onClick={handleReset}
                  className="bg-black/40 hover:bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all"
                 >
                   <ArrowLeft size={16} /> New Image
                 </button>

                 <div className="flex gap-2">
                    <button 
                      onClick={() => setZoom(!zoom)}
                      className={`p-2 rounded-full backdrop-blur-md transition-all ${zoom ? 'bg-indigo-600 text-white' : 'bg-black/40 text-slate-300 hover:bg-black/60'}`}
                      title="Toggle Fit/Actual Size"
                    >
                      <ZoomIn size={18} />
                    </button>
                 </div>
              </div>

              {/* Stats Bar */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
                 <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-full px-5 py-2 flex items-center gap-6 shadow-xl">
                    <div className="text-center">
                       <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Original</p>
                       <p className="text-xs font-medium text-slate-200">{originalImage.width} × {originalImage.height}</p>
                       <p className="text-[10px] text-slate-400">{formatBytes(originalImage.size)}</p>
                    </div>
                    <div className="w-px h-6 bg-white/20"></div>
                    <div className="text-center">
                       <p className="text-[10px] text-indigo-400 uppercase tracking-wider font-bold">New</p>
                       <p className="text-xs font-medium text-indigo-200">{settings.width} × {settings.height}</p>
                       <p className="text-[10px] text-indigo-300">
                        {processedImage ? formatBytes(processedImage.size) : '...'}
                       </p>
                    </div>
                 </div>
              </div>

              {/* Image Canvas */}
              <div className="flex-1 relative overflow-auto custom-scrollbar flex items-center justify-center p-8 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
                {processedImage ? (
                   <img 
                    src={processedImage.previewUrl} 
                    alt="Preview" 
                    className={`
                      max-w-none transition-all duration-300 ease-out shadow-2xl rounded-sm
                      ${zoom ? 'scale-100' : 'max-h-full max-w-full object-contain'}
                    `}
                    style={{ 
                      imageRendering: 'high-quality',
                    }}
                   />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-slate-500">
                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm font-medium">Generating Preview...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Controls Sidebar */}
            <div className="w-full lg:w-80 shrink-0">
               <ResizeControls 
                 settings={settings}
                 originalDimensions={{ width: originalImage.width, height: originalImage.height }}
                 onSettingsChange={setSettings}
                 onDownload={handleDownload}
                 onReset={handleReset}
                 fileSize={processedImage ? formatBytes(processedImage.size) : undefined}
                 isProcessing={isProcessing}
               />
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;
