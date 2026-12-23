import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BankLogo } from "@/components/BankLogo";
import { Shield, KeyRound, CheckCircle2, Lock, ArrowRight, RefreshCw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<'credentials' | 'challenge'>('credentials');
  const [challengeCode, setChallengeCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingAuth, setPendingAuth] = useState<{
    token: string;
    user: any;
    refreshToken: string;
  } | null>(null);

  const { setSession } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const { toast } = useToast();

  // Step 1: Submit Staff Credentials
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: username.trim(), password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Admin authentication failed");
        setIsLoading(false);
        return;
      }

      // Store pending auth payload and transition to Step-Up Security Challenge
      setPendingAuth({
        token: data.token,
        user: data.user,
        refreshToken: data.refreshToken
      });
      setStep('challenge');
      setChallengeCode("");
      toast({
        title: "Primary Credentials Verified",
        description: "Please complete the Sentinel Two-Factor Security Challenge to authorize your session.",
      });
    } catch (err: any) {
      setError(err?.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Submit Two-Factor Security Step-Up Challenge
  const handleChallengeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch('/api/admin/verify-stepup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: pendingAuth?.user?.email || username,
          code: challengeCode.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Security step-up challenge verification failed.");
        setIsLoading(false);
        return;
      }

      if (pendingAuth) {
        // Complete authorized administrative session
        setSession(pendingAuth.token, pendingAuth.user, pendingAuth.user, pendingAuth.refreshToken);
        toast({
          title: "Session Authorized",
          description: "Sentinel MFA step-up cleared. Welcome to World Bank Institutional Operations.",
        });
        setLocation("/admin-panel");
      }
    } catch (err: any) {
      setError(err?.message || "Verification failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-800/95 border-slate-700 text-white shadow-2xl backdrop-blur-sm">
        <CardHeader className="text-center space-y-3 pb-4">
          <div className="flex justify-center">
            <div className="p-3 bg-blue-600/20 border border-blue-500/30 rounded-2xl">
              <BankLogo className="w-12 h-12" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-2">
              <Shield className="w-5 h-5 text-blue-400" />
              <CardTitle className="text-xl text-white font-bold tracking-tight">
                Institutional Staff Terminal
              </CardTitle>
            </div>
            <p className="text-slate-400 text-xs mt-1">World Bank Group — Enterprise Treasury & Operations</p>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1">
            <span className={`w-2.5 h-2.5 rounded-full ${step === 'credentials' ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500'}`} />
            <span className="text-[11px] text-slate-300 font-medium uppercase tracking-wider">
              {step === 'credentials' ? 'Stage 1: Primary Authentication' : 'Stage 2: Security Step-Up Challenge'}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div className="bg-red-950/60 border border-red-500/50 text-red-200 px-3.5 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2">
              <Lock className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'credentials' ? (
            /* STAGE 1: CREDENTIALS */
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Staff Corporate Email or ID
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter staff corporate email"
                  autoComplete="username"
                  className="bg-slate-900/80 border-slate-700 text-white placeholder:text-slate-500 text-sm focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Security Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="bg-slate-900/80 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 transition-all shadow-md hover:shadow-blue-500/20"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Credentials...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Verify Staff Identity <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>
          ) : (
            /* STAGE 2: SECURITY STEP-UP CHALLENGE (SENTINEL MFA) */
            <form onSubmit={handleChallengeSubmit} className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-lg space-y-1 text-center">
                <div className="flex items-center justify-center gap-1.5 text-blue-400 font-bold text-xs uppercase tracking-wider">
                  <KeyRound className="w-4 h-4" /> Sentinel Two-Factor Authenticator
                </div>
                <p className="text-[11px] text-slate-300">
                  Verifying session for <span className="font-semibold text-white">{pendingAuth?.user?.email || username}</span>
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="challengeCode" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  6-Digit Security Token / TOTP
                </Label>
                <Input
                  id="challengeCode"
                  type="text"
                  maxLength={6}
                  value={challengeCode}
                  onChange={(e) => {
                    setError("");
                    setChallengeCode(e.target.value.replace(/\D/g, ''));
                  }}
                  placeholder="••••••"
                  autoFocus
                  className="bg-slate-900 text-center text-xl tracking-[0.4em] font-mono border-blue-500/50 text-white focus:border-blue-400 h-12"
                  required
                />
              </div>

              <div className="flex gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep('credentials');
                    setChallengeCode("");
                    setError("");
                  }}
                  className="w-1/3 bg-transparent border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  className="w-2/3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all shadow-md shadow-emerald-950"
                  disabled={isLoading || challengeCode.length < 6}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" /> Authorizing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Authorize Terminal <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Compliance & Security Policy Notice */}
          <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 space-y-1.5 text-xs text-slate-400">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-400" /> Enterprise Access Security
            </p>
            <p className="text-[11px] leading-relaxed">
              This terminal is restricted to authorized financial operations officers. All authentication events, IP addresses, and clearing operations are recorded under ISO 20022 and FFIEC regulatory audit standards.
            </p>
          </div>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setLocation("/login")}
              className="text-xs text-slate-400 hover:text-slate-200 underline transition-colors cursor-pointer"
            >
              Return to Retail & Commercial Banking Portal
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
