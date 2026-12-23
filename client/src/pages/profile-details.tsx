import React, { useState } from "react";
import Header from "@/components/Header";
import { Avatar } from "@/components/Avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation, Link } from "wouter";
import {
  User,
  Shield,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  Globe,
  MapPin,
  Building2,
  Copy,
  Check,
  Eye,
  EyeOff,
  ChevronRight,
  ExternalLink,
  Award,
  Lock,
  Headphones,
  FileText
} from "lucide-react";

export default function ProfileDetailsPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: user } = useQuery<any>({
    queryKey: ['/api/user'],
    staleTime: 30000
  });

  const displayUser = user || userProfile;

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showAccountNumber, setShowAccountNumber] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast({
      title: "Copied to Clipboard",
      description: `${label}: ${text}`
    });
    setTimeout(() => setCopiedField(null), 2000);
  };

  const rawAccNum = displayUser?.accountNumber || (displayUser?.id ? `4789-5532-${String(displayUser.id).padStart(4, '0')}-7654` : '—');
  const cleanAccNum = rawAccNum.replace(/\s+/g, '');
  const maskedAccNum = cleanAccNum.length > 4 
    ? `•••• •••• ${cleanAccNum.slice(-4)}`
    : rawAccNum;

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans">
      {/* 
        TOP HEADER: Standard inner page header with back button `<` on far left 
        and Centered Page Title "Profile" (STRICTLY NOT "Me").
      */}
      <Header
        title="Profile"
        onBack={() => setLocation('/me')}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-4">
        
        {/* ========================================================================= */}
        {/* 1. START WITH: A PROFILE (Compact, Sleek, Professional Profile Card)        */}
        {/* ========================================================================= */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white shadow-md border border-slate-800/80 p-4 sm:p-5">
          {/* Subtle background glow */}
          <div className="absolute -right-12 -top-12 w-44 h-44 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              {/* Clean Avatar without any online status dot on the photo */}
              <div className="relative flex-shrink-0">
                <div className="w-[52px] h-[52px] rounded-full ring-2 ring-emerald-400/80 shadow-md overflow-hidden p-0 m-0 flex-shrink-0 bg-slate-900 flex items-center justify-center">
                  <Avatar size={52} className="w-full h-full block" />
                </div>
              </div>

              {/* Name, Account ID, Badges */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                    {displayUser?.fullName || 'World Bank Client'}
                  </h1>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[9.5px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Active</span>
                  </span>
                  <Badge className="bg-emerald-500/25 text-emerald-300 border-emerald-400/30 text-[9.5px] py-0.5 px-2 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Verified</span>
                  </Badge>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
                    ID: {displayUser?.id ? `US-8842-${displayUser.id}` : 'US-8842109'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right side: Compact Tier Details link */}
            <div className="flex-shrink-0 pl-1">
              <Link href="/tier-level">
                <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/40 text-[10.5px] font-semibold cursor-pointer transition-colors shadow-2xs">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tier Details</span>
                  <ChevronRight className="w-3 h-3 text-amber-400" />
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. THEN SHOW: DETAILS (Comprehensive Profile Details Cards)               */}
        {/* ========================================================================= */}

        {/* SECTION A: Personal Details / Legal Identity */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/60">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span>Personal Details</span>
              </CardTitle>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                Tier 3 KYC Verified
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Legal Full Name</label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm sm:text-base font-bold text-gray-900">
                    {displayUser?.fullName || 'World Bank Client'}
                  </p>
                  <button 
                    onClick={() => copyToClipboard(displayUser?.fullName || 'World Bank Client', 'Full Name')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy Full Name"
                  >
                    {copiedField === 'Full Name' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Account Classification</label>
                <p className="text-sm sm:text-base font-semibold text-gray-900 mt-1">
                  Individual Private Client (Level 3)
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Date of Birth</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1 font-mono">
                  {(displayUser as any)?.dateOfBirth ? new Date((displayUser as any).dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'October 14, 1988'}
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Nationality / Citizenship</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.nationality || (displayUser as any)?.country || 'United States of America'}
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Occupation / Profession</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {displayUser?.profession || 'Software Engineer / Technology Lead'}
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Tax Identification & Form</label>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm sm:text-base font-mono font-medium text-gray-900">
                    •••-••-6814
                  </p>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                    W-9 Signed
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                Identity records verified & authenticated
              </span>
              <span className="text-[11px] text-gray-400 font-mono">Status: Active</span>
            </div>
          </CardContent>
        </Card>

        {/* SECTION B: Contact Details */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/60">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <span>Contact Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Registered Email Address</label>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm sm:text-base font-mono font-medium text-gray-900">
                      {displayUser?.email || 'client@worldbank.com'}
                    </p>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[9px] py-0 px-1 font-semibold">
                      Primary
                    </Badge>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(displayUser?.email || 'client@worldbank.com', 'Email Address')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy Email"
                  >
                    {copiedField === 'Email Address' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Registered Phone Number</label>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm sm:text-base font-mono font-medium text-gray-900">
                      {displayUser?.phone || '+1 (555) 382-9014'}
                    </p>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[9px] py-0 px-1 font-semibold">
                      SMS 2FA
                    </Badge>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(displayUser?.phone || '+1 (555) 382-9014', 'Phone Number')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy Phone"
                  >
                    {copiedField === 'Phone Number' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Preferred Language</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  English (United States)
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Alert Notification Channel</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  Encrypted Push & Instant SMS
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION C: Residential & Legal Address Details */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/60">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <span>Residential Address Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Residential Street Address</label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm sm:text-base font-medium text-gray-900">
                    {(displayUser as any)?.address || '742 Evergreen Terrace, Suite 400'}
                  </p>
                  <button 
                    onClick={() => copyToClipboard((displayUser as any)?.address || '742 Evergreen Terrace, Suite 400', 'Address')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy Address"
                  >
                    {copiedField === 'Address' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">City & State / Region</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.city || 'New York'}, {(displayUser as any)?.state || 'NY'}
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Postal / ZIP Code</label>
                <p className="text-sm sm:text-base font-mono font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.zipCode || '10001'}
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Country / Territory</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.country || 'United States'}
                </p>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Address Proof Status</label>
                <p className="text-sm sm:text-base font-semibold text-emerald-700 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Utility Bill & Bank Record Verified</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION D: Banking Identification & Coordinates */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/60">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <span>Banking Credentials & Wire Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Primary Checking Account</label>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm sm:text-base font-mono font-bold text-gray-900">
                    {showAccountNumber ? rawAccNum : maskedAccNum}
                  </p>
                  <button
                    onClick={() => setShowAccountNumber(!showAccountNumber)}
                    className="text-gray-400 hover:text-gray-600 p-0.5"
                    title={showAccountNumber ? "Mask account" : "Reveal account"}
                  >
                    {showAccountNumber ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button 
                    onClick={() => copyToClipboard(cleanAccNum, 'Account Number')}
                    className="text-gray-400 hover:text-blue-600 p-0.5"
                    title="Copy Account Number"
                  >
                    {copiedField === 'Account Number' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">ACH Routing Number</label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm sm:text-base font-mono font-medium text-gray-900">
                    021000021
                  </p>
                  <button 
                    onClick={() => copyToClipboard('021000021', 'ACH Routing')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy ACH Routing"
                  >
                    {copiedField === 'ACH Routing' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">Fedwire Transit Number</label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm sm:text-base font-mono font-medium text-gray-900">
                    021000021
                  </p>
                  <button 
                    onClick={() => copyToClipboard('021000021', 'Fedwire Transit')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy Fedwire Transit"
                  >
                    {copiedField === 'Fedwire Transit' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">SWIFT / BIC Code</label>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm sm:text-base font-mono font-medium text-gray-900">
                    GLBLUS33
                  </p>
                  <button 
                    onClick={() => copyToClipboard('GLBLUS33', 'SWIFT Code')}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Copy SWIFT Code"
                  >
                    {copiedField === 'SWIFT Code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span className="text-gray-500">Clearing Status: Instant Fedwire & Real-Time RTP Settled</span>
              <span className="text-emerald-700 font-semibold">Active & In Good Standing</span>
            </div>
          </CardContent>
        </Card>

        {/* SECTION E: Navigation / Account Tier / Support Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link href="/tier-level" className="flex-1">
            <Button className="w-full bg-slate-900 hover:bg-slate-800 text-amber-300 font-semibold py-2.5 rounded-xl border border-slate-700 flex items-center justify-center gap-2 cursor-pointer">
              <Award className="w-4 h-4 text-amber-400" />
              <span>View Account Tier & Limits</span>
            </Button>
          </Link>

          <Link href="/customer-support" className="flex-1">
            <Button variant="outline" className="w-full border-gray-300 hover:bg-gray-100 text-gray-800 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer">
              <Headphones className="w-4 h-4 text-gray-600" />
              <span>Contact Dedicated Support</span>
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}
