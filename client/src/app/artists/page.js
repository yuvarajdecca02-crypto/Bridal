'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import ArtistCard from '@/components/ArtistCard';

export default function ArtistsPage() {
  const [artists, setArtists] = useState([]);
  const [q, setQ] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const search = setTimeout(async () => {
      setIsLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        const data = await apiFetch(`/artists?${params.toString()}`);
        setArtists(data.artists);
      } catch (err) {
        setError('Could not load artists right now.');
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(search);
      controller.abort();
    };
  }, [q]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl text-blush-900">Find your bridal artist</h1>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or service..."
          className="w-full rounded-full border border-blush-200 px-5 py-2 sm:w-72 focus:border-blush-500 focus:outline-none"
        />
      </div>

      {isLoading && <p className="text-blush-900/70">Loading artists...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!isLoading && !error && artists.length === 0 && (
        <p className="text-blush-900/70">No artists found. Try a different search.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {artists.map((artist) => (
          <ArtistCard key={artist.id} artist={artist} />
        ))}
      </div>
    </div>
  );
}
