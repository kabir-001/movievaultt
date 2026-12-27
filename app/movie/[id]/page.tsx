import React from 'react';
import { notFound } from 'next/navigation';
import DetailClient from '@/components/DetailClient';
import { getMediaDetails, MediaType } from '@/lib/tmdb';

export const revalidate = 1800;

export default async function MovieDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { type?: string };
}) {
  const preferredType: MediaType | undefined =
    searchParams.type === 'tv' ? 'tv' : searchParams.type === 'movie' ? 'movie' : undefined;

  const media = await getMediaDetails(params.id, preferredType);

  if (!media) {
    notFound();
  }

  return <DetailClient media={media} />;
}
