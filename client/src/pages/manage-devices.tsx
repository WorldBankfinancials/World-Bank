import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  Smartphone, 
  Laptop, 
  Tablet, 
  ShieldCheck, 
  LogOut, 
  Trash2, 
  ChevronLeft, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Globe, 
  KeyRound, 
  AlertTriangle,
  RefreshCw
} from "lucide-react";

interface DeviceSession {
  id: number;
  name: string;
  category: "mobile" | "desktop" | "tablet";
  type: string;
  os: string;
  browser: string;
  location: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
  trustedSince: string;
}

export default function ManageDevicesPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [devices, setDevices] = useState<DeviceSession[]>([
    {
      id: 1,
      name: "Apple iPhone 15 Pro",
      category: "mobile",
      type: "Mobile App • Verified Hardware",
      os: "iOS 18.2",
      browser: "World Bank Mobile App",
      location: "New York, USA",
      ip: "192.88.99.12",
      lastActive: "Active Now",
      isCurrent: true,
      trustedSince: "Sep 15, 2025"
    },
    {
      id: 2,
      name: "MacBook Pro 16-inch M3",
      category: "desktop",
      type: "Safari 18.1 • macOS Sonoma",
      os: "macOS 15.1",
      browser: "Safari 18.1 (TLS 1.3)",
      location: "New York, USA",
      ip: "192.88.99.14",
      lastActive: "Today, 08:15 AM",
      isCurrent: false,
      trustedSince: "Aug 10, 2025"
    },
    {
      id: 3,
      name: "iPad Pro 12.9 M2",
      category: "tablet",
      type: "World Bank iPad App • Biometrics",
      os: "iPadOS 18.1",
      browser: "Institutional Banking App",
      location: "New York, USA",
      ip: "192.88.99.20",
      lastActive: "Oct 2, 2026",
      isCurrent: false,
      trustedSince: "Jul 22, 2025"
    }
  ]);

  const [requireBiometricOnNewDevice, setRequireBiometricOnNewDevice] = useState(true);
  const [sessionAutoExpiry, setSessionAutoExpiry] = useState(true);

  const handleRevoke = (id: number, name: string) => {
    setDevices(prev => prev.filter(d => d.id !== id));
    toast({
      title: "Device Session Revoked",
      description: `${name} has been signed out and disconnected.`
    });
  };

  const handleSignOutAllOther = () => {
    setDevices(prev => prev.filter(d => d.isCurrent));
    toast({
      title: "All Other Devices Terminated",
      description: "Signed out of all remote sessions successfully."
    });
  };

  const getDeviceIcon = (category: string) => {
    switch (category) {
      case "desktop":
        return <Laptop className="w-5 h-5" />;
      case "tablet":
        return <Tablet className="w-5 h-5" />;
      default:
        return <Smartphone className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Manage Devices" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-5">
        
        {/* Navigation Breadcrumb / Back Action */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setLocation("/login-settings")}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer py-1 px-2 -ml-2 rounded-lg hover:bg-slate-100"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Login Settings</span>
          </button>
          
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
            {devices.length} Authorized Devices
          </Badge>
        </div>

        {/* Security Info Card */}
        <div className="bg-gradient-to-br from-[#0B192C] to-slate-800 text-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-700">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 border border-blue-400/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Trusted Banking Hardware
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                These devices have cryptographic tokens granting access to your World Bank account. You can revoke any unrecognized device immediately.
              </p>
            </div>
          </div>
        </div>

        {/* Active Devices List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Active Sessions ({devices.length})
            </h3>
            {devices.some(d => !d.isCurrent) && (
              <button
                type="button"
                onClick={handleSignOutAllOther}
                className="text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out All Other Devices</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {devices.map((device) => (
              <Card 
                key={device.id} 
                className={`border bg-white rounded-2xl overflow-hidden transition-all shadow-2xs ${
                  device.isCurrent ? 'border-emerald-200 ring-1 ring-emerald-100' : 'border-gray-200/90'
                }`}
              >
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    
                    {/* Device Icon + Info */}
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        device.isCurrent ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {getDeviceIcon(device.category)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-gray-900 truncate">
                            {device.name}
                          </h4>
                          {device.isCurrent ? (
                            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] py-0 px-2 font-semibold">
                              This Device (Current)
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 text-[10px] py-0 px-2">
                              Authorized
                            </Badge>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 mt-0.5">
                          {device.browser} • {device.os}
                        </p>

                        {/* Meta info tags */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-4 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span>{device.location} ({device.ip})</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span>
                              {device.isCurrent ? (
                                <strong className="text-emerald-600 font-semibold">Active Now</strong>
                              ) : (
                                `Last active: ${device.lastActive}`
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                            <span>Trusted since {device.trustedSince}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex-shrink-0 self-center sm:self-start">
                      {device.isCurrent ? (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200/60">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Active</span>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRevoke(device.id, device.name)}
                          className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 h-8 px-3 rounded-xl cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </Button>
                      )}
                    </div>

                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Device Security Preferences */}
        <div className="space-y-2 pt-2">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Device Security Preferences
          </h3>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
            
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="pr-4">
                <div className="text-sm font-bold text-gray-900">
                  Biometric Verification on New Devices
                </div>
                <div className="text-xs text-gray-500">
                  Require Face ID or Touch ID when authorizing a new phone or laptop
                </div>
              </div>
              <Switch
                checked={requireBiometricOnNewDevice}
                onCheckedChange={(val) => {
                  setRequireBiometricOnNewDevice(val);
                  toast({
                    title: val ? "Biometric Requirement Enabled" : "Requirement Disabled",
                    description: val ? "New devices will require biometric authentication." : "Standard verification applied."
                  });
                }}
              />
            </div>

            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="pr-4">
                <div className="text-sm font-bold text-gray-900">
                  Automatic Session Rotation
                </div>
                <div className="text-xs text-gray-500">
                  Automatically invalidate dormant device tokens after 30 days of inactivity
                </div>
              </div>
              <Switch
                checked={sessionAutoExpiry}
                onCheckedChange={(val) => {
                  setSessionAutoExpiry(val);
                  toast({
                    title: val ? "Session Rotation Active" : "Session Rotation Disabled",
                    description: val ? "Dormant device sessions will expire automatically." : "Device sessions remain valid indefinitely."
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
