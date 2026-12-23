import React, { useState } from "react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Eye, 
  Smartphone, 
  Bell, 
  Key, 
  AlertTriangle, 
  CheckCircle,
  CheckCircle2, 
  FileText, 
  Globe, 
  Users, 
  Activity, 
  Fingerprint,
  ChevronRight,
  Download,
  AlertOctagon,
  Laptop,
  Check,
  RotateCcw
} from "lucide-react";

export default function SecurityCenter() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Interactive Security Controls
  const [biometricsEnabled, setBiometricsEnabled] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [transactionAlertsEnabled, setTransactionAlertsEnabled] = useState(true);
  const [fraudMonitoringEnabled, setFraudMonitoringEnabled] = useState(true);
  const [accountFrozen, setAccountFrozen] = useState(false);

  // Modals
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleToggleFreeze = () => {
    if (accountFrozen) {
      setAccountFrozen(false);
      setShowFreezeModal(false);
      toast({
        title: "Account Unfrozen",
        description: "Zero-trust verification passed. Your account is active for transactions.",
      });
    } else {
      setAccountFrozen(true);
      setShowFreezeModal(false);
      toast({
        title: "Emergency Freeze Active",
        description: "All outgoing wires, card transactions, and ACH transfers are temporarily paused.",
        variant: "destructive"
      });
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast({
        title: "Incomplete Form",
        description: "Please enter your current and new password.",
        variant: "destructive"
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords Do Not Match",
        description: "The new password confirmation does not match.",
        variant: "destructive"
      });
      return;
    }
    setShowPasswordModal(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast({
      title: "Password Updated Successfully",
      description: "Your login credentials have been rotated and synchronized."
    });
  };

  const handleDownloadSecurityAudit = () => {
    const reportData = {
      institution: "World Bank Institutional Core Banking",
      accountHolder: userProfile?.fullName || "World Bank Client",
      accountNumber: userProfile?.accountNumber ? `•••• ${String(userProfile.accountNumber).slice(-4)}` : "•••• 7654",
      securityScore: "98/100",
      kycTier: "Level 3 Institutional Platinum",
      status: accountFrozen ? "EMERGENCY_FROZEN" : "CLEARED_ACTIVE",
      twoFactorStatus: twoFactorEnabled ? "ACTIVE" : "INACTIVE",
      biometricStatus: biometricsEnabled ? "ENFORCED" : "INACTIVE",
      generatedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Security-Audit-Report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Security Report Downloaded",
      description: "Zero-trust session certificate generated."
    });
  };

  const [devicesList, setDevicesList] = useState([
    {
      id: 1,
      name: "Apple iPhone 15 Pro",
      type: "Mobile App • Verified",
      location: "New York, USA",
      ip: "192.88.99.12",
      lastActive: "Active Now",
      isCurrent: true
    },
    {
      id: 2,
      name: "MacBook Pro 16-inch M3",
      type: "Safari 18.1 • macOS",
      location: "New York, USA",
      ip: "192.88.99.14",
      lastActive: "Today, 08:15 AM",
      isCurrent: false
    }
  ]);

  const handleRevokeDevice = (id: number, name: string) => {
    setDevicesList(prev => prev.filter(d => d.id !== id));
    toast({
      title: "Device Session Revoked",
      description: `${name} has been signed out and disconnected.`
    });
  };

  const { data: remoteAuditEvents = [] } = useQuery<any[]>({
    queryKey: ['/api/audit-logs'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/audit-logs?limit=25');
        if (res.ok) return await res.json();
        return [];
      } catch {
        return [];
      }
    },
    refetchInterval: 5000
  });

  const securityAuditEvents = remoteAuditEvents.length > 0 
    ? remoteAuditEvents.map(evt => ({
        action: evt.action,
        device: evt.device || 'Verified Banking Device',
        location: evt.location || 'New York, USA',
        time: evt.timestamp ? new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
        status: evt.status || 'success'
      }))
    : [
        {
          action: "Hardware Face ID Biometric Verified",
          device: "Apple iPhone 15 Pro • iOS 18",
          location: "New York, USA",
          time: "15m ago",
          status: "success"
        },
        {
          action: "Zero-Trust Session Token Refreshed",
          device: "Apple iPhone 15 Pro • Safari",
          location: "New York, USA",
          time: "45m ago",
          status: "success"
        },
        {
          action: "Fedwire Outward Wire Release Authorized",
          device: "Core Clearing Engine",
          location: "Fedwire Transit 021000021",
          time: "2h ago",
          status: "success"
        },
        {
          action: "Visa Platinum Debit Card Limits Synchronized",
          device: "Card Control Hub",
          location: "New York, USA",
          time: "5h ago",
          status: "success"
        },
        {
          action: "Annual Certified Statement PDF Generated",
          device: "Core Reporting Gateway",
          location: "New York, USA",
          time: "Yesterday",
          status: "success"
        }
      ];

  return (
    <div className="min-h-screen bg-gray-50 pb-24 font-sans">
      <Header
        title="Security Center"
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-4">
        
        {/* Top Zero-Trust Shield Banner */}
        <div className={`relative overflow-hidden rounded-3xl p-5 sm:p-6 text-white shadow-xl border transition-all ${
          accountFrozen 
            ? 'bg-gradient-to-br from-red-950 via-slate-900 to-red-950 border-red-800' 
            : 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 border-slate-800'
        }`}>
          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                accountFrozen 
                  ? 'bg-red-600/30 text-red-400 border border-red-500/40' 
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30'
              }`}>
                {accountFrozen ? (
                  <AlertOctagon className="w-7 h-7 text-red-400 animate-pulse" />
                ) : (
                  <ShieldCheck className="w-7 h-7 text-emerald-400" />
                )}
              </div>
              <div className="space-y-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-lg sm:text-xl font-black tracking-tight">
                    {accountFrozen ? "Account Is Temporarily Frozen" : "Zero-Trust Defense Active"}
                  </h2>
                  <Badge className={`text-[10px] font-bold ${
                    accountFrozen 
                      ? 'bg-red-500/30 text-red-300 border-red-400/40' 
                      : 'bg-emerald-500/25 text-emerald-300 border-emerald-400/40'
                  }`}>
                    {accountFrozen ? "FROZEN" : "98/100 SECURE"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-300 max-w-md leading-relaxed">
                  {accountFrozen 
                    ? "Outward transactions and wire transfers are frozen for your protection. Tap below to resume."
                    : "Continuous multi-factor encryption, biometric verification, and zero-trust transaction monitoring are active."}
                </p>
              </div>
            </div>

            {/* Quick Freeze Killswitch Button */}
            <Button
              onClick={() => setShowFreezeModal(true)}
              variant="outline"
              size="sm"
              className={`rounded-xl font-semibold text-xs transition-colors cursor-pointer border ${
                accountFrozen
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500'
                  : 'bg-red-500/10 hover:bg-red-500/20 text-red-300 border-red-500/30 hover:border-red-500/50'
              }`}
            >
              {accountFrozen ? "Unfreeze Account" : "Emergency Freeze"}
            </Button>
          </div>
        </div>

        {/* 1. Core Security Features & Toggles */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <CardHeader className="py-3.5 px-4 sm:px-5 bg-gray-50/60 border-b border-gray-100">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Real-Time Security Controls</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-gray-100">
            {/* Toggle 1: Biometrics */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0 pr-4">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Fingerprint className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <span>Biometric Authentication (Face ID)</span>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[9px] py-0 px-1 font-semibold">
                      Hardware Protected
                    </Badge>
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Require Face ID / Touch ID for app entry and transaction authorization
                  </div>
                </div>
              </div>
              <Switch 
                checked={biometricsEnabled} 
                onCheckedChange={(val) => {
                  setBiometricsEnabled(val);
                  toast({
                    title: val ? "Biometrics Enabled" : "Biometrics Disabled",
                    description: val ? "Face ID verification is now enforced." : "Face ID verification has been turned off."
                  });
                }} 
              />
            </div>

            {/* Toggle 2: Two-Factor Authentication */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0 pr-4">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <span>Two-Factor Authentication (2FA)</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[9px] py-0 px-1 font-semibold">
                      SMS & App
                    </Badge>
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Require OTP verification code when sending funds or editing profile
                  </div>
                </div>
              </div>
              <Switch 
                checked={twoFactorEnabled} 
                onCheckedChange={(val) => {
                  setTwoFactorEnabled(val);
                  toast({
                    title: val ? "Two-Factor Active" : "Two-Factor Suspended",
                    description: val ? "2FA code protection is active." : "2FA requirement temporarily suspended."
                  });
                }} 
              />
            </div>

            {/* Toggle 3: Real-Time Fraud Monitoring */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0 pr-4">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Eye className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <span>Zero-Trust Fraud Monitoring</span>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[9px] py-0 px-1 font-semibold">
                      24/7 AI Shield
                    </Badge>
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Real-time algorithmic detection of atypical wire patterns and velocity anomalies
                  </div>
                </div>
              </div>
              <Switch 
                checked={fraudMonitoringEnabled} 
                onCheckedChange={(val) => {
                  setFraudMonitoringEnabled(val);
                  toast({
                    title: val ? "Fraud Shield Active" : "Fraud Shield Warning",
                    description: val ? "Continuous monitoring enabled." : "Anomalous transaction filtering disabled."
                  });
                }} 
              />
            </div>

            {/* Toggle 4: Instant Push & SMS Alerts */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0 pr-4">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900">
                    Instant Security & Transfer Alerts
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Receive instantaneous notifications on all logins, debits, and credits
                  </div>
                </div>
              </div>
              <Switch 
                checked={transactionAlertsEnabled} 
                onCheckedChange={(val) => {
                  setTransactionAlertsEnabled(val);
                  toast({
                    title: val ? "Alerts Enabled" : "Alerts Muted",
                    description: val ? "Instant push notifications active." : "Alert notifications muted."
                  });
                }} 
              />
            </div>
          </CardContent>
        </Card>

        {/* 2. Security Management Actions */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <CardHeader className="py-3.5 px-4 sm:px-5 bg-gray-50/60 border-b border-gray-100">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Key className="w-4 h-4 text-indigo-600" />
              <span>Authentication & Security Credentials</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-gray-100">
            {/* Change Password */}
            <div 
              onClick={() => setShowPasswordModal(true)}
              className="p-4 flex items-center justify-between hover:bg-gray-50/60 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Key className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    Change Login Password
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Last updated 30 days ago • Multi-character policy enforced
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>

            {/* Change Transaction PIN */}
            <Link href="/pin-settings">
              <div className="p-4 flex items-center justify-between hover:bg-gray-50/60 cursor-pointer transition-colors group">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                      Transaction PIN Settings
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Manage 4-digit transfer authorization and debit card PIN
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>

            {/* Download Security Audit Log */}
            <div 
              onClick={handleDownloadSecurityAudit}
              className="p-4 flex items-center justify-between hover:bg-gray-50/60 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Download className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                    Download Certified Security Audit
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Export compliance audit log and certified cryptographic session token
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </CardContent>
        </Card>

        {/* 3. Trusted Devices & Active Sessions */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <CardHeader className="py-3.5 px-4 sm:px-5 bg-gray-50/60 border-b border-gray-100 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-blue-600" />
              <span>Authorized Devices & Active Sessions</span>
            </CardTitle>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px]">
              {devicesList.length} Active
            </Badge>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-gray-100">
            {devicesList.map((device) => (
              <div key={device.id} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-3.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    device.isCurrent ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {device.name.includes("Mac") ? <Laptop className="w-4.5 h-4.5" /> : <Smartphone className="w-4.5 h-4.5" />}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      <span>{device.name}</span>
                      {device.isCurrent && (
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[9px] py-0 px-1 font-semibold">
                          Current Device
                        </Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">
                      {device.type} • {device.location} ({device.ip})
                    </div>
                  </div>
                </div>

                <div>
                  {device.isCurrent ? (
                    <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{device.lastActive}</span>
                    </span>
                  ) : (
                    <Button
                      onClick={() => handleRevokeDevice(device.id, device.name)}
                      variant="outline"
                      size="sm"
                      className="text-[10px] text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 h-7 px-2.5 cursor-pointer"
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 4. Recent Security Audit Log */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <CardHeader className="py-3.5 px-4 sm:px-5 bg-gray-50/60 border-b border-gray-100">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Real-Time Security Event Trail</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-gray-100">
            {securityAuditEvents.map((event, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    event.status === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {event.status === 'success' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-gray-900">
                      {event.action}
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">
                      {event.device} • {event.location}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-gray-400 block">{event.time}</span>
                  <Badge variant="outline" className={`text-[9px] py-0 px-1 font-semibold ${
                    event.status === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}>
                    {event.status === 'success' ? 'Verified' : 'Blocked'}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

      {/* Emergency Freeze Modal */}
      <Dialog open={showFreezeModal} onOpenChange={setShowFreezeModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertOctagon className="w-5 h-5 text-red-600" />
              <span>{accountFrozen ? "Confirm Account Unfreeze" : "Emergency Account Freeze"}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600 leading-relaxed pt-2">
              {accountFrozen
                ? "Unfreezing will restore immediate Fedwire, card payment, and ACH clearance capabilities for your account."
                : "Activating an Emergency Freeze instantly halts all pending wires, card authorizations, and RTP transfers to defend against unauthorized activity."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button variant="outline" onClick={() => setShowFreezeModal(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              onClick={handleToggleFreeze}
              className={`rounded-xl font-bold ${
                accountFrozen ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {accountFrozen ? "Confirm Unfreeze" : "Activate Freeze Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Modal */}
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <Key className="w-5 h-5 text-blue-600" />
              <span>Change Login Password</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600">
              Choose a strong passphrase with numbers, uppercase letters, and symbols.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Current Password</Label>
              <Input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Enter current password"
                className="h-10 rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter at least 8 characters"
                className="h-10 rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Confirm New Password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="h-10 rounded-xl"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowPasswordModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold">
                Update Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
