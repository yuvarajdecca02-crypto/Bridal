'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

export function useRequireAuth(role) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (role && user.role !== role) {
      router.replace(user.role === 'ARTIST' ? '/dashboard/artist' : '/dashboard/customer');
    }
  }, [user, isLoading, role, router]);

  return { user, isLoading };
}
