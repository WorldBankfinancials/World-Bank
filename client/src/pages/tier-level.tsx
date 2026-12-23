import React, { useState } from "react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import {
  Check,
  ChevronRight,
  Shield,
  Copy,
  Info,
  AlertTriangle,
  Award,
  ScanFace,
  Home,
  FileCheck,
  MapPin,
  FileText,
  Sliders,
  ChevronLeft
} from "lucide-react";

export default function TierLevelPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeView, setActiveView] = useState<'tier' | 'limits'>('tier');
  const [copied, setCopied] = useState(false);

  const accountNumber = userProfile?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—');
  const fullName = userProfile?.fullName || 'World Bank Client';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to Clipboard",
      description: `Account number ${text} copied.`
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#060D1E] text-slate-100 pb-20 font-sans">
      {/* Canonical Header: < Back button on left, Title in middle */}
      <Header
        title={activeView === 'limits' ? "Account Limits" : "Tier"}
        onBack={() => {
          if (activeView === 'limits') {
            setActiveView('tier');
          } else {
            setLocation('/me');
          }
        }}
      />

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* View Switcher Pills */}
        <div className="flex bg-[#0B172E] p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveView('tier')}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeView === 'tier'
                ? 'bg-[#1E2C4A] text-amber-300 shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Level 3 Tier
          </button>
          <button
            onClick={() => setActiveView('limits')}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeView === 'limits'
                ? 'bg-[#1E2C4A] text-amber-300 shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Account Limits
          </button>
        </div>

        {activeView === 'tier' ? (
          /* ================= LEVEL 3 OVERVIEW (Images 2 & 3) ================= */
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Top Gold Medal Badge & Welcome Heading */}
            <div className="flex flex-col items-center justify-center text-center pt-2 pb-1">
              <div className="relative mb-2">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-200 p-0.5 shadow-lg flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-[#0C1B3A] flex flex-col items-center justify-center border-2 border-amber-300/80">
                    <span className="text-2xl font-black text-amber-300 leading-none">3</span>
                    <span className="text-[9px] uppercase font-bold text-amber-200 tracking-wider">Tier</span>
                  </div>
                </div>
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-3 bg-blue-500 rounded-t-sm" />
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Welcome To Level 3!
              </h1>
            </div>

            {/* Upgrade Progress Card */}
            <div className="bg-[#0D182E] rounded-2xl border border-slate-800/90 p-4 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Upgrade Progress</span>
                <button
                  onClick={() => setActiveView('limits')}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-0.5 cursor-pointer"
                >
                  <span>View More</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Progress Stepper: Lvl 1 -> Lvl 2 -> Lvl 3 */}
              <div className="pt-2 pb-4 px-2">
                <div className="relative flex items-center justify-between">
                  {/* Gold Connected Line */}
                  <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-1 bg-amber-400 z-0" />

                  {/* Lvl 1 */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium mt-1 absolute -bottom-5">Lvl 1</span>
                  </div>

                  {/* Lvl 2 */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium mt-1 absolute -bottom-5">Lvl 2</span>
                  </div>

                  {/* Lvl 3 */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <div className="absolute -bottom-6 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black tracking-tight whitespace-nowrap shadow-xs">
                      Lvl 3
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Alert Box */}
              <div className="mt-4 p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
                <div className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-[10px]">
                  i
                </div>
                <div>
                  <p className="font-semibold text-white">You are currently on Level 3.</p>
                  <p className="text-amber-200/90 text-[11px]">Your Account is Fully Upgraded</p>
                </div>
              </div>
            </div>

            {/* Level 3 Requirements Section */}
            <div className="bg-[#0D182E] rounded-2xl border border-slate-800/90 p-4 space-y-3 shadow-md">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Level 3 Requirements</h3>
              
              <div className="space-y-2.5">
                {[
                  { label: "Face Verification", icon: ScanFace },
                  { label: "Address Collection", icon: Home },
                  { label: "Address Document Verification", icon: FileCheck },
                  { label: "Physical Address Verification", icon: MapPin },
                  { label: "Indemnity", icon: FileText }
                ].map((req, idx) => {
                  const IconComp = req.icon;
                  return (
                    <div key={`req-${idx}`} className="flex items-center justify-between py-1 border-b border-slate-800/60 last:border-b-0">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-800/80 flex items-center justify-center text-slate-300">
                          <IconComp className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-medium text-slate-200">{req.label}</span>
                      </div>
                      <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Level 3 Benefits Section */}
            <div className="bg-[#0D182E] rounded-2xl border border-slate-800/90 p-4 space-y-3 shadow-md">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Level 3 Benefits</h3>

              <div className="p-3.5 bg-[#091224] rounded-xl border border-slate-800 space-y-3">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Account Limits</span>
                <div>
                  <span className="text-[10px] text-slate-400 block">Daily Credit Limit</span>
                  <span className="text-sm font-bold text-white">Unlimited</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Daily Debit Limit</span>
                    <span className="text-xs sm:text-sm font-bold text-white">$5,000,000.00</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Single Debit Limit</span>
                    <span className="text-xs sm:text-sm font-bold text-white">$2,500,000.00</span>
                  </div>
                </div>
              </div>

              {/* View Limits Action Card */}
              <div 
                onClick={() => setActiveView('limits')}
                className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 cursor-pointer hover:bg-amber-950/30 transition-all group"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-amber-300">View Level Limits</h4>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      The above limits are the standard transaction limits for this level, but your specific limits may vary. To see the limits tailored to your account, click below
                    </p>
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1 pt-1 group-hover:translate-x-0.5 transition-transform">
                      <span>View Limits Here</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Back Button */}
            <Button
              onClick={() => setLocation('/me')}
              className="w-full h-12 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-sm shadow-md cursor-pointer transition-all"
            >
              Back
            </Button>
          </div>
        ) : (
          /* ================= ACCOUNT LIMITS VIEW (Image 1) ================= */
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Top Cream/Gold Account Info Card */}
            <div className="bg-[#ECD4A6] text-slate-900 rounded-3xl p-5 shadow-lg relative overflow-hidden">
              <div className="relative z-10 space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">Account Info</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black tracking-tight font-mono text-slate-950">
                    {accountNumber}
                  </span>
                  <button
                    onClick={() => handleCopy(accountNumber)}
                    className="p-1 rounded-md text-slate-700 hover:text-slate-950 hover:bg-black/5 transition-colors cursor-pointer"
                    title="Copy Account Number"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                <div className="inline-block px-3 py-1 rounded-full bg-white/70 text-slate-900 text-xs font-bold shadow-2xs">
                  {fullName}
                </div>
              </div>

              {/* Floating Gold Medal at Top-Right */}
              <div className="absolute right-4 top-4 flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-md flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-[#ECD4A6] flex flex-col items-center justify-center border-2 border-amber-600/60">
                    <span className="text-xl font-black text-amber-900 leading-none">3</span>
                    <span className="text-[8px] uppercase font-bold text-amber-800">Tier</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Daily Transaction Limit Card */}
            <div className="bg-[#0D182E] rounded-2xl border border-slate-800/90 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Daily Transaction Limit</span>
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-0.5 cursor-pointer">
                  <span>Edit</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Progress Slider Bar */}
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div className="bg-emerald-400 h-full w-[95%] rounded-full shadow-xs" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Min $0</span>
                <span>Max $5,000,000</span>
              </div>
            </div>

            {/* Level Benefit Table */}
            <div className="bg-[#0D182E] rounded-2xl border border-slate-800/90 p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Level Benefit</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-400 font-medium text-[11px]">
                      <th className="pb-2.5 font-semibold">Tier</th>
                      <th className="pb-2.5 font-semibold text-right">Max Daily Limit</th>
                      <th className="pb-2.5 font-semibold text-right">Max Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    <tr>
                      <td className="py-2.5 font-semibold text-slate-300">Tier 1</td>
                      <td className="py-2.5 text-right text-slate-300">$100,000</td>
                      <td className="py-2.5 text-right text-slate-300">$500,000</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 font-semibold text-slate-300">Tier 2</td>
                      <td className="py-2.5 text-right text-slate-300">$1,000,000</td>
                      <td className="py-2.5 text-right text-slate-300">$5,000,000</td>
                    </tr>
                    <tr className="text-amber-300 font-bold bg-amber-400/5">
                      <td className="py-2.5 flex items-center gap-1.5 font-sans">
                        <span>Tier 3</span>
                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/40 text-[9px] px-1 py-0">
                          Current
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right">$5,000,000</td>
                      <td className="py-2.5 text-right text-emerald-400 font-sans">Unlimited</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Return to Tier Overview Button */}
            <Button
              onClick={() => setActiveView('tier')}
              variant="outline"
              className="w-full h-11 bg-transparent hover:bg-slate-800/60 text-slate-200 border-slate-700 font-semibold rounded-xl text-xs cursor-pointer"
            >
              ← Back to Level 3 Overview
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
