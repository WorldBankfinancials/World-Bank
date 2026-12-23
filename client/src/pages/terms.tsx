import { Shield, FileText, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function TermsPage() {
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
              <CheckCircle2 className="w-3.5 h-3.5" /> Effective 2026
            </span>
          </div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 flex items-center justify-center text-blue-400">
              <FileText className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Master Banking Agreement & Terms of Service</h1>
          </div>
          <p className="text-sm text-slate-400">
            World Bank Institutional Group • Depository & Transaction Service Terms
          </p>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 text-gray-700 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Scope of Agreement</h2>
            <p>
              This Master Banking Agreement (&quot;Agreement&quot;) governs all depository accounts, multi-currency wallets, 
              wire and automated clearing transactions, virtual and physical cards, and digital interface access provided by 
              World Bank Group (&quot;World Bank&quot;). By creating an account, accessing online banking portals, or executing any financial 
              transaction, you agree to be bound by these terms in full.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Account Operation & Balance Integrity</h2>
            <p>
              All customer funds are accounted for with full statutory compliance and balance integrity. Transfers, deposits, 
              and withdrawals are committed securely with unique transaction identifiers and fraud protection. 
              Accounts must maintain non-negative available balances unless an approved credit facility or overdraft buffer is formally provisioned.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">3. Payments, Transfers & Dual-Authorization</h2>
            <p>
              Domestic transfers (Fedwire, ACH) and international transfers (SWIFT, ISO 20022) are subject to screening, 
              regulatory cut-off times, and velocity thresholds. High-value transfers exceeding prescribed limits are subjected 
              to World Bank dual-authorization security controls requiring independent verification.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Security, Credentials & Zero-Trust Access</h2>
            <p>
              You are responsible for maintaining the confidentiality of your credentials, multi-factor authentication (MFA) tokens, 
              and transactional security PINs. World Bank employees will never solicit your password, one-time verification passcode, 
              or card PIN via telephone, email, or unsolicited electronic message.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Anti-Money Laundering (AML) & Sanctions Compliance</h2>
            <p>
              World Bank complies strictly with international financial crime standards, including regulations administered by the 
              Financial Crimes Enforcement Network (FinCEN), the Office of Foreign Assets Control (OFAC), and the Financial Action Task Force (FATF). 
              Any funds, transactions, or account holders found to violate economic sanctions or anti-terror financing directives are subject to 
              immediate administrative hold, mandatory reporting, and statutory freezing.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Dispute Resolution & Governing Law</h2>
            <p>
              Disputes arising under this Agreement shall first be submitted to World Bank Customer Support Case Management 
              pursuant to ISO 10002 resolution protocols. Unresolved claims shall be settled under the institutional banking rules 
              of the prevailing supervisory jurisdiction.
            </p>
          </section>

          <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Cryptographically auditable and archived</span>
            </div>
            <div>© 2026 World Bank Group. All rights reserved.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
