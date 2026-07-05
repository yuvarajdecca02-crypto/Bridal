'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import StarRating from '@/components/StarRating';

export default function ArtistDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, token } = useAuth();

  const [artist, setArtist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  const loadArtist = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/artists/${id}`);
      setArtist(data.artist);
    } catch (err) {
      setError('This artist could not be found.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadArtist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');

    if (!user) {
      router.push('/login');
      return;
    }
    if (!selectedServiceId || !selectedSlotId) {
      setBookingError('Please choose a service and a time slot.');
      return;
    }

    setIsBooking(true);
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        token,
        body: {
          artistProfileId: artist.id,
          serviceId: selectedServiceId,
          slotId: selectedSlotId,
          notes,
        },
      });
      setBookingSuccess('Booking request sent! You can track its status from your dashboard.');
      setSelectedSlotId('');
      setNotes('');
      loadArtist();
    } catch (err) {
      setBookingError(err instanceof ApiClientError ? err.message : 'Could not create booking');
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) return <p className="text-blush-900/70">Loading artist...</p>;
  if (error || !artist) return <p className="text-red-600">{error}</p>;

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="h-64 w-full overflow-hidden rounded-2xl bg-blush-100">
          {artist.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={artist.coverImageUrl} alt={artist.user.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-blush-400">No cover photo</div>
          )}
        </div>

        <h1 className="font-display mt-6 text-3xl text-blush-900">{artist.user.name}</h1>
        <div className="mt-1 flex items-center gap-3 text-sm text-blush-900/70">
          <StarRating value={artist.averageRating} count={artist.reviewCount} />
          <span>&middot;</span>
          <span>{artist.city}</span>
          <span>&middot;</span>
          <span>{artist.experienceYears}+ years experience</span>
        </div>
        <p className="mt-4 text-blush-900/80">{artist.bio || 'This artist has not added a bio yet.'}</p>

        {artist.portfolioImages?.length > 0 && (
          <div className="mt-8">
            <h2 className="font-display text-xl text-blush-800">Portfolio</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {artist.portfolioImages.map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={img.id}
                  src={img.url}
                  alt={img.caption || 'Portfolio'}
                  className="aspect-square rounded-xl object-cover"
                />
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="font-display text-xl text-blush-800">Reviews</h2>
          {artist.reviews?.length ? (
            <div className="mt-3 flex flex-col gap-4">
              {artist.reviews.map((review) => (
                <div key={review.id} className="rounded-xl border border-blush-100 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-blush-900">{review.customer.name}</span>
                    <StarRating value={review.rating} />
                  </div>
                  {review.comment && <p className="mt-2 text-sm text-blush-900/80">{review.comment}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-blush-900/70">No reviews yet.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-sm h-fit">
        <h2 className="font-display text-xl text-blush-800">Book this artist</h2>

        <form onSubmit={handleBook} className="mt-4 flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-blush-900">Service</label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-blush-200 px-3 py-2"
            >
              <option value="">Select a service</option>
              {artist.services?.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} &mdash; ₹{service.price} ({service.durationMinutes} min)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-blush-900">Available slot</label>
            <select
              value={selectedSlotId}
              onChange={(e) => setSelectedSlotId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-blush-200 px-3 py-2"
            >
              <option value="">Select a slot</option>
              {artist.availability?.map((slot) => (
                <option key={slot.id} value={slot.id}>
                  {new Date(slot.date).toLocaleDateString()} &middot; {slot.startTime}-{slot.endTime}
                </option>
              ))}
            </select>
            {artist.availability?.length === 0 && (
              <p className="mt-1 text-xs text-blush-900/60">No open slots right now.</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-blush-900">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-blush-200 px-3 py-2"
              placeholder="Venue, look preferences, etc."
            />
          </div>

          {bookingError && <p className="text-sm text-red-600">{bookingError}</p>}
          {bookingSuccess && <p className="text-sm text-green-600">{bookingSuccess}</p>}

          <button
            type="submit"
            disabled={isBooking}
            className="rounded-full bg-blush-600 px-6 py-3 font-medium text-white hover:bg-blush-700 disabled:opacity-60"
          >
            {isBooking ? 'Booking...' : user ? 'Request Booking' : 'Log in to Book'}
          </button>
        </form>
      </div>
    </div>
  );
}
