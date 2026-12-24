import React, { useEffect } from "react";
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from "wouter";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
  requiredRole?: string;
}

function AuthLoadingScreen({ message = "Loading your session..." }: { message?: string }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="text-center space-y-3">
        <div className="w-9 h-9 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children, adminOnly, requiredRole }: ProtectedRouteProps) {
  let authContext;
  try {
    authContext = useAuth();
  } catch {
    return <AuthLoadingScreen message="Initializing session..." />;
  }

  const { user, userProfile, loading } = authContext;
  const [, setLocation] = useLocation();

  let storedUser: any = null;
  let storedProfile: any = null;
  try {
    const uStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (uStr) storedUser = JSON.parse(uStr);
    const pStr = typeof window !== 'undefined' ? localStorage.getItem('userProfile') : null;
    if (pStr) storedProfile = JSON.parse(pStr);
  } catch {
    storedUser = null;
    storedProfile = null;
  }

  const userRole =
    userProfile?.role ||
    user?.role ||
    storedProfile?.role ||
    storedUser?.role ||
    'customer';

  const isAdminRequired = Boolean(adminOnly || requiredRole === 'admin');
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
    return <AuthLoadingScreen />;
  }

  if (!effectiveUser || isUnauthorized) {
    return null;
  }

  return <>{children}</>;
}
