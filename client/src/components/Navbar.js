'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthProvider';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const dashboardHref = user?.role === 'ARTIST' ? '/dashboard/artist' : '/dashboard/customer';

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="border-b border-blush-100 bg-white/80 backdrop-blur sticky top-0 z-10">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl text-blush-700">
          Bridal
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium text-blush-900">
          <Link href="/artists" className="hover:text-blush-600">
            Find an Artist
          </Link>
          {user ? (
            <>
              <Link href={dashboardHref} className="hover:text-blush-600">
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full bg-blush-600 px-4 py-1.5 text-white hover:bg-blush-700"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-blush-600">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-blush-600 px-4 py-1.5 text-white hover:bg-blush-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
