import React from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "wouter";
import { 
  User, 
  CreditCard, 
  Key, 
  PiggyBank, 
  Home, 
  Palette, 
  ShieldCheck, 
  MessageSquare, 
  AlertOctagon, 
  Info, 
  LogOut, 
  ChevronRight 
} from "lucide-react";

interface SettingsItem {
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  href: string;
  hasChevron?: boolean;
  hasDot?: boolean;
}

export default function SettingsPage() {
  const { signOut } = useAuth();
  const [, setLocation] = useLocation();

  // Group 1: Identity & Credentials
  const section1Items: SettingsItem[] = [
    {
      title: "Profile",
      desc: "Legal identity, verified contact channels, and address",
      icon: User,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      href: "/profile",
      hasChevron: true
    },
    {
      title: "Payment Settings",
      desc: "Payment PIN, Face ID authorizations, and Virtual Card PIN",
      icon: CreditCard,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      href: "/payment-settings",
      hasChevron: true
    },
    {
      title: "Login Settings",
      desc: "Password, Auto-logout, Pattern Lock, Biometrics & Manage Devices",
      icon: Key,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      href: "/login-settings",
      hasChevron: true
    }
  ];

  // Group 2: Preferences & Appearance
  const section2Items: SettingsItem[] = [
    {
      title: "Savings Settings",
      desc: "Auto-save round-ups, vault lock periods, and yield schedule",
      icon: PiggyBank,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      href: "/savings-settings",
      hasChevron: false
    },
    {
      title: "Homepage Settings",
      desc: "Default opening tab, privacy mode, and shortcut widgets",
      icon: Home,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      href: "/homepage-settings",
      hasChevron: false
    },
    {
      title: "Themes",
      desc: "Light Mode, Dark Mode, and System Default appearance",
      icon: Palette,
      color: "text-pink-600",
      bgColor: "bg-pink-50",
      href: "/theme-settings",
      hasChevron: true
    }
  ];

  // Group 3: Security & Feedback
  const section3Items: SettingsItem[] = [
    {
      title: "Security Center",
      desc: "Zero-trust fraud monitoring, trusted devices, and emergency freeze",
      icon: ShieldCheck,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
      href: "/security-center",
      hasDot: true,
      hasChevron: false
    },
    {
      title: "Feedback and Suggestions",
      desc: "Share your rating, product requests, and feedback",
      icon: MessageSquare,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
      href: "/feedback-suggestions",
      hasChevron: true
    }
  ];

  // Group 4: Account Actions & Info
  const section4Items: SettingsItem[] = [
    {
      title: "Close Account",
      desc: "Permanent account closure and final balance settlement",
      icon: AlertOctagon,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      href: "/close-account",
      hasChevron: false
    },
    {
      title: "About",
      desc: "World Bank Institutional Core Banking v4.8.2 specs and disclosures",
      icon: Info,
      color: "text-slate-600",
      bgColor: "bg-slate-100",
      href: "/about-app",
      hasChevron: false
    }
  ];

  const renderSectionCard = (items: SettingsItem[]) => (
    <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
      {items.map((item) => (
        <Link key={item.title} href={item.href}>
          <div className="p-4 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors group">
            <div className="flex items-center gap-3.5 min-w-0 pr-2">
              <div className={`w-10 h-10 rounded-xl ${item.bgColor} ${item.color} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {item.hasDot && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                  )}
                  <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </span>
                </div>
                <p className="text-xs text-gray-500 truncate sm:whitespace-normal">
                  {item.desc}
                </p>
              </div>
            </div>
            {item.hasChevron && (
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-2" />
            )}
          </div>
        </Link>
      ))}
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Settings" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        {/* Subtle Section intro */}
        <p className="text-xs text-gray-500 font-medium px-1">
          Account preferences, security credentials, payments, and system controls
        </p>

        {/* 1. Profile, Payment Settings, Login Settings */}
        {renderSectionCard(section1Items)}

        {/* 2. Savings Settings, Homepage Settings, Themes */}
        {renderSectionCard(section2Items)}

        {/* 3. Security Center, Feedback and Suggestions */}
        {renderSectionCard(section3Items)}

        {/* 4. Close Account, About */}
        {renderSectionCard(section4Items)}

        {/* 5. Sign Out */}
        <div className="pt-2">
          <Button
            variant="outline"
            onClick={async () => {
              await signOut();
              setLocation('/login');
            }}
            className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold py-5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
