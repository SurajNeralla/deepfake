import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, Image as ImageIcon, Video, Mic, File as FileIcon, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { MediaType } from '../types';

interface AnalyzeProps {
  addToast: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

export const Analyze: React.FC<AnalyzeProps> = ({ addToast }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialType = (searchParams.get('type') as MediaType) || 'image';
  const [mediaType, setMediaType] = useState<MediaType>(initialType);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleTabChange = (type: MediaType) => {
    setMediaType(type);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleFileSelect = (file: File) => {
    let targetType = mediaType;
    if (file.type.startsWith('image/')) targetType = 'image';
    else if (file.type.startsWith('video/')) targetType = 'video';
    else if (file.type.startsWith('audio/')) targetType = 'audio';

    if (targetType !== mediaType) {
      setMediaType(targetType);
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedMap: Record<MediaType, string[]> = {
      image: ['jpg', 'jpeg', 'png', 'webp', 'jfif', 'pjp', 'pjpeg', 'svg', 'bmp', 'tiff'],
      video: ['mp4', 'mov', 'avi', 'webm', 'mkv', 'flv'],
      audio: ['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg'],
    };

    if (!allowedMap[targetType].includes(ext) && !file.type.startsWith(targetType)) {
      addToast('error', `Unsupported file (.${ext}). Allowed: ${allowedMap[targetType].join(', ')}`);
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      addToast('error', 'File size exceeds the 100MB limit.');
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setUploadProgress(15);

    try {
      const result = await api.analyzeMedia(selectedFile, mediaType, (pct) => {
        setUploadProgress(Math.min(90, Math.max(15, pct)));
      });

      setUploadProgress(100);
      addToast('success', 'Analysis complete');
      navigate(`/results/${result.analysis_id}`);
    } catch (err: any) {
      setIsProcessing(false);
      const errMsg = err?.response?.data?.detail || err?.message || 'Analysis failed. Please try again.';
      addToast('error', errMsg);
    }
  };

  const tabs: { id: MediaType; label: string; icon: React.ElementType; formats: string; activeColor: string }[] = [
    { id: 'image', label: 'Image', icon: ImageIcon, formats: 'JPG, PNG, WEBP', activeColor: 'text-indigo-600' },
    { id: 'video', label: 'Video', icon: Video, formats: 'MP4, MOV, AVI, WEBM', activeColor: 'text-violet-600' },
    { id: 'audio', label: 'Audio', icon: Mic, formats: 'MP3, WAV, M4A', activeColor: 'text-teal-600' },
  ];

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Deepfake Detector</h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload an image, video, or audio file to check for signs of AI manipulation.
        </p>
      </div>

      {/* Media Type Tabs */}
      <div className="inline-flex bg-slate-200/70 p-1 rounded-lg self-start">
        {tabs.map(({ id, label, icon: Icon, activeColor }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleTabChange(id)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              mediaType === id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className={`w-4 h-4 ${mediaType === id ? activeColor : ''}`} />
            {label}
          </button>
        ))}
      </div>

      {/* Upload Box */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-5">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/40 rounded-lg p-8 text-center cursor-pointer transition-colors"
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-900">
            Drop your {mediaType} file here, or <span className="text-indigo-600">browse</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {tabs.find((t) => t.id === mediaType)?.formats} • Max 100MB
          </p>
        </div>

        {/* Selected File Preview */}
        {selectedFile && previewUrl && (
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileIcon className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="text-sm font-medium text-slate-900 truncate">
                  {selectedFile.name}
                </span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium shrink-0">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-md overflow-hidden flex items-center justify-center max-h-64">
              {mediaType === 'image' && (
                <img src={previewUrl} alt="Preview" className="max-h-64 object-contain" />
              )}
              {mediaType === 'video' && (
                <video src={previewUrl} controls className="max-h-64 w-full" />
              )}
              {mediaType === 'audio' && (
                <audio src={previewUrl} controls className="w-full p-3" />
              )}
            </div>

            {isProcessing ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium text-indigo-700">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Analyzing file...
                  </span>
                  <span className="font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleRunAnalysis}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 px-4 rounded-md shadow-sm transition-colors"
                >
                  Analyze {mediaType}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
