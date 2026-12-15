import React from 'react';
import { MediaAnalyzer } from '../components/MediaAnalyzer';

interface Props {
  addToast: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

export const AnalyzeVideo: React.FC<Props> = ({ addToast }) => (
  <MediaAnalyzer mediaType="video" addToast={addToast} />
);
