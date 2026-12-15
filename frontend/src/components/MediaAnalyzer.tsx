import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Image as ImageIcon, Video, Mic, File as FileIcon, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { MediaType } from '../types';

interface MediaAnalyzerProps {
  mediaType: MediaType;
  addToast: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

const CONFIG: Record<
  MediaType,
  {
    title: string;
    subtitle: string;
    formatsLabel: string;
    allowedExts: string[];
    accept: string;
    icon: React.ElementType;
    accentBg: string;
    accentText: string;
    buttonBg: string;
  }
> = {
  image: {
    title: 'Analyze Image',
    subtitle: 'Upload an image to check for AI generation or manipulation.',
    formatsLabel: 'JPG, PNG, WEBP, BMP, TIFF • Max 100MB',
    allowedExts: ['jpg', 'jpeg', 'png', 'webp', 'jfif', 'pjp', 'pjpeg', 'svg', 'bmp', 'tiff'],
    accept: 'image/*',
    icon: ImageIcon,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    buttonBg: 'bg-indigo-600 hover:bg-indigo-700',
  },
  video: {
    title: 'Analyze Video',
    subtitle: 'Upload a video clip to inspect for deepfake faces and temporal artifacts.',
    formatsLabel: 'MP4, MOV, AVI, WEBM, MKV • Max 100MB',
    allowedExts: ['mp4', 'mov', 'avi', 'webm', 'mkv', 'flv'],
    accept: 'video/*',
    icon: Video,
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-600',
    buttonBg: 'bg-violet-600 hover:bg-violet-700',
  },
  audio: {
    title: 'Analyze Audio',
    subtitle: 'Upload an audio recording to detect cloned voices or synthetic speech.',
    formatsLabel: 'MP3, WAV, M4A, AAC, FLAC, OGG • Max 100MB',
    allowedExts: ['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg'],
    accept: 'audio/*',
    icon: Mic,
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-600',
    buttonBg: 'bg-teal-600 hover:bg-teal-700',
  },
};

export const MediaAnalyzer: React.FC<MediaAnalyzerProps> = ({ mediaType, addToast }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cfg = CONFIG[mediaType];
  const HeaderIcon = cfg.icon;

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsProcessing(false);
    setUploadProgress(0);
  }, [mediaType]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleFileSelect = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!cfg.allowedExts.includes(ext) && !file.type.startsWith(mediaType)) {
      addToast('error', `Please select a valid ${mediaType} file (${cfg.allowedExts.join(', ')}).`);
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

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg ${cfg.accentBg} ${cfg.accentText} flex items-center justify-center shrink-0`}>
          <HeaderIcon className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{cfg.title}</h1>
          <p className="text-sm text-slate-600">{cfg.subtitle}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-5">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/30 rounded-lg p-8 text-center cursor-pointer transition-colors"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={cfg.accept}
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
          <div className={`w-12 h-12 rounded-full ${cfg.accentBg} ${cfg.accentText} flex items-center justify-center mx-auto mb-3`}>
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-900">
            Drop your {mediaType} file here, or <span className={cfg.accentText}>browse</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">{cfg.formatsLabel}</p>
        </div>

        {selectedFile && previewUrl && (
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileIcon className={`w-4 h-4 ${cfg.accentText} shrink-0`} />
                <span className="text-sm font-medium text-slate-900 truncate">
                  {selectedFile.name}
                </span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 font-medium shrink-0">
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
                  <span className={`flex items-center gap-1.5 font-medium ${cfg.accentText}`}>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Analyzing {mediaType}...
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
                  className={`flex-1 ${cfg.buttonBg} text-white text-sm font-medium py-2.5 px-4 rounded-md shadow-sm transition-colors`}
                >
                  {cfg.title}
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
