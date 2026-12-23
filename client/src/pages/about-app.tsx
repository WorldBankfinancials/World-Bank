import React from "react";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, ShieldCheck, FileText, ChevronRight, Globe, Lock } from "lucide-react";
import { Link } from "wouter";

export default function AboutAppPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="About" />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        {/* App Hero */}
        <div className="text-center py-6 space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-slate-900 to-blue-900 text-white flex items-center justify-center mx-auto shadow-lg border border-slate-700">
            <Building2 className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
              World Bank Institutional Core
            </h1>
            <p className="text-xs text-gray-500 font-mono">
              Version 4.8.2-PROD (Build 2026.10.4)
            </p>
          </div>
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
            Cleared Institutional Release
          </Badge>
        </div>

        {/* Specifications */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <div className="p-4 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">Core Banking Engine</span>
            <span className="font-bold text-gray-900 font-mono">Fedwire & SWIFT Network v4</span>
          </div>
          <div className="p-4 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">Cryptographic Enclave</span>
            <span className="font-bold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero-Trust FIPS 140-3</span>
            </span>
          </div>
          <div className="p-4 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">Transport Protocol</span>
            <span className="font-bold text-gray-900 font-mono">mTLS 1.3 / E2EE</span>
          </div>
          <div className="p-4 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">Regulatory Supervision</span>
            <span className="font-bold text-gray-900">Federal Reserve & FDIC Insured</span>
          </div>
        </Card>

        {/* Legal & Compliance Links */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <Link href="/terms">
            <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                <span className="text-xs font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  Banking Agreement & Terms
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>

          <Link href="/privacy">
            <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                <span className="text-xs font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  Institutional Privacy Policy
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>
        </Card>

        <p className="text-[11px] text-gray-400 text-center pt-2">
          © 2026 World Bank Institutional Financial Services. All rights reserved.
        </p>
      </div>
    </div>
  );
}
