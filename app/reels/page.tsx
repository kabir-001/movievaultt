import React from 'react';
import ShortsViewer from '@/components/ShortsViewer';

export const metadata = {
  title: 'Shorts & Teasers — MovieVault',
  description: 'Vertical swipeable feed of movie teasers, iconic scenes, and trailers.',
};

export default function ReelsPage() {
  return <ShortsViewer />;
}
