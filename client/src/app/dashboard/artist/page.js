'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthProvider';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { apiFetch, ApiClientError } from '@/lib/api';

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-blush-100 bg-white p-6 shadow-sm">
      <h2 className="font-display text-xl text-blush-800">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ProfileSection({ artist, token, onUpdated }) {
  const [form, setForm] = useState({
    bio: artist.bio || '',
    city: artist.city || '',
    experienceYears: artist.experienceYears || 0,
    coverImageUrl: artist.coverImageUrl || '',
    isPublished: artist.isPublished,
  });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      await apiFetch('/artists/me/profile', { method: 'PATCH', token, body: form });
      onUpdated();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <textarea
        value={form.bio}
        onChange={(e) => setForm({ ...form, bio: e.target.value })}
        placeholder="Tell brides about yourself..."
        rows={3}
        className="rounded-lg border border-blush-200 px-3 py-2"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          placeholder="City"
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        <input
          type="number"
          min={0}
          value={form.experienceYears}
          onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
          placeholder="Years of experience"
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
      </div>
      <input
        value={form.coverImageUrl}
        onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
        placeholder="Cover image URL"
        className="rounded-lg border border-blush-200 px-3 py-2"
      />
      <label className="flex items-center gap-2 text-sm text-blush-900">
        <input
          type="checkbox"
          checked={form.isPublished}
          onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
        />
        Published (visible to customers)
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={isSaving}
        className="self-start rounded-full bg-blush-600 px-5 py-2 text-sm text-white hover:bg-blush-700 disabled:opacity-60"
      >
        {isSaving ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  );
}

function ServicesSection({ services, token, onChanged }) {
  const [form, setForm] = useState({ name: '', description: '', price: '', durationMinutes: '' });
  const [error, setError] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/artists/me/services', { method: 'POST', token, body: form });
      setForm({ name: '', description: '', price: '', durationMinutes: '' });
      onChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not add service');
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/artists/me/services/${id}`, { method: 'DELETE', token });
    onChanged();
  };

  return (
    <div>
      <div className="flex flex-col gap-2">
        {services.map((service) => (
          <div key={service.id} className="flex items-center justify-between rounded-lg bg-blush-50 px-4 py-2">
            <div>
              <p className="font-medium text-blush-900">{service.name}</p>
              <p className="text-xs text-blush-900/70">
                ₹{service.price} &middot; {service.durationMinutes} min
              </p>
            </div>
            <button onClick={() => handleDelete(service.id)} className="text-sm text-red-600 hover:underline">
              Remove
            </button>
          </div>
        ))}
        {services.length === 0 && <p className="text-sm text-blush-900/70">No services added yet.</p>}
      </div>

      <form onSubmit={handleAdd} className="mt-4 grid gap-2 sm:grid-cols-2">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Service name"
          required
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        <input
          type="number"
          min={0}
          step="0.01"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          placeholder="Price (₹)"
          required
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        <input
          type="number"
          min={1}
          value={form.durationMinutes}
          onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
          placeholder="Duration (minutes)"
          required
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        <input
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Description (optional)"
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
        <button
          type="submit"
          className="sm:col-span-2 self-start rounded-full bg-blush-600 px-5 py-2 text-sm text-white hover:bg-blush-700"
        >
          Add service
        </button>
      </form>
    </div>
  );
}

function AvailabilitySection({ slots, token, onChanged }) {
  const [form, setForm] = useState({ date: '', startTime: '', endTime: '' });
  const [error, setError] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/artists/me/availability', { method: 'POST', token, body: form });
      setForm({ date: '', startTime: '', endTime: '' });
      onChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not add slot');
    }
  };

  const handleDelete = async (id) => {
    await apiFetch(`/artists/me/availability/${id}`, { method: 'DELETE', token });
    onChanged();
  };

  return (
    <div>
      <div className="flex flex-col gap-2">
        {slots.map((slot) => (
          <div key={slot.id} className="flex items-center justify-between rounded-lg bg-blush-50 px-4 py-2">
            <p className="text-sm text-blush-900">
              {new Date(slot.date).toLocaleDateString()} &middot; {slot.startTime}-{slot.endTime}{' '}
              {slot.isBooked && <span className="ml-2 text-xs text-blush-500">(booked)</span>}
            </p>
            {!slot.isBooked && (
              <button onClick={() => handleDelete(slot.id)} className="text-sm text-red-600 hover:underline">
                Remove
              </button>
            )}
          </div>
        ))}
        {slots.length === 0 && <p className="text-sm text-blush-900/70">No availability added yet.</p>}
      </div>

      <form onSubmit={handleAdd} className="mt-4 grid gap-2 sm:grid-cols-3">
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          required
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        <input
          type="time"
          value={form.startTime}
          onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          required
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        <input
          type="time"
          value={form.endTime}
          onChange={(e) => setForm({ ...form, endTime: e.target.value })}
          required
          className="rounded-lg border border-blush-200 px-3 py-2"
        />
        {error && <p className="text-sm text-red-600 sm:col-span-3">{error}</p>}
        <button
          type="submit"
          className="sm:col-span-3 self-start rounded-full bg-blush-600 px-5 py-2 text-sm text-white hover:bg-blush-700"
        >
          Add slot
        </button>
      </form>
    </div>
  );
}

function BookingsSection({ bookings, token, onChanged }) {
  const handleStatus = async (id, status) => {
    await apiFetch(`/bookings/${id}/status`, { method: 'PATCH', token, body: { status } });
    onChanged();
  };

  return (
    <div className="flex flex-col gap-3">
      {bookings.map((booking) => (
        <div key={booking.id} className="rounded-lg bg-blush-50 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium text-blush-900">{booking.customer.name}</p>
              <p className="text-xs text-blush-900/70">
                {booking.service.name} &middot; {new Date(booking.slot.date).toLocaleDateString()} &middot;{' '}
                {booking.slot.startTime}-{booking.slot.endTime}
              </p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blush-700">
              {booking.status}
            </span>
          </div>
          {booking.status === 'PENDING' && (
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => handleStatus(booking.id, 'CONFIRMED')}
                className="rounded-full bg-blush-600 px-4 py-1 text-xs text-white hover:bg-blush-700"
              >
                Confirm
              </button>
              <button
                onClick={() => handleStatus(booking.id, 'CANCELLED')}
                className="rounded-full border border-blush-300 px-4 py-1 text-xs text-blush-700 hover:bg-blush-100"
              >
                Decline
              </button>
            </div>
          )}
          {booking.status === 'CONFIRMED' && (
            <button
              onClick={() => handleStatus(booking.id, 'COMPLETED')}
              className="mt-2 rounded-full bg-blush-600 px-4 py-1 text-xs text-white hover:bg-blush-700"
            >
              Mark completed
            </button>
          )}
        </div>
      ))}
      {bookings.length === 0 && <p className="text-sm text-blush-900/70">No bookings yet.</p>}
    </div>
  );
}

export default function ArtistDashboard() {
  const { user, isLoading: authLoading } = useRequireAuth('ARTIST');
  const { token } = useAuth();
  const [artist, setArtist] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [profileData, bookingsData] = await Promise.all([
        apiFetch('/artists/me/profile', { token }),
        apiFetch('/bookings/artist', { token }),
      ]);
      setArtist(profileData.artist);
      setBookings(bookingsData.bookings);
    } catch (err) {
      setError('Could not load your dashboard.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (authLoading || !user) return null;
  if (isLoading) return <p className="text-blush-900/70">Loading your dashboard...</p>;
  if (error || !artist) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="font-display text-3xl text-blush-900">Artist Dashboard</h1>

      <div className="mt-6 flex flex-col gap-6">
        <Section title="Profile">
          <ProfileSection artist={artist} token={token} onUpdated={loadAll} />
        </Section>

        <Section title="Services">
          <ServicesSection services={artist.services} token={token} onChanged={loadAll} />
        </Section>

        <Section title="Availability">
          <AvailabilitySection slots={artist.availability} token={token} onChanged={loadAll} />
        </Section>

        <Section title="Bookings">
          <BookingsSection bookings={bookings} token={token} onChanged={loadAll} />
        </Section>
      </div>
    </div>
  );
}
