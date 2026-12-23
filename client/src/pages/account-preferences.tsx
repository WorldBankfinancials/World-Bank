import { useState, useEffect } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { 
  Building2, 
  ArrowLeft, 
  Check, 
  Copy, 
  DollarSign, 
  Globe, 
  Mail, 
  Smartphone, 
  Bell, 
  FileText, 
  Save, 
  CheckCircle2, 
  ShieldCheck,
  CreditCard,
  Sliders
} from "lucide-react";

export default function AccountPreferences() {
  const { userProfile, user } = useAuth();
  const accountNumber = userProfile?.accountNumber || (user as any)?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—');
  const { t, language, setLanguage } = useLanguage();
  const { toast } = useToast();

  // Account Preferences State
  const [prefCurrency, setPrefCurrency] = useState("USD");
  const [prefEmailAlerts, setPrefEmailAlerts] = useState(true);
  const [prefSmsAlerts, setPrefSmsAlerts] = useState(true);
  const [prefPushAlerts, setPrefPushAlerts] = useState(true);
  const [prefPaperless, setPrefPaperless] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("user_preferences");
      if (saved) {
        const p = JSON.parse(saved);
        if (p.currency) setPrefCurrency(p.currency);
        if (p.emailAlerts !== undefined) setPrefEmailAlerts(p.emailAlerts);
        if (p.smsAlerts !== undefined) setPrefSmsAlerts(p.smsAlerts);
        if (p.pushAlerts !== undefined) setPrefPushAlerts(p.pushAlerts);
        if (p.paperless !== undefined) setPrefPaperless(p.paperless);
      }
    } catch (_) {}
  }, []);

  const handleSavePreferences = () => {
    setIsSaving(true);
    const prefs = {
      currency: prefCurrency,
      emailAlerts: prefEmailAlerts,
      smsAlerts: prefSmsAlerts,
      pushAlerts: prefPushAlerts,
      paperless: prefPaperless
    };
    try {
      localStorage.setItem("user_preferences", JSON.stringify(prefs));
      setTimeout(() => {
        setIsSaving(false);
        toast({
          title: "Preferences Saved! 🎉",
          description: "Your base currency, language, and notification channels have been successfully updated."
        });
      }, 350);
    } catch (_) {
      setIsSaving(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: `Copied ${text} to clipboard.` });
  };

  const languagesList = [
    { code: "en", name: "English (US)", flag: "🇺🇸" },
    { code: "es", name: "Español", flag: "🇪🇸" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
    { code: "de", name: "Deutsch", flag: "🇩🇪" },
    { code: "zh", name: "中文 (Simplified)", flag: "🇨🇳" },
    { code: "ar", name: "العربية", flag: "🇦🇪" },
    { code: "ja", name: "日本語", flag: "🇯🇵" }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-5">
        {/* Subtitle (Page title "Account" and back button are in the top header) */}
        <div>
          <p className="text-xs text-gray-500">
            Official account classification, base currency, and communication delivery
          </p>
        </div>

        {/* 1. Account Details Card (Strictly organized per user brief) */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-600" />
                <span>Account Details</span>
              </CardTitle>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                Tier 3 Institutional
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* ACCOUNT NUMBER */}
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block">
                  Account Number
                </label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-gray-900 font-mono font-bold text-sm sm:text-base">
                    {accountNumber}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(accountNumber)}
                    className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                    title="Copy Account Number"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* ACCOUNT STATUS */}
              <div className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-200/80">
                <label className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">
                  Account Status
                </label>
                <p className="text-emerald-800 font-bold text-sm sm:text-base mt-1 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Active • Fully Verified</span>
                </p>
              </div>

              {/* ACCOUNT CLASSIFICATION */}
              <div className="p-3.5 bg-blue-50/40 rounded-xl border border-blue-200/70">
                <label className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider block">
                  Account Classification
                </label>
                <p className="text-gray-900 font-semibold text-sm sm:text-base mt-1">
                  Checking Account (USD)
                </p>
              </div>

              {/* Routing / Clearing Identifier */}
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block">
                  Routing / Clearing Identifier
                </label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-gray-900 font-mono font-bold text-sm sm:text-base">
                    021000021 • WBGLUS33
                  </p>
                  <Badge variant="outline" className="text-[9px] bg-white text-gray-700 border-gray-200">
                    Fedwire / SWIFT
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. Account Preferences Card */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                <span>Account Preferences</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500 mt-0.5">
                Manage your base currency, language, alerts, and transaction delivery preferences
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={handleSavePreferences}
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 rounded-xl cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Saving..." : "Save Preferences"}</span>
            </Button>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-5">
            {/* Preferred Language */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-blue-600" />
                  Banking Display Language
                </p>
                <p className="text-xs text-gray-500">
                  Select your preferred native translation for banking reports and interfaces
                </p>
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="h-10 px-3 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900 min-w-[180px]"
              >
                {languagesList.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Settlement Currency */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  Primary Settlement Currency
                </p>
                <p className="text-xs text-gray-500">
                  Base currency used for portfolio valuation and balances
                </p>
              </div>
              <div className="flex items-center gap-2">
                {["USD", "EUR", "GBP", "CHF"].map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setPrefCurrency(curr)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      prefCurrency === curr
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification & Delivery Channels */}
            <div className="space-y-3.5 pt-1">
              {/* Email Transaction Receipts */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-900 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-500" />
                    Email Transaction Receipts
                  </p>
                  <p className="text-xs text-gray-500">
                    Receive instant confirmation on all transfers and wire settlements
                  </p>
                </div>
                <Switch checked={prefEmailAlerts} onCheckedChange={setPrefEmailAlerts} />
              </div>

              {/* SMS Security Notifications */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-900 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-purple-500" />
                    SMS Security Notifications
                  </p>
                  <p className="text-xs text-gray-500">
                    Real-time alerts for sign-in, card limits, and security actions
                  </p>
                </div>
                <Switch checked={prefSmsAlerts} onCheckedChange={setPrefSmsAlerts} />
              </div>

              {/* Push Banking Bulletins */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-900 flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-amber-500" />
                    Push Banking Bulletins
                  </p>
                  <p className="text-xs text-gray-500">
                    Treasury clearing notices and statutory FDIC updates
                  </p>
                </div>
                <Switch checked={prefPushAlerts} onCheckedChange={setPrefPushAlerts} />
              </div>

              {/* Paperless e-Statements Only */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-500" />
                    Paperless e-Statements Only
                  </p>
                  <p className="text-xs text-gray-500">
                    Eco-friendly electronic monthly PDF delivery directly to your inbox
                  </p>
                </div>
                <Switch checked={prefPaperless} onCheckedChange={setPrefPaperless} />
              </div>
            </div>

            <div className="pt-2">
              <Button
                onClick={handleSavePreferences}
                disabled={isSaving}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-xs sm:text-sm cursor-pointer shadow-md"
              >
                <Save className="w-4 h-4 mr-2" />
                <span>{isSaving ? "Saving..." : "Save Preferences"}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
