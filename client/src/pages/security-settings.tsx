import { useState } from "react";
import type { User as UserType } from "@shared/schema";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  Key, 
  Smartphone, 
  Lock, 
  ChevronRight, 
  KeyRound, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowLeft,
  Fingerprint
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function SecuritySettings() {
  const { t } = useLanguage();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [biometricLogin, setBiometricLogin] = useState(true);
  const [sessionAlerts, setSessionAlerts] = useState(true);

  const { data: user, isLoading } = useQuery<UserType>({
    queryKey: ['/api/user'],
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string; confirmNewPassword: string }) => {
      return apiRequest('POST', '/api/user/change-password', data);
    },
    onSuccess: () => {
      toast({
        title: "Password Updated",
        description: "Your login password has been changed successfully.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error || error?.message || "Failed to update password";
      toast({
        title: "Update Failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast({ title: "All fields required", description: "Please fill in all password fields.", variant: "destructive" });
      return;
    }

    if (newPassword !== confirmNewPassword) {
      toast({ title: "Passwords don't match", description: "New password and confirmation must match.", variant: "destructive" });
      return;
    }

    if (newPassword.length < 8) {
      toast({ title: "Password too short", description: "New password must be at least 8 characters.", variant: "destructive" });
      return;
    }

    changePasswordMutation.mutate({ currentPassword, newPassword, confirmNewPassword });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header user={user} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-5">
        {/* Subtitle (Page title "Security" and back button are in the top header) */}
        <div>
          <p className="text-xs text-gray-500">
            Manage your account security, authentication credentials, and session controls
          </p>
        </div>

        {/* Security Modules Hub (Transaction PIN & Security Center directly accessible) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Transaction PIN */}
          <Link href="/pin-settings">
            <div className="p-4 rounded-2xl bg-white hover:bg-purple-50/50 border border-gray-200/90 hover:border-purple-300 shadow-2xs transition-all cursor-pointer group flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                    Transaction PIN
                  </h3>
                  <p className="text-xs text-gray-500">
                    Set or change your 4-digit transfer authorization code
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>

          {/* Security Center */}
          <Link href="/security-center">
            <div className="p-4 rounded-2xl bg-white hover:bg-red-50/50 border border-gray-200/90 hover:border-red-300 shadow-2xs transition-all cursor-pointer group flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-red-600 transition-colors">
                    Security Center
                  </h3>
                  <p className="text-xs text-gray-500">
                    Zero-trust fraud monitoring, trusted devices & freeze
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>
        </div>

        {/* Change Login Password Form */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-600" />
              <span>Change Login Password</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <form onSubmit={handlePasswordChange} className="space-y-3.5">
              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">Current Password</Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="h-10 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">New Password</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="h-10 text-xs"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Confirm New Password</Label>
                  <Input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="h-10 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-10 px-5 rounded-xl cursor-pointer"
                >
                  {changePasswordMutation.isPending ? "Updating Password..." : "Update Password"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Authentication Preferences */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              <span>Multi-Factor Authentication & Biometrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  Two-Factor Authentication (2FA)
                </p>
                <p className="text-xs text-gray-500">
                  Require a one-time verification passcode on login from unverified devices
                </p>
              </div>
              <Switch 
                checked={twoFactorAuth} 
                onCheckedChange={(checked) => {
                  setTwoFactorAuth(checked);
                  toast({
                    title: checked ? "2FA Enabled" : "2FA Disabled",
                    description: checked ? "Two-factor authentication is active." : "Two-factor authentication has been disabled."
                  });
                }} 
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-purple-600" />
                  Biometric FaceID & TouchID Authorization
                </p>
                <p className="text-xs text-gray-500">
                  Unlock app and sign rapid transfers using device hardware credentials
                </p>
              </div>
              <Switch 
                checked={biometricLogin} 
                onCheckedChange={(checked) => {
                  setBiometricLogin(checked);
                  toast({
                    title: checked ? "Biometrics Enabled" : "Biometrics Disabled",
                    description: checked ? "Biometric authentication is active." : "Biometric login disabled."
                  });
                }} 
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  Suspicious Activity & Session Monitors
                </p>
                <p className="text-xs text-gray-500">
                  Instant SMS & Push alerts if unfamiliar IP or concurrent location is detected
                </p>
              </div>
              <Switch 
                checked={sessionAlerts} 
                onCheckedChange={setSessionAlerts} 
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
