import { Shield, Lock, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white p-8">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="inline-flex items-center text-sm text-slate-300 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to World Bank
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" /> Version 2026.1
            </span>
          </div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/30 flex items-center justify-center text-emerald-400">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Global Privacy Policy & Data Disclosure</h1>
          </div>
          <p className="text-sm text-slate-400">
            World Bank Institutional Group • Data Protection & Customer Information Privacy
          </p>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 text-gray-700 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Commitment to Data Privacy</h2>
            <p>
              World Bank is committed to safeguarding customer personal and financial data. We collect, store, and process 
              information exclusively to provision institutional banking services, comply with Know Your Customer (KYC) requirements, 
              and maintain financial auditability in accordance with GDPR, CCPA, and international banking privacy frameworks.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Identity Records:</strong> Full legal name, date of birth, national identification/passport numbers, tax identifiers, and residential address.</li>
              <li><strong>Transactional Data:</strong> Counterparty details, transfer amounts, payment references, timestamps, and transaction reference numbers.</li>
              <li><strong>Technical Telemetry:</strong> IP addresses, cryptographic device fingerprints, session tokens, and security access logs necessary for fraud prevention.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">3. Cryptographic Storage & Encryption</h2>
            <p>
              All Personally Identifiable Information (PII) is encrypted at rest using AES-256 standards with automated key rotation. 
              Sensitive customer identifiers and account PINs are hashed using salt-derived algorithms (Bcrypt/Argon2) and stored in hardened vaults. 
              Data in transit is secured with TLS 1.3 encryption and HSTS enforcement.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Third-Party Sharing & Open Banking</h2>
            <p>
              We do not sell, license, or monetize customer data. Data is shared strictly with regulatory authorities under valid 
              subpoena, external clearing networks (e.g. SWIFT, Fedwire, ACH) to settle instructed transactions, and licensed 
              Open Banking aggregators only upon your explicit, authenticated OAuth consent.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Data Retention & Erasure Rights</h2>
            <p>
              Statutory banking regulations require the retention of financial transaction logs and audit records for minimum periods 
              prescribed by anti-money laundering and tax legislation (typically 5 to 7 years). Upon closure of an account and expiration 
              of the statutory period, personal identifiers are permanently scrubbed from our systems.
            </p>
          </section>

          <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Compliant with GDPR & Basel III Data Governance</span>
            </div>
            <div>© 2026 World Bank Group. All rights reserved.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
