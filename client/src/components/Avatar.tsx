import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedFetch } from '@/lib/queryClient';

interface AvatarProps {
  size?: number;
  src?: string | null;
  alt?: string;
  className?: string;
}

export function Avatar({ size = 48, src, alt = 'Profile', className = '' }: AvatarProps) {
  const { userProfile, user } = useAuth();
  const [imgError, setImgError] = useState(false);
  const queryClient = useQueryClient();

  // Reactively fetch user profile to sync avatar updates immediately
  const { data: userData } = useQuery<any>({
    queryKey: ['/api/user'],
    queryFn: async () => {
      try {
        const res = await authenticatedFetch('/api/user');
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    },
    staleTime: 3000,
    refetchInterval: 3000,
  });

  // Listen for real-time user-profile-updated custom event
  useEffect(() => {
    const handleUpdate = () => {
      setImgError(false);
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    };
    window.addEventListener('user-profile-updated', handleUpdate);
    return () => window.removeEventListener('user-profile-updated', handleUpdate);
  }, [queryClient]);

  const photoCandidate =
    src ||
    userData?.avatarUrl ||
    userData?.profilePhoto ||
    userProfile?.avatarUrl ||
    userProfile?.profilePhoto ||
    (user as any)?.avatarUrl ||
    null;

  const validPhoto = photoCandidate && typeof photoCandidate === 'string' && photoCandidate.trim().length > 10;

  const displayName =
    userData?.fullName ||
    userProfile?.fullName ||
    user?.fullName ||
    (user?.email ? user.email.split('@')[0] : 'U');

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p: string) => p[0]?.toUpperCase() || '')
    .join('') || 'WB';

  const isFull = className?.includes('w-full');

  return (
    <div
      className={`relative flex items-center justify-center rounded-full overflow-hidden shrink-0 select-none p-0 m-0 ${className}`}
      style={{
        width: isFull ? '100%' : `${size}px`,
        height: isFull ? '100%' : `${size}px`,
        minWidth: isFull ? '100%' : `${size}px`,
        minHeight: isFull ? '100%' : `${size}px`,
      }}
    >
      {validPhoto && !imgError ? (
        <img
          src={photoCandidate}
          alt={alt || displayName}
          onError={() => setImgError(true)}
          className="w-full h-full block object-cover scale-[1.08] transform-gpu pointer-events-none select-none"
          style={{
            width: '100%',
            height: '100%',
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
          }}
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center font-bold text-white shadow-inner bg-gradient-to-tr from-blue-700 via-indigo-600 to-sky-500 scale-[1.04]"
          style={{ fontSize: `${Math.max(10, Math.floor(size * 0.38))}px` }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
