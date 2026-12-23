import React from 'react';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  Sliders, 
  Users, 
  ArrowLeftRight, 
  Zap, 
  MessageSquare, 
  Eye, 
  Shield, 
  RefreshCw,
  PlusCircle,
  Wallet,
  Landmark
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';

export type AdminSection = 
  | 'dashboard' 
  | 'panel' 
  | 'customers' 
  | 'transfers' 
  | 'creator'
  | 'funding'
  | 'accounts'
  | 'simple' 
  | 'chat';

interface AdminNavHeaderProps {
  current: AdminSection;
  onSync?: () => void;
  isSyncing?: boolean;
  theme?: 'dark' | 'light';
}

export default function AdminNavHeader({
  current,
  onSync,
  isSyncing = false,
  theme = 'light'
}: AdminNavHeaderProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  // Fetch live operational badges for the navigation bar
  const { data: stats } = useQuery<{
    pendingTransactions?: number;
    openSupportTickets?: number;
    activeCustomers?: number;
  }>({
    queryKey: ['/api/admin/stats'],
    staleTime: 10000,
    refetchInterval: 15000
  });

  const isDark = theme === 'dark';

  const navItems = [
    {
      id: 'dashboard',
      label: 'Executive Dashboard',
      path: '/admin-dashboard',
      icon: LayoutDashboard,
      badge: null,
      group: 'overview'
    },
    {
      id: 'panel',
      label: 'Institutional Console',
      path: '/admin-panel',
      icon: Sliders,
      badge: null,
      group: 'overview'
    },
    {
      id: 'transfers',
      label: 'Wire Clearing & RTGS',
      path: '/admin-transaction-dashboard',
      icon: ArrowLeftRight,
      badge: stats?.pendingTransactions ? `${stats.pendingTransactions} Pending` : null,
      badgeAlert: Boolean(stats?.pendingTransactions),
      group: 'settlements'
    },
    {
      id: 'creator',
      label: 'Transaction Creator',
      path: '/admin-transaction-creator',
      icon: PlusCircle,
      badge: null,
      group: 'settlements'
    },
    {
      id: 'funding',
      label: 'Fund Adjustments',
      path: '/fund-management',
      icon: Wallet,
      badge: null,
      group: 'settlements'
    },
    {
      id: 'accounts',
      label: 'Account Portfolios',
      path: '/admin-accounts',
      icon: Landmark,
      badge: null,
      group: 'settlements'
    },
    {
      id: 'customers',
      label: 'Customer Directory & KYC',
      path: '/customer-management',
      icon: Users,
      badge: stats?.activeCustomers ? `${stats.activeCustomers} Active` : null,
      group: 'compliance'
    },
    {
      id: 'chat',
      label: 'Live Support Desk',
      path: '/admin-live-chat',
      icon: MessageSquare,
      badge: null,
      group: 'compliance'
    },
    {
      id: 'simple',
      label: 'Quick Admin',
      path: '/simple-admin',
      icon: Zap,
      badge: null,
      group: 'overview'
    }
  ];

  return (
    <div className={`w-full border-b transition-colors sticky top-0 z-40 ${
      isDark 
        ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-lg' 
        : 'bg-white border-gray-200 text-gray-900 shadow-sm'
    }`}>
      {/* Top utility row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between border-b border-inherit/40 text-xs">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 font-bold tracking-tight">
            <Shield className="w-4 h-4 text-blue-500" />
            <span>WORLD BANK GROUP</span>
            <span className={`${isDark ? 'text-slate-400' : 'text-gray-500'} font-normal hidden sm:inline`}>
              • Institutional Administration & Treasury Desk
            </span>
          </div>
          <Badge variant="outline" className={`text-[10px] uppercase tracking-wider py-0 px-2 font-semibold ${
            isDark ? 'border-emerald-500/40 text-emerald-400 bg-emerald-950/30' : 'border-emerald-200 text-emerald-700 bg-emerald-50'
          }`}>
            Enterprise Operations
          </Badge>
        </div>

        <div className="flex items-center space-x-2">
          {onSync && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onSync}
              disabled={isSyncing}
              className={`h-7 px-2.5 text-xs ${
                isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <RefreshCw className={`w-3 h-3 mr-1.5 ${isSyncing ? 'animate-spin text-blue-400' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Sync Data'}
            </Button>
          )}

          <Link href="/dashboard">
            <Button
              variant="outline"
              size="sm"
              className={`h-7 px-2.5 text-xs font-medium cursor-pointer ${
                isDark 
                  ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white' 
                  : 'border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Eye className="w-3 h-3 mr-1.5 text-blue-500" />
              Client Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Admin Navigation Switcher Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center space-x-1.5 overflow-x-auto py-2 scrollbar-none">
          {navItems.map((item) => {
            const isActive = current === item.id || location === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.id} href={item.path}>
                <button
                  type="button"
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-blue-500'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive 
                        ? 'bg-white/20 text-white' 
                        : item.badgeAlert
                          ? 'bg-red-500 text-white animate-pulse'
                          : isDark
                            ? 'bg-slate-800 text-slate-300 border border-slate-700'
                            : 'bg-gray-200 text-gray-700'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
