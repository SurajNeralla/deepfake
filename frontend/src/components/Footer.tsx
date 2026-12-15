import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-gray-200 bg-white mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <span>DeepGuard — Deepfake Detection</span>
        <span>Supports Image, Video, and Audio</span>
      </div>
    </footer>
  );
};
