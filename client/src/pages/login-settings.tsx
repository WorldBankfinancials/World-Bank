import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  Lock, 
  Key, 
  HelpCircle, 
  Clock, 
  Grid, 
  Fingerprint, 
  ChevronRight, 
  Check, 
  Eye, 
  EyeOff, 
  ShieldCheck,
  Smartphone,
  Laptop,
  Trash2,
  LogOut,
  RotateCcw
} from "lucide-react";

export default function LoginSettingsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Password Modals
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  // Forgot Password flow
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotStep, setForgotStep] = useState<"request" | "reset">("request");
  const [recoveredPass, setRecoveredPass] = useState("");

  // Auto-logout Setting
  const [autoLogoutDuration, setAutoLogoutDuration] = useState<string>(() => {
    return localStorage.getItem("app_auto_logout") || "15m";
  });

  // Pattern Lock
  const [loginWithPattern, setLoginWithPattern] = useState<boolean>(() => {
    return localStorage.getItem("pattern_login_enabled") === "true";
  });
  const [showPatternTrack, setShowPatternTrack] = useState<boolean>(() => {
    return localStorage.getItem("pattern_track_visible") !== "false";
  });
  const [showPatternModal, setShowPatternModal] = useState(false);
  const [selectedPatternDots, setSelectedPatternDots] = useState<number[]>([]);
  const [savedPattern, setSavedPattern] = useState<number[]>([1, 2, 5, 8]);

  // Biometrics
  const [loginWithFaceId, setLoginWithFaceId] = useState<boolean>(() => {
    return localStorage.getItem("face_id_login_enabled") !== "false";
  });

  // Manage Devices State
  const [devicesList, setDevicesList] = useState([
    {
      id: 1,
      name: "Apple iPhone 15 Pro",
      type: "Mobile App • Verified Hardware",
      location: "New York, USA",
      ip: "192.88.99.12",
      lastActive: "Active Now",
      isCurrent: true
    },
    {
      id: 2,
      name: "MacBook Pro 16-inch M3",
      type: "Safari 18.1 • macOS Sonoma",
      location: "New York, USA",
      ip: "192.88.99.14",
      lastActive: "Today, 08:15 AM",
      isCurrent: false
    },
    {
      id: 3,
      name: "iPad Pro 12.9 M2",
      type: "World Bank iPad App • Biometrics",
      location: "New York, USA",
      ip: "192.88.99.20",
      lastActive: "Oct 2, 2026",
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

  const handleSignOutOtherDevices = () => {
    setDevicesList(prev => prev.filter(d => d.isCurrent));
    toast({
      title: "All Other Devices Signed Out",
      description: "Active sessions on all other devices have been terminated."
    });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast({
        title: "Required Fields Missing",
        description: "Please fill in current and new password.",
        variant: "destructive"
      });
      return;
    }
    if (newPassword.length < 8) {
      toast({
        title: "Password Too Weak",
        description: "Password must be at least 8 characters long.",
        variant: "destructive"
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords Do Not Match",
        description: "New password and confirmation must match.",
        variant: "destructive"
      });
      return;
    }
    setShowChangePasswordModal(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast({
      title: "Password Updated Successfully",
      description: "Your login credentials have been rotated and synchronized."
    });
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotStep === "request") {
      setForgotStep("reset");
      toast({
        title: "Verification Code Sent",
        description: `Recovery code dispatched to ${forgotEmail}.`
      });
    } else {
      setShowForgotPasswordModal(false);
      setForgotStep("request");
      setForgotOtp("");
      setRecoveredPass("");
      toast({
        title: "Password Reset Completed",
        description: "You can now log in with your new credentials."
      });
    }
  };

  const handleSelectAutoLogout = (duration: string) => {
    setAutoLogoutDuration(duration);
    localStorage.setItem("app_auto_logout", duration);
    toast({
      title: "Auto-Logout Updated",
      description: `Session will securely time out after ${
        duration === "5m" ? "5 minutes" : duration === "15m" ? "15 minutes" : duration === "30m" ? "30 minutes" : "1 hour"
      } of inactivity.`
    });
  };

  const handleDotClick = (dotIndex: number) => {
    if (!selectedPatternDots.includes(dotIndex)) {
      setSelectedPatternDots(prev => [...prev, dotIndex]);
    }
  };

  const handleSavePattern = () => {
    if (selectedPatternDots.length < 4) {
      toast({
        title: "Pattern Too Short",
        description: "Please connect at least 4 dots to form a secure pattern.",
        variant: "destructive"
      });
      return;
    }
    setSavedPattern(selectedPatternDots);
    setLoginWithPattern(true);
    localStorage.setItem("pattern_login_enabled", "true");
    localStorage.setItem("saved_pattern", JSON.stringify(selectedPatternDots));
    setShowPatternModal(false);
    toast({
      title: "Pattern Lock Saved",
      description: "Your gesture pattern has been configured successfully."
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Login Settings" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">

        {/* ================= SECTION 1: PASSWORD ================= */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Password
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
            {/* Change Password */}
            <div 
              onClick={() => setShowChangePasswordModal(true)}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    Change Password
                  </div>
                  <div className="text-xs text-gray-500">
                    Update your account password with zero-trust validation
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>

            {/* Forgot Password */}
            <div 
              onClick={() => {
                setForgotStep("request");
                setShowForgotPasswordModal(true);
              }}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    Forgot Password
                  </div>
                  <div className="text-xs text-gray-500">
                    Initiate secure password recovery via registered channel
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Card>
        </div>

        {/* ================= SECTION 2: AUTO-LOGOUT SETTING ================= */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Auto-logout Setting
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Inactivity Timeout
                </div>
                <div className="text-xs text-gray-500">
                  Automatically lock the banking workspace when inactive
                </div>
              </div>
            </div>

            {/* Duration Pills */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {[
                { label: "5 Min", val: "5m" },
                { label: "15 Min", val: "15m" },
                { label: "30 Min", val: "30m" },
                { label: "1 Hour", val: "1h" },
              ].map(opt => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => handleSelectAutoLogout(opt.val)}
                  className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    autoLogoutDuration === opt.val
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

        {/* ================= SECTION 3: PATTERN LOCK ================= */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Pattern Lock
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
            {/* Login with Pattern */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Grid className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    Login with Pattern
                  </div>
                  <div className="text-xs text-gray-500">
                    Quickly unlock account using a custom touch gesture
                  </div>
                </div>
              </div>
              <Switch 
                checked={loginWithPattern} 
                onCheckedChange={(val) => {
                  setLoginWithPattern(val);
                  localStorage.setItem("pattern_login_enabled", String(val));
                  if (val && savedPattern.length < 4) {
                    setShowPatternModal(true);
                  } else {
                    toast({
                      title: val ? "Pattern Login Activated" : "Pattern Login Disabled",
                      description: val ? "You can sign in with gesture pattern." : "Standard password authentication enforced."
                    });
                  }
                }} 
              />
            </div>

            {/* Show Pattern Track */}
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">
                    Show Pattern Track
                  </div>
                  <div className="text-xs text-gray-500">
                    Display visible gesture path line when drawing pattern
                  </div>
                </div>
              </div>
              <Switch 
                checked={showPatternTrack} 
                onCheckedChange={(val) => {
                  setShowPatternTrack(val);
                  localStorage.setItem("pattern_track_visible", String(val));
                  toast({
                    title: val ? "Track Visible" : "Track Hidden",
                    description: val ? "Gesture lines will show during entry." : "Gesture path is concealed for privacy."
                  });
                }} 
              />
            </div>

            {/* Change Pattern > */}
            <div 
              onClick={() => {
                setSelectedPatternDots([]);
                setShowPatternModal(true);
              }}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-teal-600 transition-colors">
                    Change Pattern
                  </div>
                  <div className="text-xs text-gray-500">
                    Re-draw and calibrate your 9-point security pattern
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Card>
        </div>

        {/* ================= SECTION 4: BIOMETRICS ================= */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Biometrics
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <span>Log in with Face ID</span>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-[10px] font-semibold py-0">
                      Biometric Enclave
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500">
                    Seamless facial recognition sign-in via device biometric hardware
                  </div>
                </div>
              </div>
              <Switch 
                checked={loginWithFaceId} 
                onCheckedChange={(val) => {
                  setLoginWithFaceId(val);
                  localStorage.setItem("face_id_login_enabled", String(val));
                  toast({
                    title: val ? "Face ID Login Active" : "Face ID Login Disabled",
                    description: val ? "Biometric authentication will be used on sign-in." : "Password sign-in required."
                  });
                }} 
              />
            </div>
          </Card>
        </div>

        {/* ================= SECTION 5: MANAGE DEVICES ================= */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Device Management
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
            <div 
              onClick={() => setLocation("/manage-devices")}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                    <span>Manage Devices</span>
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 font-semibold py-0">
                      3 Authorized
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500">
                    Review active sessions, hardware security tokens, and terminate remote access
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Card>
        </div>

      </div>

      {/* Change Password Modal */}
      <Dialog open={showChangePasswordModal} onOpenChange={setShowChangePasswordModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <Key className="w-5 h-5 text-blue-600" />
              <span>Change Login Password</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600">
              Choose a strong, complex passphrase containing uppercase letters, digits, and symbols.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Current Password</Label>
              <div className="relative">
                <Input
                  type={showCurrentPass ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="h-10 pr-10 rounded-xl"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">New Password</Label>
              <div className="relative">
                <Input
                  type={showNewPass ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="h-10 pr-10 rounded-xl"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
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
              <Button type="button" variant="outline" onClick={() => setShowChangePasswordModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold">
                Update Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Forgot Password Modal */}
      <Dialog open={showForgotPasswordModal} onOpenChange={setShowForgotPasswordModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <HelpCircle className="w-5 h-5 text-indigo-600" />
              <span>Recover Account Password</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600">
              {forgotStep === "request"
                ? "Confirm your verified identity to receive a 2FA cryptographic reset authorization code."
                : "Enter code sent to your registered contact channel and set a new password."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 pt-2">
            {forgotStep === "request" ? (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">Registered Email Channel</Label>
                <Input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="h-10 rounded-xl"
                  required
                />
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">Security Verification Code</Label>
                  <Input
                    type="text"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="884210"
                    className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">New Password</Label>
                  <Input
                    type="password"
                    value={recoveredPass}
                    onChange={(e) => setRecoveredPass(e.target.value)}
                    placeholder="Enter at least 8 characters"
                    className="h-10 rounded-xl"
                    required
                  />
                </div>
              </>
            )}
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForgotPasswordModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">
                {forgotStep === "request" ? "Send Reset Code" : "Confirm Reset"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Pattern Gesture Pad Modal */}
      <Dialog open={showPatternModal} onOpenChange={setShowPatternModal}>
        <DialogContent className="max-w-xs bg-white rounded-3xl p-6 text-center">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-gray-900 text-center">
              Draw Pattern Lock
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-500 text-center">
              Connect at least 4 dots in sequence to create your unlock gesture
            </DialogDescription>
          </DialogHeader>

          {/* Interactive 3x3 Grid */}
          <div className="py-6 flex flex-col items-center justify-center">
            <div className="grid grid-cols-3 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((dot) => {
                const isSelected = selectedPatternDots.includes(dot);
                const order = selectedPatternDots.indexOf(dot) + 1;
                return (
                  <button
                    key={dot}
                    type="button"
                    onClick={() => handleDotClick(dot)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer font-bold text-xs ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-md scale-110 ring-4 ring-blue-100'
                        : 'bg-white border-2 border-slate-300 text-slate-400 hover:border-blue-400'
                    }`}
                  >
                    {isSelected ? order : ''}
                  </button>
                );
              })}
            </div>
            
            <p className="text-[11px] text-gray-400 pt-3">
              {selectedPatternDots.length === 0 
                ? "Tap dots to begin drawing" 
                : `Connected ${selectedPatternDots.length} dots`}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedPatternDots([])}
              className="flex-1 rounded-xl text-xs font-semibold"
            >
              Reset
            </Button>
            <Button
              size="sm"
              onClick={handleSavePattern}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
            >
              Save Pattern
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
