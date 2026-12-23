import { 
  Settings, 
  User, 
  LogOut, 
  Shield, 
  Check, 
  Download, 
  Building2, 
  RotateCcw, 
  TrendingUp, 
  HelpCircle, 
  CreditCard, 
  ArrowUpRight, 
  Wallet, 
  Smartphone, 
  Globe, 
  Bell, 
  ArrowDownRight, 
  FileText, 
  ChevronLeft,
  ChevronRight,
  Headphones,
  QrCode,
  Search
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation } from "wouter";
import type { User as UserType } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Avatar } from './Avatar';

interface HeaderProps {
  user?: UserType;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  isDashboard?: boolean;
  onSearchClick?: () => void;
}

function resolvePageTitle(pathname: string, customTitle?: string): string {
  if (customTitle) return customTitle;

  const path = pathname.split('?')[0].replace(/\/$/, '') || '/';
  
  if (path === '' || path === '/' || path === '/dashboard') return '';
  if (path === '/me' || path === '/dashboard/me') return 'Me';
  if (path === '/profile' || path === '/profile-settings' || path === '/profile-details') return 'Profile';
  if (path === '/tier-level' || path === '/tier' || path === '/tier-limits') return 'Tier';
  if (path === '/my-accounts' || path === '/accounts') return 'Accounts';
  if (path === '/account-details' || path.startsWith('/account-details') || path.startsWith('/account/')) return 'Account Details';
  if (path === '/settings' || path === '/dashboard/settings') return 'Settings';
  if (path === '/payment-settings' || path === '/settings/payment') return 'Payment Settings';
  if (path === '/login-settings' || path === '/settings/login') return 'Login Settings';
  if (path === '/savings-settings' || path === '/settings/savings') return 'Savings Settings';
  if (path === '/homepage-settings' || path === '/settings/homepage') return 'Homepage Settings';
  if (path === '/theme-settings' || path === '/settings/themes' || path === '/themes') return 'Themes';
  if (path === '/security-center' || path === '/dashboard/security') return 'Security Center';
  if (path === '/security-settings') return 'Security';
  if (path === '/feedback-suggestions' || path === '/settings/feedback' || path === '/feedback') return 'Feedback & Suggestions';
  if (path === '/close-account' || path === '/settings/close-account') return 'Close Account';
  if (path === '/about-app' || path === '/settings/about' || path === '/about') return 'About';
  if (path === '/refer-earn' || path === '/referral') return 'Refer & Earn';
  if (path === '/notifications' || path === '/alerts' || path === '/dashboard/notifications') return 'Notifications';
  if (path === '/account-preferences' || path === '/account-settings') return 'Account';
  if (path === '/verification') return 'Verification';
  if (path === '/transfer' || path === '/transfer-funds' || path === '/dashboard/transfers' || path.startsWith('/transfer-')) return 'Transfer';
  if (path === '/international-transfer') return 'International Transfer';
  if (path === '/card-settings' || path === '/cards/settings') return 'Card Settings';
  if (path === '/cards' || path === '/credit-cards' || path === '/digital-wallet' || path === '/wallet' || path === '/dashboard/wallet' || path === '/dashboard/cards') return 'Card';
  if (path === '/services' || path === '/banking-services' || path === '/all-services') return 'Services';
  if (path === '/wealth-management') return 'Wealth Management';
  if (path === '/investment-portfolio' || path === '/investment' || path === '/investment-trading' || path === '/dashboard/investments') return 'Portfolio';
  if (path === '/transaction-history' || path === '/history' || path === '/dashboard/transactions') return 'Transactions';
  if (path === '/statements-reports' || path === '/dashboard/statements') return 'Statements';
  if (path === '/customer-support' || path === '/support-center' || path === '/support-ticket' || path === '/customer-service' || path === '/dashboard/support') return 'Support';
  if (path === '/live-chat' || path === '/chat' || path === '/support/chat') return 'Live Chat';
  if (path === '/pin-settings') return 'Transaction PIN';
  if (path === '/find-branches') return 'Branches';
  if (path === '/exchange') return 'Exchange';
  if (path === '/add-money') return 'Add Money';
  if (path === '/receive') return 'Receive';
  if (path === '/mobile-pay') return 'Mobile Pay';
  if (path === '/open-banking') return 'Open Banking';
  if (path === '/business-banking' || path === '/dashboard/business') return 'Business';
  if (path === '/terms' || path === '/banking-agreement') return 'Terms';
  if (path === '/privacy' || path === '/privacy-policy') return 'Privacy';
  if (path === '/about') return 'About';
  if (path === '/admin-dashboard' || path === '/admin-panel') return 'Staff Operations';

  const segments = path.split('/').filter(Boolean);
  const last = segments[segments.length - 1] || 'Banking';
  return last
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function Header({ user, title, onBack, isDashboard: explicitIsDashboard, onSearchClick }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const [bankingAlerts, setBankingAlerts] = useState([
    {
      id: 1,
      title: "Inward Wire Transfer Settled",
      message: "Received $1,250.00 from Morgan Stanley Treasury (Ref: WT-884210).",
      time: "10m ago",
      type: "transaction",
      unread: true,
      badge: "Credit"
    },
    {
      id: 2,
      title: "Security Shield Active",
      message: "Biometric & 2FA security protocols verified for this session.",
      time: "2h ago",
      type: "security",
      unread: true,
      badge: "Protected"
    },
    {
      id: 3,
      title: "Monthly Account Statement",
      message: "Your primary account monthly report is ready for export.",
      time: "1d ago",
      type: "statement",
      unread: false,
      badge: "Report"
    }
  ]);

  const unreadAlertsCount = bankingAlerts.filter(a => a.unread).length;
  const markAllAlertsRead = () => {
    setBankingAlerts(prev => prev.map(a => ({ ...a, unread: false })));
  };

  const { userProfile } = useAuth();
  const displayUser = user || userProfile;

  const cleanPath = location.split('?')[0].replace(/\/$/, '') || '/';

  // The "Me" dashboard page (ONLY /me or /dashboard/me)
  // Sub-pages like /profile, /profile-settings, /tier-level are inner pages with < Back icon and standard title
  const isMePage = cleanPath === '/me' || cleanPath === '/dashboard/me';

  // The Services page
  const isServicesPage = cleanPath === '/services' || cleanPath === '/banking-services' || cleanPath === '/all-services';

  // Card or Portfolio dashboard pages (ONLY main tabs, not inner settings sub-pages)
  const isCardOrPortfolioPage = 
    cleanPath === '/cards' ||
    cleanPath === '/credit-cards' ||
    cleanPath === '/dashboard/cards' ||
    cleanPath === '/investment-portfolio' ||
    cleanPath === '/investment' ||
    cleanPath === '/dashboard/investments' ||
    cleanPath === '/investment-trading';

  // STRICT GUARANTEE: isMainDashboard is true ONLY on the main dashboard home (/ or /dashboard)
  // Cards, Portfolio, Me, Services, and inner pages MUST NEVER show the notification icon
  const isMainDashboard = !isCardOrPortfolioPage && !isMePage && !isServicesPage && (explicitIsDashboard ?? (
    cleanPath === '' || 
    cleanPath === '/' || 
    cleanPath === '/dashboard' ||
    (typeof window !== 'undefined' && (
      window.location.pathname === '/' || 
      window.location.pathname === '/dashboard' ||
      window.location.pathname === '/dashboard/'
    ))
  ));

  const pageTitle = resolvePageTitle(location, title);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    // Sub-pages of Cards should return directly to /cards
    if (cleanPath === '/card-settings' || cleanPath === '/cards/settings') {
      setLocation('/cards');
      return;
    }
    // Sub-pages of Settings should return directly to /settings
    if (
      cleanPath === '/payment-settings' ||
      cleanPath === '/login-settings' ||
      cleanPath === '/savings-settings' ||
      cleanPath === '/homepage-settings' ||
      cleanPath === '/theme-settings' ||
      cleanPath === '/feedback-suggestions' ||
      cleanPath === '/close-account' ||
      cleanPath === '/about-app'
    ) {
      setLocation('/settings');
      return;
    }
    // Sub-pages of Me should return directly to /me
    if (
      cleanPath === '/profile' || 
      cleanPath === '/profile-settings' || 
      cleanPath === '/profile-details' || 
      cleanPath === '/tier-level' || 
      cleanPath === '/tier' ||
      cleanPath === '/refer-earn' ||
      cleanPath === '/referral' ||
      cleanPath === '/notifications' ||
      cleanPath === '/alerts' ||
      cleanPath === '/digital-wallet' ||
      cleanPath === '/wallet' ||
      cleanPath === '/wealth-management'
    ) {
      setLocation('/me');
      return;
    }
    // Sub-pages of Accounts should return to /accounts
    if (cleanPath === '/account-details' || cleanPath.startsWith('/account-details')) {
      setLocation('/accounts');
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation('/dashboard');
    }
  };

  return (
    <>
      {/* PROFESSIONAL WHITE HEADER */}
      <header className="fixed top-0 left-0 right-0 z-40 w-full bg-white text-gray-900 border-b border-gray-200/90 shadow-xs transition-all">
        <div className="max-w-6xl mx-auto px-4 h-14 sm:h-15 flex items-center justify-between relative">
          {isMainDashboard ? (
            /* 1. MAIN DASHBOARD HEADER: Customer photo, Hello Wei Liu 👋, Verified badge strictly aligned, NO < */
            <div className="flex items-center space-x-1.5 min-w-0 flex-1">
              <Link href="/profile">
                <div className="flex-shrink-0 cursor-pointer" title="View Profile">
                  <Avatar size={38} />
                </div>
              </Link>

              <div className="min-w-0 flex flex-col justify-center items-start">
                <div className="text-[11.5px] sm:text-[12px] font-bold text-gray-900 tracking-tight truncate leading-tight">
                  Hello, {userProfile?.fullName || displayUser?.fullName || 'World Bank Client'} 👋
                </div>
                <div className="mt-[1px]">
                  <span className="inline-flex items-center gap-0.5 px-1 py-[1.5px] rounded bg-emerald-50 text-emerald-700 border border-emerald-200/90 text-[8px] sm:text-[8.5px] font-semibold leading-none">
                    <Check className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    <span>Verified</span>
                  </span>
                </div>
              </div>
            </div>
          ) : isMePage ? (
            /* 2. ME DASHBOARD PAGE HEADER: Profile photo, reduced Tier badge close to profile, NO < */
            <div className="flex items-center space-x-2 min-w-0 flex-1">
              <div className="flex-shrink-0">
                <Avatar size={38} />
              </div>
              <Link href="/tier-level">
                <button 
                  type="button"
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300/90 text-[8.5px] sm:text-[9px] font-semibold cursor-pointer transition-colors w-fit" 
                  title="Click to view Tier & Account Limits"
                >
                  <Shield className="w-2.5 h-2.5 text-amber-600" />
                  <span>Tier {userProfile?.tier || 3}</span>
                  <ChevronRight className="w-2.5 h-2.5 text-amber-600" />
                </button>
              </Link>
            </div>
          ) : isServicesPage || isCardOrPortfolioPage ? (
            /* 3. CARD, SERVICES & PORTFOLIO DASHBOARD PAGES: NO < icon, page name placed at the LEFT SIDE where < was */
            <div className="flex items-center min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                {pageTitle}
              </h1>
            </div>
          ) : (
            /* 4. INNER NON-DASHBOARD PAGES (Profile, Settings, Transfer, Statements, Support, etc.): Back Icon `<` on far left, Page Title centered in middle */
            <>
              {/* Left: Back Navigation Icon Button `<` */}
              <button
                type="button"
                onClick={handleBack}
                className="p-2 -ml-2 text-gray-700 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center focus:outline-hidden"
                aria-label="Back"
                title="Back"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>

              {/* Center: Exactly Centered Page Name (e.g. Profile, Settings, Transfer, Statements, Support) */}
              <div className="absolute left-1/2 -translate-x-1/2 text-center pointer-events-none max-w-[65%]">
                <h1 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight truncate">
                  {pageTitle}
                </h1>
              </div>
            </>
          )}

          {/* Right Action Bar */}
          {isMePage ? (
            /* Right actions on Me page: Scan icon then Settings icon at the first right edge, closer to each other */
            <div className="flex items-center space-x-0.5 flex-shrink-0">
              <Link href="/receive">
                <button
                  className="p-1.5 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Scan QR Code"
                  title="Scan QR Code"
                >
                  <QrCode className="w-5 h-5" />
                </button>
              </Link>
              <Link href="/settings">
                <button
                  className="p-1.5 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Settings"
                  title="Settings"
                >
                  <Settings className="w-5 h-5" />
                </button>
              </Link>
            </div>
          ) : isServicesPage ? (
            /* Right action on Services page: Search icon (replacing notification icon) */
            <div className="flex items-center space-x-1 flex-shrink-0">
              <button
                onClick={() => {
                  if (onSearchClick) {
                    onSearchClick();
                  } else {
                    window.dispatchEvent(new CustomEvent('toggle-service-search'));
                  }
                }}
                className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Search Services"
                title="Search Services"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          ) : isMainDashboard ? (
            /* Right actions ONLY for Main Dashboard Home (Customer Support on left, Notification bell FIRST AT THE RIGHT SIDE) */
            <div className="flex items-center space-x-0.5 flex-shrink-0">
              {/* Customer Support Desk Icon on the left */}
              <Link href="/customer-support">
                <button
                  className="p-1.5 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Customer Support Desk"
                  title="Customer Support Desk"
                >
                  <Headphones className="w-5 h-5" />
                </button>
              </Link>

              {/* Notification Bell (First at the right side / at the rightmost edge, navigates directly to /notifications) */}
              <Link href="/notifications">
                <button
                  type="button"
                  className="relative p-1.5 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Banking Notifications"
                  title="Banking Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadAlertsCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-orange-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                      {unreadAlertsCount}
                    </span>
                  )}
                </button>
              </Link>
            </div>
          ) : (
            /* Other pages: clean right spacer to balance back button without showing notification icon */
            <div className="w-9 h-9 flex-shrink-0" aria-hidden="true" />
          )}
        </div>
      </header>

      {/* Fixed Header Spacer to guarantee page content starts below header and scrolls under it */}
      <div className="h-14 sm:h-15 w-full flex-shrink-0" aria-hidden="true" />
    </>
  );
}
