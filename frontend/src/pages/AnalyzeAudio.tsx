import React from 'react';
import { MediaAnalyzer } from '../components/MediaAnalyzer';

interface Props {
  addToast: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

export const AnalyzeAudio: React.FC<Props> = ({ addToast }) => (
  <MediaAnalyzer mediaType="audio" addToast={addToast} />
);
