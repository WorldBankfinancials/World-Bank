import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import {
  Gift,
  Share2,
  Copy,
  Check,
  Users,
  Award,
  DollarSign,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Clock
} from "lucide-react";

export default function ReferEarnPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const referralCode = "WEILIU-VIP";
  const referralLink = "https://banking.worldbank.com/join?ref=WEILIU-VIP";

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    toast({
      title: "Referral Code Copied",
      description: `Code ${referralCode} copied to clipboard.`
    });
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    toast({
      title: "Invitation Link Copied",
      description: "Direct registration link copied to clipboard."
    });
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Join World Bank Institutional Banking",
        text: `Use my VIP referral code ${referralCode} to get a $250.00 cash bonus upon Tier 3 account verification.`,
        url: referralLink,
      }).catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  const referralHistory = [
    {
      name: "Morgan Stanley Treasury Partner",
      date: "Oct 01, 2026",
      status: "Completed",
      reward: "+$250.00",
      tier: "Tier 3 Active"
    },
    {
      name: "Sovereign Asset Management Exec",
      date: "Sep 24, 2026",
      status: "Completed",
      reward: "+$250.00",
      tier: "Tier 3 Active"
    },
    {
      name: "Apex Global Holdings Desk",
      date: "Sep 15, 2026",
      status: "Completed",
      reward: "+$250.00",
      tier: "Tier 3 Active"
    },
    {
      name: "Pacific Horizon Capital Group",
      date: "Sep 08, 2026",
      status: "Completed",
      reward: "+$250.00",
      tier: "Tier 3 Active"
    },
    {
      name: "Beacon Crest Partners LP",
      date: "Yesterday",
      status: "Pending KYC",
      reward: "$250.00 Pending",
      tier: "Under Review"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-24 font-sans">
      <Header
        title="Refer & Earn"
        onBack={() => setLocation('/me')}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-5">
        
        {/* Hero Rewards Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white shadow-xl border border-slate-800/80 p-6 sm:p-7">
          <div className="absolute -right-16 -top-16 w-56 h-56 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Private VIP Referral Program</span>
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Invite Partners, <br />
                <span className="text-amber-300">Earn $250.00 Cash Bonus</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-lg leading-relaxed">
                Give your private partners access to institutional zero-trust banking. Both of you receive a $250.00 cash bonus when they complete Level 3 verification.
              </p>
            </div>

            {/* Metrics Trio */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-800">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                <span className="text-[10.5px] text-slate-400 block font-medium">Total Earned</span>
                <span className="text-base sm:text-lg font-black text-amber-300">$1,000.00</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                <span className="text-[10.5px] text-slate-400 block font-medium">Successful</span>
                <span className="text-base sm:text-lg font-black text-white">4 Partners</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                <span className="text-[10.5px] text-slate-400 block font-medium">In Review</span>
                <span className="text-base sm:text-lg font-black text-emerald-400">1 Pending</span>
              </div>
            </div>
          </div>
        </div>

        {/* Share Referral Code & Link Card */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-5 border-b border-gray-100 bg-gray-50/60">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Gift className="w-4 h-4 text-blue-600" />
              <span>Your Exclusive Invitation Credentials</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            {/* Code */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                VIP Referral Code
              </label>
              <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
                <span className="text-base sm:text-lg font-mono font-black text-gray-900 tracking-wider">
                  {referralCode}
                </span>
                <Button
                  onClick={handleCopyCode}
                  variant="outline"
                  size="sm"
                  className="bg-white hover:bg-gray-100 border-gray-300 text-gray-800 font-semibold gap-1.5 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? "Copied" : "Copy Code"}</span>
                </Button>
              </div>
            </div>

            {/* Link */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                Direct Registration Link
              </label>
              <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl gap-2">
                <span className="text-xs sm:text-sm font-mono text-gray-600 truncate flex-1">
                  {referralLink}
                </span>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Button
                    onClick={handleCopyLink}
                    variant="outline"
                    size="sm"
                    className="bg-white hover:bg-gray-100 border-gray-300 text-gray-800 font-semibold gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{copiedLink ? "Copied" : "Copy"}</span>
                  </Button>
                  <Button
                    onClick={handleShare}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How It Works (3 Steps) */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-5 border-b border-gray-100 bg-gray-50/60">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              <span>How To Earn Referral Rewards</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <h4 className="text-xs font-bold text-gray-900">Share Your VIP Code</h4>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Send your VIP code or direct link to qualified partners or colleagues.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <h4 className="text-xs font-bold text-gray-900">Partner Joins & Verifies</h4>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  They open an account and complete Tier 3 identity verification.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <h4 className="text-xs font-bold text-gray-900">Receive $250.00 Each</h4>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Both your accounts receive a $250.00 cash bonus instantly.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Referral Activity History */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-5 border-b border-gray-100 bg-gray-50/60 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Referral History</span>
            </CardTitle>
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
              Active Program
            </Badge>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-gray-100">
            {referralHistory.map((item, index) => (
              <div key={index} className="p-4 flex items-center justify-between hover:bg-gray-50/60 transition-colors">
                <div className="space-y-0.5">
                  <div className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                    <span>{item.name}</span>
                    {item.status === 'Completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                    )}
                  </div>
                  <div className="text-[11px] text-gray-500 font-mono">
                    {item.date} • {item.tier}
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs sm:text-sm font-black font-mono block ${
                    item.status === 'Completed' ? 'text-emerald-700' : 'text-amber-600'
                  }`}>
                    {item.reward}
                  </span>
                  <Badge 
                    variant="outline" 
                    className={`text-[9.5px] py-0 px-1.5 font-semibold ${
                      item.status === 'Completed' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {item.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
