import React from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, Video, Mic, ArrowRight, ShieldCheck } from 'lucide-react';

export const Home: React.FC = () => {
  const options = [
    {
      to: '/analyze-image',
      title: 'Analyze Image',
      description: 'Check photos and pictures for AI generation or manipulation.',
      formats: 'JPG, PNG, WEBP, BMP',
      icon: ImageIcon,
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      border: 'hover:border-indigo-300',
    },
    {
      to: '/analyze-video',
      title: 'Analyze Video',
      description: 'Inspect video clips for deepfake faces and temporal artifacts.',
      formats: 'MP4, MOV, AVI, WEBM',
      icon: Video,
      bg: 'bg-violet-50',
      text: 'text-violet-600',
      border: 'hover:border-violet-300',
    },
    {
      to: '/analyze-audio',
      title: 'Analyze Audio',
      description: 'Detect cloned voices and synthetic speech in audio files.',
      formats: 'MP3, WAV, M4A, FLAC',
      icon: Mic,
      bg: 'bg-teal-50',
      text: 'text-teal-600',
      border: 'hover:border-teal-300',
    },
  ];

  return (
    <div className="flex flex-col gap-8 py-4">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome to Deepfake Detector</h1>
        <p className="text-sm text-slate-600 max-w-md">
          Simple, fast deepfake detection. Choose a media type below to upload a file and check its authenticity.
        </p>
      </div>

      {/* Separate Analyzer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {options.map(({ to, title, description, formats, icon: Icon, bg, text, border }) => (
          <Link
            key={to}
            to={to}
            className={`bg-white border border-slate-200 ${border} rounded-xl p-6 shadow-sm hover:shadow transition-all flex flex-col justify-between gap-4 group`}
          >
            <div className="flex flex-col gap-3">
              <div className={`w-10 h-10 rounded-lg ${bg} ${text} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                <p className="text-sm text-slate-600 mt-1">{description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">{formats}</span>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${text} group-hover:translate-x-0.5 transition-transform`}>
                Open <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
