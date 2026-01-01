import React from 'react';
import { Lock, Unlock, Download, RefreshCw, Check } from 'lucide-react';
import { OutputFormat, ResizeSettings } from '../types';

interface ResizeControlsProps {
  settings: ResizeSettings;
  originalDimensions: { width: number; height: number };
  onSettingsChange: (newSettings: ResizeSettings) => void;
  onDownload: () => void;
  onReset: () => void;
  fileSize?: string;
  isProcessing: boolean;
}

const ResizeControls: React.FC<ResizeControlsProps> = ({
  settings,
  originalDimensions,
  onSettingsChange,
  onDownload,
  onReset,
  fileSize,
  isProcessing,
}) => {
  const handleChange = (field: keyof ResizeSettings, value: any) => {
    onSettingsChange({ ...settings, [field]: value });
  };

  const handleDimensionChange = (dimension: 'width' | 'height', value: number) => {
    if (value <= 0) return;
    
    let newSettings = { ...settings, [dimension]: value };

    if (settings.maintainAspectRatio) {
      const ratio = originalDimensions.width / originalDimensions.height;
      if (dimension === 'width') {
        newSettings.height = Math.round(value / ratio);
      } else {
        newSettings.width = Math.round(value * ratio);
      }
    }
    
    onSettingsChange(newSettings);
  };

  const presetPercentages = [25, 50, 75];

  const applyPercentage = (percent: number) => {
    const ratio = percent / 100;
    onSettingsChange({
      ...settings,
      width: Math.round(originalDimensions.width * ratio),
      height: Math.round(originalDimensions.height * ratio),
    });
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          Settings
        </h2>
        <button
          onClick={onReset}
          className="text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-700 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5"
        >
          <RefreshCw size={12} /> Reset
        </button>
      </div>

      <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {/* Dimensions */}
        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Dimensions</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type="number"
                value={settings.width}
                onChange={(e) => handleDimensionChange('width', parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="Width"
              />
              <span className="absolute right-3 top-3.5 text-xs text-slate-500 font-medium pointer-events-none">PX</span>
            </div>
            
            <button
              onClick={() => handleChange('maintainAspectRatio', !settings.maintainAspectRatio)}
              className={`p-3 rounded-xl border transition-all ${
                settings.maintainAspectRatio
                  ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400'
                  : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle Aspect Ratio Lock"
            >
              {settings.maintainAspectRatio ? <Lock size={18} /> : <Unlock size={18} />}
            </button>

            <div className="flex-1 relative">
              <input
                type="number"
                value={settings.height}
                onChange={(e) => handleDimensionChange('height', parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="Height"
              />
              <span className="absolute right-3 top-3.5 text-xs text-slate-500 font-medium pointer-events-none">PX</span>
            </div>
          </div>

          <div className="flex gap-2">
            {presetPercentages.map((p) => (
              <button
                key={p}
                onClick={() => applyPercentage(p)}
                className="flex-1 py-2 text-xs font-medium bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors"
              >
                {p}%
              </button>
            ))}
          </div>
        </div>

        {/* Format */}
        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Format</label>
          <div className="grid grid-cols-3 gap-2">
            {Object.values(OutputFormat).map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleChange('format', fmt)}
                className={`
                  relative py-2.5 px-2 rounded-xl text-sm font-medium transition-all border
                  ${settings.format === fmt 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-900/50' 
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200'}
                `}
              >
                {fmt.split('/')[1].toUpperCase()}
                {settings.format === fmt && (
                  <div className="absolute -top-1 -right-1 bg-white text-indigo-600 rounded-full p-0.5">
                    <Check size={10} strokeWidth={4} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Quality */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Quality</label>
            <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md">
              {Math.round(settings.quality * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={settings.quality}
            onChange={(e) => handleChange('quality', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-all"
          />
          <div className="flex justify-between text-[10px] text-slate-500 px-1">
            <span>Low Size</span>
            <span>Best Quality</span>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-700">
        {fileSize && (
          <div className="mb-4 flex justify-between items-center bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
            <span className="text-xs text-slate-400">Est. Size</span>
            <span className="text-sm font-bold text-emerald-400">{fileSize}</span>
          </div>
        )}
        <button
          onClick={onDownload}
          disabled={isProcessing}
          className={`
            w-full py-4 rounded-xl font-bold text-base flex items-center justify-center gap-3 transition-all
            ${isProcessing
              ? 'bg-slate-700 cursor-wait text-slate-400'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-900/50 hover:shadow-indigo-900/70 hover:-translate-y-0.5 active:translate-y-0'
            }
          `}
        >
          {isProcessing ? (
            <>Processing...</>
          ) : (
            <>
              <Download size={20} /> Download Image
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ResizeControls;
