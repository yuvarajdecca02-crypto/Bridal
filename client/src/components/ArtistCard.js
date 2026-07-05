import Link from 'next/link';
import StarRating from './StarRating';

export default function ArtistCard({ artist }) {
  return (
    <Link
      href={`/artists/${artist.id}`}
      className="block overflow-hidden rounded-2xl border border-blush-100 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="h-40 w-full bg-blush-100">
        {artist.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={artist.coverImageUrl} alt={artist.user?.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-blush-400">No cover photo</div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg text-blush-800">{artist.user?.name}</h3>
        <p className="text-sm text-blush-900/70">{artist.city}</p>
        <div className="mt-2 flex items-center justify-between">
          <StarRating value={artist.averageRating} count={artist.reviewCount} />
          <span className="text-xs text-blush-900/60">{artist.experienceYears}+ yrs exp</span>
        </div>
      </div>
    </Link>
  );
}
