import { Link } from "wouter";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Avatar } from "@/components/Avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  ChevronRight,
  ShieldCheck,
  Shield,
  CreditCard,
  FileText,
  Clock,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Headphones,
  Gift,
  Bell
} from "lucide-react";

export default function MePage() {
  const { userProfile } = useAuth();
  const { t } = useLanguage();

  const { data: user } = useQuery<any>({
    queryKey: ['/api/user'],
    staleTime: 30000
  });

  const displayUser = user || userProfile;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-gray-50 pb-28">
      {/* Me Page Header: Avatar, reduced Tier badge (linking to /tier-level), Scan QR, Settings */}
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-4">
        {/* 1. Main Profile Card: Only Profile, Name, Online status, and Verified badge */}
        {/* Clickable anywhere on the card or chevron arrow to navigate to the Profile Page */}
        <Link href="/profile">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white shadow-xl border border-slate-800/80 p-5 sm:p-6 cursor-pointer group hover:border-blue-500/50 transition-all">
            {/* Subtle background glow */}
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between gap-3 sm:gap-4">
              {/* Profile User Info: Profile photo, Name, Active status badge, Verified badge */}
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                <div className="relative flex-shrink-0">
                  <div className="w-16 h-16 rounded-full ring-2 ring-emerald-400/80 shadow-md overflow-hidden p-0 m-0 flex-shrink-0 bg-slate-900 flex items-center justify-center">
                    <Avatar size={64} className="w-full h-full block" />
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  {/* Name */}
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate group-hover:text-blue-200 transition-colors">
                      {displayUser?.fullName || 'World Bank Client'}
                    </h2>
                  </div>

                  {/* Active status badge & Verified badge */}
                  <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[9.5px] sm:text-[10px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Active</span>
                    </span>
                    <Badge className="bg-emerald-500/25 text-emerald-300 border-emerald-400/40 text-[9.5px] sm:text-[10px] py-0.5 px-2 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Verified</span>
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Right Side: Sleek Chevron / Arrow `<` button indicator to navigate to profile page */}
              <div className="flex-shrink-0 pl-1">
                <div 
                  className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-white/20 border border-white/15 flex items-center justify-center text-slate-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shadow-xs"
                  title="View Profile Page"
                >
                  <ChevronRight className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* 2. Resized and Merged Quick Navigation Trio: Transaction Records, Wallet, Statements */}
        <div className="grid grid-cols-3 gap-2.5">
          <Link href="/transaction-history">
            <div className="p-3 rounded-2xl bg-white hover:bg-blue-50/60 border border-gray-200/90 hover:border-blue-300 shadow-2xs hover:shadow-xs transition-all text-center cursor-pointer group">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-1.5 group-hover:scale-105 transition-transform">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-gray-900 block truncate">Transactions</span>
              <span className="text-[10px] text-gray-500">History</span>
            </div>
          </Link>

          <Link href="/digital-wallet">
            <div className="p-3 rounded-2xl bg-white hover:bg-emerald-50/60 border border-gray-200/90 hover:border-emerald-300 shadow-2xs hover:shadow-xs transition-all text-center cursor-pointer group">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-1.5 group-hover:scale-105 transition-transform">
                <CreditCard className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-gray-900 block truncate">Wallet</span>
              <span className="text-[10px] text-gray-500">Pass & Cards</span>
            </div>
          </Link>

          <Link href="/statements-reports">
            <div className="p-3 rounded-2xl bg-white hover:bg-purple-50/60 border border-gray-200/90 hover:border-purple-300 shadow-2xs hover:shadow-xs transition-all text-center cursor-pointer group">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-1.5 group-hover:scale-105 transition-transform">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-gray-900 block truncate">Statements</span>
              <span className="text-[10px] text-gray-500">Monthly & Tax</span>
            </div>
          </Link>
        </div>

        {/* 3. Account Features & Services List (Strictly ordered per user brief) */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          {/* Item 1: Wealth Management */}
          <Link href="/wealth-management">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-amber-700 transition-colors">
                    Wealth Management
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Private banking, portfolio advisory & sovereign asset management
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>

          {/* Item 2: Notification */}
          <Link href="/notifications">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                    Notification
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Banking notices, transaction alerts, and reports
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </Link>

          {/* Item 3: Verification Center */}
          <Link href="/verification">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                    Verification Center
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Tier 3 Clearance • Government ID & Address Verified
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                  Verified
                </Badge>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </Link>

          {/* Item 4: Refer & Earn */}
          <Link href="/refer-earn">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-amber-600 transition-colors">
                    Refer & Earn
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Invite partners and earn $250.00 cash rewards
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 text-[10px] font-bold">
                  $250 Bonus
                </Badge>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </Link>

          {/* Item 5: Security Center */}
          <Link href="/security-center">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    Security Center
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Zero-trust fraud monitoring & emergency controls
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>

          {/* Item 6: Find Branches */}
          <Link href="/find-branches">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    Find Branches
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Global institutional branches, vault desks & ATMs
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>

          {/* Item 7: Customer Support */}
          <Link href="/customer-support">
            <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-teal-600 transition-colors">
                    Customer Support
                  </div>
                  <div className="text-[11px] text-gray-500">
                    24/7 dedicated institutional banking desk
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-teal-700 font-semibold hidden sm:inline">Active 24/7</span>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </Link>
        </Card>
      </div>
    </div>
  );
}
