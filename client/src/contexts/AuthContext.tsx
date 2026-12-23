import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

interface UserProfile {
  id: string | number;
  email?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  phone?: string;
  role?: string;
  balance?: string | number;
  isVerified?: boolean;
  isActive?: boolean;
  profession?: string;
  accountId?: string | number;
  accountNumber?: string;
  account_number?: string;
  [key: string]: any;
}

interface User {
  id: string;
  email: string;
  role?: string;
  fullName?: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string; user?: User; role?: string; profile?: UserProfile }>;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  fetchUserData: (user: User) => Promise<void>;
  refreshUserData: () => Promise<void>;
  setSession: (token: string, user: User, profile?: any, refreshToken?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const checkIsAdmin = (u?: any, p?: any) => {
    const email = (u?.email || p?.email || '').toLowerCase().trim();
    return (
      email === 'viv58490@gmail.com' ||
      email === 'admin@worldbank.com' ||
      email === 'jeremiahvictor516@gmail.com' ||
      email.startsWith('admin@') ||
      email === 'admin' ||
      email === 'viv' ||
      email.startsWith('viv58490') ||
      email === 'vivian' ||
      email === 'viv_admin' ||
      email === 'admin_worldbank' ||
      u?.role === 'admin' ||
      p?.role === 'admin'
    );
  };

  const setSession = (token: string, authUser: User, profile?: any, refreshToken?: string) => {
    localStorage.removeItem('logged_out');
    const isAdmin = checkIsAdmin(authUser, profile);
    const enrichedUser = { ...authUser, role: isAdmin ? 'admin' : (authUser.role || 'customer') };
    const enrichedProfile = { 
      ...(profile || authUser), 
      role: isAdmin ? 'admin' : (profile?.role || 'customer'),
      accountId: (profile || authUser)?.accountId || '',
      accountNumber: (profile || authUser)?.accountNumber || ''
    };

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(enrichedUser));
    localStorage.setItem('userProfile', JSON.stringify(enrichedProfile));
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    }
    setUser(enrichedUser);
    setUserProfile(enrichedProfile);
    setLoading(false);
  };

  // Initialize auth session on mount
  useEffect(() => {
    // Check for existing session from localStorage (set by login)
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const storedProfile = localStorage.getItem('userProfile');
    const hasLoggedOut = localStorage.getItem('logged_out') === 'true';

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser?.id && parsedUser?.email) {
          let parsedProfile: any = null;
          if (storedProfile) {
            try { 
              parsedProfile = JSON.parse(storedProfile); 
            } catch (e) {}
          }
          const isAdmin = checkIsAdmin(parsedUser, parsedProfile);
          if (isAdmin) {
            parsedUser.role = 'admin';
            if (parsedProfile) parsedProfile.role = 'admin';
          }
          setUser(parsedUser);
          if (parsedProfile) {
            setUserProfile(parsedProfile);
          }
          // Always refresh with latest live data from database
          fetchUserData(parsedUser);
        }
      } catch (e) {
        localStorage.clear();
      }
    }

    setLoading(false);
  }, []);

  // Banking Security: Global inactivity auto-logout monitor
  useEffect(() => {
    if (!user) return;

    const parseDuration = (d: string) => {
      switch (d) {
        case '5m': return 5 * 60 * 1000;
        case '15m': return 15 * 60 * 1000;
        case '30m': return 30 * 60 * 1000;
        case '1h': return 60 * 60 * 1000;
        default: return 15 * 60 * 1000;
      }
    };

    let timeoutId: any;
    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      const durationSetting = localStorage.getItem('app_auto_logout') || '15m';
      const timeoutMs = parseDuration(durationSetting);
      timeoutId = setTimeout(() => {
        const hasSession = localStorage.getItem('token');
        if (hasSession && localStorage.getItem('logged_out') !== 'true') {
          signOut();
          window.location.href = '/login?reason=inactivity';
        }
      }, timeoutMs);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(e => window.removeEventListener(e, resetTimer));
    };
  }, [user]);

  const fetchUserData = useCallback(async (authUser: User) => {
    if (!authUser?.id) {
      return;
    }
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      // Use /api/user which looks up by email from JWT (avoids UUID vs numeric ID mismatch)
      const response = await authenticatedFetch(`/api/user`);
      
      if (!response.ok) {
        return;
      }

      const profile = await response.json();
      if (profile && typeof profile === 'object') {
        const updatedUser: User = {
          id: String(profile.id || authUser.id),
          email: profile.email || authUser.email,
          fullName: profile.fullName || authUser.fullName || 'World Bank Client',
          role: profile.role || authUser.role || 'customer'
        };
        setUser(updatedUser);
        setUserProfile(profile);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        localStorage.setItem('userProfile', JSON.stringify(profile));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('user-profile-updated', { detail: profile }));
        }
      }
    } catch (error: any) {
      // Silently fail - profile already loaded from localStorage
    }
  }, []);

  const refreshUserData = useCallback(async () => {
    if (user) {
      await fetchUserData(user);
    } else {
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          const u = JSON.parse(stored);
          if (u?.id) await fetchUserData(u);
        } catch (_) {}
      }
    }
  }, [user, fetchUserData]);

  // Real-time synchronization: listen for admin updates to customer profile & photo
  useEffect(() => {
    if (!user?.id) return;

    // 1. Regular 3-second heartbeat to ensure sync across windows/tabs
    const interval = setInterval(() => {
      fetchUserData(user);
    }, 3000);

    // 2. Immediate refresh on window focus
    const onFocus = () => fetchUserData(user);
    window.addEventListener('focus', onFocus);

    // 3. Supabase Realtime broadcast channels
    let channel: any = null;
    let allChannel: any = null;
    import('@/lib/supabase').then(({ supabase }) => {
      channel = supabase.channel(`user-sync-${user.id}`);
      channel.on('broadcast', { event: 'profile_update' }, () => {
        fetchUserData(user);
      }).subscribe();

      allChannel = supabase.channel('user-sync-all');
      allChannel.on('broadcast', { event: 'profile_update' }, (payload: any) => {
        if (!payload?.payload?.userId || String(payload.payload.userId) === String(user.id)) {
          fetchUserData(user);
        }
      }).subscribe();
    }).catch(() => {});

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      if (channel) {
        import('@/lib/supabase').then(({ supabase }) => supabase.removeChannel(channel)).catch(() => {});
      }
      if (allChannel) {
        import('@/lib/supabase').then(({ supabase }) => supabase.removeChannel(allChannel)).catch(() => {});
      }
    };
  }, [user?.id, fetchUserData]);

  const signIn = async (identifier: string, password: string): Promise<{ error?: string; user?: User; role?: string; profile?: UserProfile }> => {
    try {
      setLoading(true);

      // Login endpoint - intentionally unauthenticated to create initial session
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: identifier, identifier, password })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
        setLoading(false);
        return { error: errorData.error || `Login failed (${response.status})` };
      }

      const data = await response.json();

      if (!data || data.error) {
        setLoading(false);
        return { error: data?.error || 'Login failed' };
      }

      // CRITICAL: Validate token is Supabase JWT (3 parts: header.payload.signature)
      if (!data.token || !data.token.includes('.')) {
        setLoading(false);
        return { error: 'Invalid authentication token format' };
      }

      if (data.token && data.user) {
        // Store Supabase JWT token for API calls
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('refresh_token', data.refreshToken || '');
        
        const isAdmin = checkIsAdmin(data.user, data.user);
        const effectiveRole = isAdmin ? 'admin' : (data.user.role || 'customer');

        const userObj: User = { 
          id: String(data.user.id), 
          email: data.user.email,
          role: effectiveRole
        };
        setUser(userObj);
        
        // CRITICAL: Cache full profile immediately to avoid fetch timeout
        const cacheProfile: UserProfile = {
          id: String(data.user.id),
          email: data.user.email,
          fullName: data.user.fullName || data.user.email.split('@')[0],
          phone: data.user.phone || '',
          role: effectiveRole,
          balance: data.user.balance || '0',
          isVerified: true,
          isActive: true,
          profession: data.user.profession || '',
          accountId: data.user.accountId || '',
          accountNumber: data.user.accountNumber || ''
        };
        setUserProfile(cacheProfile);
        localStorage.setItem('userProfile', JSON.stringify(cacheProfile));
        
        setLoading(false);
        return { user: userObj, role: effectiveRole, profile: cacheProfile };
      }

      setLoading(false);
      return { error: 'Authentication failed - invalid response' };
    } catch (error: any) {
      setLoading(false);
      return { error: error?.message || 'Network error' };
    }
  };

  const signUp = async (email: string, password: string, metadata?: any): Promise<{ error?: string }> => {
    try {
      // Register endpoint - intentionally unauthenticated to create account
      const response = await fetch('/api/auth/register-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          password,
          firstName: metadata?.firstName || email.split('@')[0],
          lastName: metadata?.lastName || 'User',
          phone: metadata?.phone || '',
          dateOfBirth: metadata?.dateOfBirth || '',
          address: metadata?.address || '',
          city: metadata?.city || '',
          state: metadata?.state || '',
          country: metadata?.country || '',
          postalCode: metadata?.postalCode || '',
          profession: metadata?.profession || '',
          annualIncome: metadata?.annualIncome || '',
          idType: metadata?.idType || '',
          idNumber: metadata?.idNumber || '',
          transferPin: metadata?.transferPin || '0192'
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Signup failed' }));
        return { error: errorData?.error || `Signup failed (${response.status})` };
      }

      const data = await response.json();
      if (data?.error) {
        return { error: data.error };
      }

      return {};
    } catch (error: any) {
      return { error: error?.message || 'Signup failed' };
    }
  };

  const signOut = async () => {
    try {
      // CRITICAL: Notify backend to terminate session
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        await authenticatedFetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        }).catch(() => {}); // Don't fail if endpoint unavailable
      } catch (e) {}
      
      // Clear ALL stored credentials IMMEDIATELY
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('logged_out', 'true');
      
      // Clear state
      setUser(null);
      setUserProfile(null);
      
      // Clear query cache
      try {
        const { queryClient } = await import('@/lib/queryClient');
        queryClient.clear();
      } catch (e) {}
      
      // Force navigation to login with hard refresh
      window.location.replace('/login');
    } catch (error) {
      // Even on error, clear everything and logout
      localStorage.clear();
      sessionStorage.clear();
      setUser(null);
      setUserProfile(null);
      window.location.replace('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, signIn, signUp, signOut, fetchUserData, refreshUserData, setSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
