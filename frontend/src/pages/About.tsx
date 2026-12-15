import React from 'react';
import { Image as ImageIcon, Video, Mic } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">About DeepGuard</h1>
        <p className="text-sm text-slate-600 mt-1">
          A simple tool for checking images, videos, and audio files for signs of AI generation or manipulation.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-5 text-sm text-slate-700">
        <div>
          <h2 className="font-semibold text-slate-900 mb-3">Supported Media</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-indigo-50/70 border border-indigo-100">
              <div className="flex items-center gap-2 font-medium text-indigo-900 mb-1">
                <ImageIcon className="w-4 h-4 text-indigo-600" />
                Images
              </div>
              <p className="text-xs text-indigo-700">JPG, PNG, WEBP, BMP, TIFF</p>
            </div>
            <div className="p-3 rounded-lg bg-violet-50/70 border border-violet-100">
              <div className="flex items-center gap-2 font-medium text-violet-900 mb-1">
                <Video className="w-4 h-4 text-violet-600" />
                Video
              </div>
              <p className="text-xs text-violet-700">MP4, MOV, AVI, WEBM, MKV</p>
            </div>
            <div className="p-3 rounded-lg bg-teal-50/70 border border-teal-100">
              <div className="flex items-center gap-2 font-medium text-teal-900 mb-1">
                <Mic className="w-4 h-4 text-teal-600" />
                Audio
              </div>
              <p className="text-xs text-teal-700">MP3, WAV, M4A, AAC, FLAC</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-slate-900 mb-1">How It Works</h2>
          <p>
            Uploaded files are analyzed for compression artifacts, spectral anomalies, and consistency signals, returning a classification verdict, confidence score, and downloadable PDF or JSON report.
          </p>
        </div>
      </div>
    </div>
  );
};
