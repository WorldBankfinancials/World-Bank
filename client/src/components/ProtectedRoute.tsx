import React from "react";
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from "wouter";
import { useEffect } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
  requiredRole?: string;
}

export function ProtectedRoute({ children, adminOnly, requiredRole }: ProtectedRouteProps) {
  try {
    var authContext = useAuth();
  } catch (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">WORLD BANK</h2>
          <p className="text-gray-600">Initializing secure session...</p>
        </div>
      </div>
    );
  }
  
  const { user, userProfile, loading } = authContext;
  const [, setLocation] = useLocation();

  // Resilient fallback to localStorage during instant transitions
  let storedUser: any = null;
  let storedProfile: any = null;
  try {
    const uStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (uStr) storedUser = JSON.parse(uStr);
    const pStr = typeof window !== 'undefined' ? localStorage.getItem('userProfile') : null;
    if (pStr) storedProfile = JSON.parse(pStr);
  } catch (e) {}

  const activeEmail = (user?.email || storedUser?.email || storedProfile?.email || '').toLowerCase().trim();
  const isKnownAdmin = activeEmail === 'viv58490@gmail.com' || 
                       activeEmail === 'admin@worldbank.com' ||
                       activeEmail === 'jeremiahvictor516@gmail.com' ||
                       activeEmail.startsWith('admin@') ||
                       activeEmail === 'admin' ||
                       activeEmail === 'viv' ||
                       activeEmail.startsWith('viv58490') ||
                       activeEmail === 'vivian' ||
                       activeEmail === 'viv_admin' ||
                       activeEmail === 'admin_worldbank' ||
                       storedUser?.role === 'admin' ||
                       storedProfile?.role === 'admin' ||
                       user?.role === 'admin' ||
                       userProfile?.role === 'admin';

  const userRole = isKnownAdmin ? 'admin' : (userProfile?.role || storedProfile?.role || user?.role || storedUser?.role || 'customer');
  const isAdminRequired = adminOnly || requiredRole === 'admin';
  const isUnauthorized = isAdminRequired && userRole !== 'admin';
  const effectiveUser = user || storedUser;

  useEffect(() => {
    if (!loading) {
      if (!effectiveUser) {
        setLocation(isAdminRequired ? '/admin-login' : '/login');
      } else if (isUnauthorized) {
        setLocation('/dashboard');
      }
    }
  }, [effectiveUser, loading, isUnauthorized, isAdminRequired, setLocation]);

  if (loading && !effectiveUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">WORLD BANK</h2>
          <p className="text-gray-600">Loading your secure banking session...</p>
        </div>
      </div>
    );
  }

  if (!effectiveUser || isUnauthorized) {
    return null;
  }

  return <>{children}</>;
}
