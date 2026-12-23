import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Home, Eye, EyeOff, LayoutGrid, TrendingUp, Sliders, Check } from "lucide-react";

export default function HomepageSettingsPage() {
  const { toast } = useToast();

  const [landingTab, setLandingTab] = useState<string>(() => {
    return localStorage.getItem("default_landing_tab") || "dashboard";
  });
  const [privacyOnLaunch, setPrivacyOnLaunch] = useState<boolean>(() => {
    return localStorage.getItem("privacy_mode_launch") === "true";
  });
  const [showMarketTicker, setShowMarketTicker] = useState<boolean>(() => {
    return localStorage.getItem("show_market_ticker") !== "false";
  });
  const [showQuickActions, setShowQuickActions] = useState<boolean>(true);

  const handleLandingTabSelect = (tab: string) => {
    setLandingTab(tab);
    localStorage.setItem("default_landing_tab", tab);
    toast({
      title: "Landing View Set",
      description: `Default opening page set to ${tab === 'dashboard' ? 'Home Dashboard' : tab === 'accounts' ? 'Accounts' : 'Wealth Management'}.`
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Homepage Settings" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        <p className="text-xs text-gray-500 px-1 font-medium">
          Personalize your dashboard layout, balance privacy defaults, and operational shortcuts
        </p>

        {/* 1. Default Landing Tab */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Default Opening Screen
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Initial View on App Open
                </div>
                <div className="text-xs text-gray-500">
                  Select which banking section loads first when opening the application
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { id: "dashboard", label: "Dashboard" },
                { id: "accounts", label: "Accounts" },
                { id: "wealth", label: "Wealth" },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleLandingTabSelect(opt.id)}
                  className={`py-2 px-2 text-center rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    landingTab === opt.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* 2. Privacy & Layout Toggles */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Display & Privacy
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
            {/* Auto-Hide Balances on Launch */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                  <EyeOff className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    Mask Balances on Startup
                  </div>
                  <div className="text-xs text-gray-500">
                    Conceal account balances with asterisks (••••••) until tapped to reveal
                  </div>
                </div>
              </div>
              <Switch 
                checked={privacyOnLaunch} 
                onCheckedChange={(val) => {
                  setPrivacyOnLaunch(val);
                  localStorage.setItem("privacy_mode_launch", String(val));
                  toast({
                    title: val ? "Privacy Mode Active" : "Privacy Mode Off",
                    description: val ? "Balances will be masked by default." : "Balances will be visible on launch."
                  });
                }} 
              />
            </div>

            {/* Quick Actions Visibility */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    Quick Action Shortcuts
                  </div>
                  <div className="text-xs text-gray-500">
                    Show Transfer, Add Money, Cards, and E-Statement action grid on home
                  </div>
                </div>
              </div>
              <Switch 
                checked={showQuickActions} 
                onCheckedChange={(val) => {
                  setShowQuickActions(val);
                  toast({
                    title: val ? "Shortcuts Visible" : "Shortcuts Hidden",
                    description: val ? "Quick action grid enabled." : "Quick action grid minimized."
                  });
                }} 
              />
            </div>

            {/* Market Ticker Visibility */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    Live FX & Sovereign Rates Ticker
                  </div>
                  <div className="text-xs text-gray-500">
                    Display global currency parity indicators and treasury bond yield banners
                  </div>
                </div>
              </div>
              <Switch 
                checked={showMarketTicker} 
                onCheckedChange={(val) => {
                  setShowMarketTicker(val);
                  localStorage.setItem("show_market_ticker", String(val));
                  toast({
                    title: val ? "Rates Ticker Active" : "Rates Ticker Hidden",
                    description: val ? "Real-time ticker stream enabled." : "Real-time ticker stream muted."
                  });
                }} 
              />
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
