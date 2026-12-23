import { Home, CreditCard, LayoutGrid, TrendingUp, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function isDashboardNavPage(pathname: string): boolean {
  const path = pathname.split('?')[0].replace(/\/$/, '') || '/';
  if (
    path.startsWith('/profile') || 
    path === '/wealth-management' || 
    path.startsWith('/card-settings') ||
    path.startsWith('/receipt') || 
    path.startsWith('/transaction-receipt') ||
    path === '/live-chat' || 
    path === '/chat' || 
    path.startsWith('/support/chat')
  ) {
    return false;
  }
  return (
    path === '' ||
    path === '/' ||
    path === '/dashboard' ||
    path === '/cards' ||
    path === '/credit-cards' ||
    path === '/services' ||
    path === '/banking-services' ||
    path === '/all-services' ||
    path === '/investment-portfolio' ||
    path === '/investment' ||
    path === '/investment-trading' ||
    path === '/me' ||
    path === '/dashboard/me'
  );
}

export default function BottomNavigation() {
  const [location] = useLocation();
  const { t } = useLanguage();

  if (!isDashboardNavPage(location)) {
    return null;
  }

  const path = location.split('?')[0].replace(/\/$/, '') || '/';

  const navigationItems = [
    { 
      icon: Home, 
      label: t('home') || 'Home', 
      href: "/dashboard",
      isActive: path === '' || path === '/' || path === '/dashboard'
    },
    { 
      icon: CreditCard, 
      label: t('cards') || 'Cards', 
      href: "/cards",
      isActive: path === '/cards' || path === '/credit-cards'
    },
    { 
      icon: LayoutGrid, 
      label: t('services') || 'Services', 
      href: "/services",
      isActive: path === '/services' || path === '/banking-services' || path === '/all-services'
    },
    { 
      icon: TrendingUp, 
      label: 'Portfolio', 
      href: "/investment-portfolio",
      isActive: path === '/investment-portfolio' || path === '/investment' || path === '/wealth-management' || path === '/investment-trading'
    },
    { 
      icon: User, 
      label: 'Me', 
      href: "/me",
      isActive: path === '/me' || path === '/dashboard/me'
    }
  ];

  return (
    <div className="wb-nav fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      <div className="flex justify-around items-center py-2 max-w-lg mx-auto">
        {navigationItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div className={`wb-nav-item flex flex-col items-center cursor-pointer px-3 py-1 transition-colors ${item.isActive ? 'active text-blue-600 font-semibold' : 'text-gray-500 hover:text-gray-900'}`}>
              <item.icon className={`w-6 h-6 mb-1 icon ${item.isActive ? 'text-blue-600 stroke-[2.5]' : 'text-gray-500'}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
