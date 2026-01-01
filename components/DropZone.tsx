import React, { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon, FileWarning } from 'lucide-react';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndProcessFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, WebP).');
      return;
    }
    setError(null);
    onFileSelected(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        validateAndProcessFile(files[0]);
      }
    },
    [onFileSelected]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative w-full max-w-2xl mx-auto h-80 rounded-3xl border-4 border-dashed transition-all duration-300 ease-out
        flex flex-col items-center justify-center cursor-pointer group overflow-hidden
        ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]'
            : 'border-slate-700 bg-slate-800/50 hover:border-indigo-400/50 hover:bg-slate-800'
        }
        ${error ? 'border-red-500/50 bg-red-500/5' : ''}
      `}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      
      <div className="z-0 flex flex-col items-center text-center p-6 space-y-4">
        <div className={`
          p-5 rounded-full shadow-2xl transition-all duration-500
          ${isDragging ? 'bg-indigo-500 text-white animate-bounce' : 'bg-slate-700 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white group-hover:scale-110'}
          ${error ? 'bg-red-500 text-white' : ''}
        `}>
          {error ? <FileWarning size={40} /> : <Upload size={40} />}
        </div>
        
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-slate-200">
            {isDragging ? 'Drop image here' : 'Upload Image'}
          </h3>
          <p className="text-slate-400 max-w-xs mx-auto">
            {error ? (
              <span className="text-red-400">{error}</span>
            ) : (
              'Drag & drop or click to select files. Supports JPG, PNG, WEBP.'
            )}
          </p>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/30 transition-all" />
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none group-hover:bg-purple-500/30 transition-all" />
    </div>
  );
};

export default DropZone;
