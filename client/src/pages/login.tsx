import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Lock, Eye, EyeOff, Shield, Smartphone, CreditCard, Mail, User, Globe, Landmark } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { BankLogo } from "@/components/BankLogo";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LiveChat from "@/components/LiveChat";
import LanguageSelector from "@/components/LanguageSelector";

export default function Login() {
  const [, setLocation] = useLocation();
  const { signIn, userProfile } = useAuth();
  const { toast } = useToast();
  const { t, language, setLanguage } = useLanguage();
  const [loading, setLoading] = useState(false);

  // Check for pending approval status from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('status') === 'pending') {
      toast({
        title: "Registration Pending Approval",
        description: "Your registration is being reviewed by our customer support team. You'll receive an email once approved.",
        duration: 8000,
      });
    }

    if (urlParams.get('reason') === 'inactivity') {
      toast({
        title: "Session Timed Out",
        description: "Your banking session was securely closed due to inactivity.",
        variant: "destructive",
        duration: 8000,
      });
    }
  }, [toast]);
  const [showPassword, setShowPassword] = useState(false);
  const [showPinVerification, setShowPinVerification] = useState(false);
  const [loginPin, setLoginPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [loginType, setLoginType] = useState<'email' | 'mobile' | 'id'>('email');
  const [loginData, setLoginData] = useState({
    email: "",
    mobile: "",
    idNumber: "",
    password: "",
  });
  const [showLiveChat, setShowLiveChat] = useState(false);

  // Fetch user data to get current PIN when PIN verification is shown
  useQuery({
    queryKey: ['/api/user'],
    enabled: showPinVerification, // Only fetch when PIN verification is needed
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const identifier = (loginType === 'email' 
        ? loginData.email 
        : loginType === 'mobile' 
          ? loginData.mobile 
          : loginData.idNumber
      ).trim();

      if (!identifier) {
        toast({
          title: t('login_failed') || 'Login Failed',
          description: `Please enter your ${loginType === 'email' ? 'email address' : (loginType === 'mobile' ? 'mobile phone number' : 'account or ID number')}.`,
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      if (!loginData.password) {
        toast({
          title: t('login_failed') || 'Login Failed',
          description: 'Please enter your password.',
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      const result = await signIn(identifier, loginData.password);
      
      if (result.error) {
        let errorMessage = result.error;
        
        // Provide specific error messages
        if (result.error.toLowerCase().includes('invalid') || result.error.toLowerCase().includes('credentials')) {
          errorMessage = 'Invalid login credentials. Please check your identifier and password.';
        } else if (result.error.includes('pending review') || result.error.includes('pending approval')) {
          errorMessage = 'Your account registration is currently being reviewed by compliance. You will be notified once activated.';
        } else if (result.error.includes('Email not confirmed')) {
          errorMessage = 'Please verify your email address before logging in.';
        } else if (result.error.includes('not found')) {
          errorMessage = 'Account not found. Please register first or contact support.';
        }
        
        toast({
          title: t('login_failed') || 'Login Failed',
          description: errorMessage,
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      // Trigger Stage 2: Security Step-Up Challenge (2FA / PIN)
      setShowPinVerification(true);
      setLoading(false);
      toast({
        title: 'Security Step-Up Required',
        description: 'Please confirm your 4-digit Account Security PIN to complete login.',
      });
      return;

    } catch (error: any) {
      const errorMsg = error?.message || 'An unexpected error occurred';
      toast({
        title: t('login_failed') || 'Login Failed',
        description: errorMsg,
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  const handlePinVerification = async () => {
    if (loginPin.length !== 4) {
      setPinError('PIN must be exactly 4 digits');
      return;
    }

    try {
      const identifier = (loginType === 'email' 
        ? loginData.email 
        : loginType === 'mobile' 
          ? loginData.mobile 
          : loginData.idNumber
      ).trim();

      const response = await fetch('/api/verify-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({
          email: identifier,
          pin: loginPin
        }),
      });

      const result = await response.json();

      if (response.ok && (result.success || result.verified)) {
        setShowPinVerification(false);
        setLoginPin("");
        setPinError("");
        toast({
          title: 'Security Step-Up Verified',
          description: 'Two-factor authorization successful. Welcome back.',
        });
        const storedUser = localStorage.getItem('user');
        const parsed = storedUser ? JSON.parse(storedUser) : null;
        if (parsed?.role === 'admin' || userProfile?.role === 'admin') {
          setLocation("/admin-panel");
        } else {
          setLocation("/dashboard");
        }
      } else {
        setPinError(result.message || 'Invalid Security PIN. Please try again.');
        setLoginPin("");
      }
    } catch (error) {
      setPinError('Verification error. Please try again.');
      setLoginPin("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md relative">
          {/* Language Selector */}
          <div className="flex justify-end mb-6">
            <LanguageSelector />
          </div>

          {/* Professional World Bank Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <BankLogo className="w-20 h-20" />
              </div>
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                WORLD BANK
              </h1>
              <p className="text-gray-600 text-base">
                International Digital Banking
              </p>
            </div>
          </div>

          {/* Professional Login Card */}
          <Card className="wb-login-card shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
            <CardHeader className="space-y-3 pb-6 pt-8">
              <div className="text-center">
                <CardTitle className="text-2xl font-semibold text-gray-900 mb-2">
                  {t('sign_in') || 'Sign In'}
                </CardTitle>
                <p className="text-gray-600 text-sm">
                  {t('access_account') || 'Access your secure account'}
                </p>
              </div>
            </CardHeader>
          
            <CardContent className="space-y-6 px-8 pb-8">
              {/* Login Method Tabs */}
              <Tabs value={loginType} onValueChange={(value) => setLoginType(value as 'email' | 'mobile' | 'id')} className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-lg">
                  <TabsTrigger value="email" className="flex items-center space-x-2 text-xs">
                    <Mail className="w-4 h-4" />
                    <span>{t('email') || 'Email'}</span>
                  </TabsTrigger>
                  <TabsTrigger value="mobile" className="flex items-center space-x-2 text-xs">
                    <Smartphone className="w-4 h-4" />
                    <span>{t('mobile') || 'Mobile'}</span>
                  </TabsTrigger>
                  <TabsTrigger value="id" className="flex items-center space-x-2 text-xs">
                    <CreditCard className="w-4 h-4" />
                    <span>{t('id') || 'ID'}</span>
                  </TabsTrigger>
                </TabsList>

                <form onSubmit={handleLogin} className="space-y-5 mt-6">
                  {/* Email Login */}
                  <TabsContent value="email" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                        {t('email') || 'Email or Username'}
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                        <Input
                          id="email"
                          type="text"
                          value={loginData.email}
                          onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                          className="wb-input pl-12 h-14 text-base"
                          placeholder={t('enter_email') || 'Enter your email or username'}
                          autoComplete="username"
                          required={loginType === 'email'}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  {/* Mobile Login */}
                  <TabsContent value="mobile" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <Label htmlFor="mobile" className="text-sm font-semibold text-gray-700">
                        {t('mobile_number') || 'Mobile Number'}
                      </Label>
                      <div className="relative">
                        <Smartphone className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                        <Input
                          id="mobile"
                          type="tel"
                          value={loginData.mobile}
                          onChange={(e) => setLoginData(prev => ({ ...prev, mobile: e.target.value }))}
                          className="wb-input pl-12 h-14 text-base"
                          placeholder={t('enter_mobile') || 'Enter mobile number'}
                          required={loginType === 'mobile'}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  {/* ID Login */}
                  <TabsContent value="id" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <Label htmlFor="idNumber" className="text-sm font-semibold text-gray-700">
                        {t('login_with_id') || 'Login with ID'}
                      </Label>
                      <div className="relative">
                        <CreditCard className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                        <Input
                          id="idNumber"
                          type="text"
                          value={loginData.idNumber}
                          onChange={(e) => setLoginData(prev => ({ ...prev, idNumber: e.target.value }))}
                          className="wb-input pl-12 h-14 text-base"
                          placeholder={t('enter_id') || 'Enter ID (e.g. 10082934)'}
                          required={loginType === 'id'}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  {/* Password Field (Common for all login types) */}
                  <div className="space-y-3">
                    <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                      {t('password') || 'Password'}
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={loginData.password}
                        onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                        className="wb-input pl-12 pr-12 h-14 text-base"
                        placeholder={t('enter_password') || 'Enter your password'}
                        autoComplete="current-password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Sign In Button */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      className="wb-button-primary w-full h-14 text-base font-semibold cursor-pointer"
                      disabled={loading}
                    >
                      {loading ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>{t('signing_in') || 'Signing In...'}</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Shield className="w-5 h-5" />
                          <span>{t('sign_in') || 'Sign In'}</span>
                        </div>
                      )}
                    </Button>
                  </div>
                </form>
              </Tabs>

              {/* Create Account Section */}
              <div className="text-center pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  {t('new_customer') || 'New customer?'}{" "}
                  <button
                    onClick={() => setLocation("/register-multi")}
                    className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-all cursor-pointer"
                  >
                    {t('create_account') || 'Create Account'}
                  </button>
                </p>
              </div>

              {/* About World Bank Link */}
              <div className="text-center pt-2 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setLocation("/about")}
                  className="text-gray-500 hover:text-gray-700 text-sm underline transition-colors cursor-pointer"
                >
                  {t('about_bank') || 'About World Bank'}
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Professional Footer */}
          <div className="text-center mt-8 space-y-4">
            <div className="flex justify-center space-x-6 text-gray-500 text-sm">
              <button 
                onClick={() => setLocation('/live-chat')}
                className="hover:text-blue-600 transition-colors cursor-pointer"
              >
                Support
              </button>
              <span className="text-gray-300">|</span>
              <button 
                onClick={() => setLocation('/admin-login')}
                className="hover:text-slate-800 text-slate-600 font-medium transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-slate-700" />
                Staff Portal
              </button>
              <span className="text-gray-300">|</span>
              <button 
                onClick={() => setLocation('/about')}
                className="hover:text-blue-600 transition-colors cursor-pointer"
              >
                About
              </button>
            </div>

            <div className="text-gray-500 text-xs">
              <p>© 2026 World Bank Group. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>

      {/* PIN Verification Modal */}
      <Dialog open={showPinVerification} onOpenChange={setShowPinVerification}>
        <DialogContent className="wb-modal sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <DialogTitle className="text-lg font-bold text-slate-900">
                  Two-Factor Security Step-Up
                </DialogTitle>
              </div>
              <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                SCA Step-Up
              </span>
            </div>
            <DialogDescription className="text-xs text-slate-500">
              In accordance with banking security protocols, enter your 4-digit Account Security PIN to authorize this device.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="space-y-2">
              <Label htmlFor="pin" className="text-xs font-semibold text-slate-700">
                {t('security_pin') || '4-Digit Account Security PIN'}
              </Label>
              <Input
                id="pin"
                type="password"
                value={loginPin}
                onChange={(e) => {
                  setPinError("");
                  setLoginPin(e.target.value.replace(/\D/g, ''));
                }}
                maxLength={4}
                autoFocus
                autoComplete="one-time-code"
                className="wb-input text-center text-2xl tracking-[0.5em] font-mono h-12"
                placeholder="••••"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && loginPin.length === 4) {
                    handlePinVerification();
                  }
                }}
              />
              {pinError && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs">{pinError}</AlertDescription>
                </Alert>
              )}
            </div>
            
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-md text-[11px] text-slate-600 space-y-1">
              <p className="font-semibold text-slate-700">Bank Security Notice</p>
              <p>Your 4-digit security PIN verifies device authorization and prevents unauthorized account access. If you need assistance, please contact your account officer or support desk.</p>
            </div>

            <div className="flex space-x-3 pt-1">
              <Button
                variant="outline"
                className="flex-1 wb-btn-outline"
                onClick={() => {
                  setShowPinVerification(false);
                  setLoginPin("");
                  setPinError("");
                }}
              >
                {t('cancel')}
              </Button>
              <Button
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                onClick={handlePinVerification}
                disabled={loginPin.length !== 4}
              >
                {t('verify_pin') || 'Confirm & Authorize'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
