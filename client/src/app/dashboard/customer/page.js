'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthProvider';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { apiFetch, ApiClientError } from '@/lib/api';
import StarRating from '@/components/StarRating';

function ReviewForm({ booking, token, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await apiFetch('/reviews', {
        method: 'POST',
        token,
        body: { bookingId: booking.id, rating: Number(rating), comment },
      });
      onSubmitted();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 rounded-lg bg-blush-50 p-3">
      <select value={rating} onChange={(e) => setRating(e.target.value)} className="rounded-lg border border-blush-200 px-3 py-1.5 w-32">
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} star{n > 1 ? 's' : ''}
          </option>
        ))}
      </select>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience..."
        rows={2}
        className="rounded-lg border border-blush-200 px-3 py-2"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="self-start rounded-full bg-blush-600 px-4 py-1.5 text-sm text-white hover:bg-blush-700 disabled:opacity-60"
      >
        {isSubmitting ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  );
}

export default function CustomerDashboard() {
  const { user, isLoading: authLoading } = useRequireAuth('CUSTOMER');
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewingId, setReviewingId] = useState(null);

  const loadBookings = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch('/bookings/mine', { token });
      setBookings(data.bookings);
    } catch (err) {
      setError('Could not load your bookings.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCancel = async (bookingId) => {
    try {
      await apiFetch(`/bookings/${bookingId}/status`, { method: 'PATCH', token, body: { status: 'CANCELLED' } });
      loadBookings();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not cancel booking');
    }
  };

  if (authLoading || !user) return null;

  return (
    <div>
      <h1 className="font-display text-3xl text-blush-900">My Bookings</h1>

      {isLoading && <p className="mt-4 text-blush-900/70">Loading...</p>}
      {error && <p className="mt-4 text-red-600">{error}</p>}
      {!isLoading && bookings.length === 0 && (
        <p className="mt-4 text-blush-900/70">You haven&apos;t booked any artists yet.</p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="rounded-2xl border border-blush-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg text-blush-800">{booking.artistProfile.user.name}</h3>
                <p className="text-sm text-blush-900/70">
                  {booking.service.name} &middot; {new Date(booking.slot.date).toLocaleDateString()} &middot;{' '}
                  {booking.slot.startTime}-{booking.slot.endTime}
                </p>
              </div>
              <span className="rounded-full bg-blush-100 px-3 py-1 text-xs font-medium text-blush-700">
                {booking.status}
              </span>
            </div>

            {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
              <button
                onClick={() => handleCancel(booking.id)}
                className="mt-3 rounded-full border border-blush-300 px-4 py-1.5 text-sm text-blush-700 hover:bg-blush-50"
              >
                Cancel booking
              </button>
            )}

            {booking.status === 'COMPLETED' && !booking.review && (
              <>
                {reviewingId === booking.id ? (
                  <ReviewForm
                    booking={booking}
                    token={token}
                    onSubmitted={() => {
                      setReviewingId(null);
                      loadBookings();
                    }}
                  />
                ) : (
                  <button
                    onClick={() => setReviewingId(booking.id)}
                    className="mt-3 rounded-full border border-blush-300 px-4 py-1.5 text-sm text-blush-700 hover:bg-blush-50"
                  >
                    Leave a review
                  </button>
                )}
              </>
            )}

            {booking.review && (
              <div className="mt-3 flex items-center gap-2 text-sm text-blush-900/70">
                <span>Your review:</span>
                <StarRating value={booking.review.rating} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
