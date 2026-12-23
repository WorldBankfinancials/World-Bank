import { useState } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { User, MapPin, Shield, Check, Mail, Phone, Calendar, Briefcase, Globe, ArrowLeft, Headphones } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { CustomerData } from "@/types";
import LiveChat from "@/components/LiveChat";

export default function ProfileSettings() {
  const { t } = useLanguage();
  const [showLiveChat, setShowLiveChat] = useState(false);

  const { data: user, isLoading } = useQuery<CustomerData>({
    queryKey: ['/api/user'],
  });
  const displayUser: CustomerData = user || { id: '' };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header user={(displayUser as any) || undefined} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-5">
        {/* Subtitle (Page title "Profile" and back button are in the top header) */}
        <div>
          <p className="text-xs text-gray-500">
            Your legal identity, contact channels, and registered residential address
          </p>
        </div>

        {/* 1. Profile Information */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Profile Information</span>
              </CardTitle>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                Tier 3 Verified
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Legal Full Name</label>
                <p className="text-sm sm:text-base font-bold text-gray-900 mt-1">
                  {displayUser?.fullName || 'World Bank Client'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Registered Email Address</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1 font-mono">
                  {displayUser?.email || 'client@worldbank.com'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Phone Number</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1 font-mono">
                  {displayUser?.phone || '+1 (555) 382-9014'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Date of Birth</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1 font-mono">
                  {(displayUser as any)?.dateOfBirth ? new Date((displayUser as any).dateOfBirth).toLocaleDateString() : 'October 14, 1988'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Occupation / Profession</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {displayUser?.profession || 'Software Engineer'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Nationality / Citizenship</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.nationality || (displayUser as any)?.country || 'United States'}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Verified Legal Record
              </span>
              <span className="text-[11px] text-gray-400">KYC Clearance: Tier 3 Institutional</span>
            </div>
          </CardContent>
        </Card>

        {/* 2. Address Information */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>Address Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Residential Street Address</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.address || '742 Montgomery Street, Suite 1800'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">City</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.city || 'San Francisco'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">State / Region</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.state || 'California'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Postal / Zip Code</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1 font-mono">
                  {(displayUser as any)?.postalCode || '94111'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Country</label>
                <p className="text-sm sm:text-base font-medium text-gray-900 mt-1">
                  {(displayUser as any)?.country || 'United States'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Priority Customer Support Notice */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm sm:text-base font-bold text-gray-900">
                Need to update official verified records?
              </h4>
              <p className="text-xs text-gray-500 max-w-xl">
                For legal compliance and fraud protection, changes to your legal name, tax identification, or registered residency require document submission through the Verification Center.
              </p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Link href="/verification">
                <Button variant="outline" className="text-xs font-semibold rounded-xl cursor-pointer">
                  Verification Center
                </Button>
              </Link>
              <Link href="/live-chat">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
