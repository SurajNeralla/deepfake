import React from 'react';
import { MediaAnalyzer } from '../components/MediaAnalyzer';

interface Props {
  addToast: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

export const AnalyzeImage: React.FC<Props> = ({ addToast }) => (
  <MediaAnalyzer mediaType="image" addToast={addToast} />
);
