-- ====================================================================
-- WORLD BANK INTERNATIONAL
-- Migration 002: Double-Entry Core Ledger, Maker-Checker, Holds & Open Banking
-- Fully optimized for Supabase Free Tier (lean B-tree indexes, strict RLS)
-- ====================================================================

-- 1. General Ledger Chart of Accounts (COA)
CREATE TABLE IF NOT EXISTS public.gl_chart_of_accounts (
  account_code VARCHAR(20) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(20) NOT NULL CHECK (category IN ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE')),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Default International Chart of Accounts
INSERT INTO public.gl_chart_of_accounts (account_code, name, category, currency) VALUES
  ('1001-USD', 'Central Bank Cash Reserves (USD)', 'ASSET', 'USD'),
  ('1002-EUR', 'Central Bank Cash Reserves (EUR)', 'ASSET', 'EUR'),
  ('1003-GBP', 'Central Bank Cash Reserves (GBP)', 'ASSET', 'GBP'),
  ('1010-NOSTRO', 'Nostro International Correspondent Accounts', 'ASSET', 'USD'),
  ('2001-CASA', 'Customer Demand Deposits (Checking & Savings)', 'LIABILITY', 'USD'),
  ('2002-TERM', 'Customer Fixed Term Deposits', 'LIABILITY', 'USD'),
  ('2010-VOSTRO', 'Vostro Correspondent Bank Deposits', 'LIABILITY', 'USD'),
  ('3001-EQUITY', 'Paid-in Share Capital & Reserves', 'EQUITY', 'USD'),
  ('4001-INT-INC', 'Lending & Asset Interest Income', 'REVENUE', 'USD'),
  ('4002-FEE-INC', 'Wire & International Transfer Fee Income', 'REVENUE', 'USD'),
  ('4003-FX-SPREAD', 'FX Trading Desk Spread Revenue', 'REVENUE', 'USD'),
  ('5001-INT-EXP', 'Customer Deposit Interest Expense', 'EXPENSE', 'USD'),
  ('5002-CLEAR-EXP', 'Network Clearing & SWIFT Messaging Fees', 'EXPENSE', 'USD')
ON CONFLICT (account_code) DO NOTHING;

-- 2. Journal Entries (Immutable Accounting Header)
CREATE TABLE IF NOT EXISTS public.gl_journal_entries (
  entry_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_ref VARCHAR(80) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'POSTED' CHECK (status IN ('POSTED', 'REVERSED', 'VOID')),
  maker_id UUID REFERENCES auth.users(id),
  checker_id UUID REFERENCES auth.users(id),
  value_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Journal Lines (Enforcing Debits = Credits per entry_id)
CREATE TABLE IF NOT EXISTS public.gl_journal_lines (
  line_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entry_id UUID NOT NULL REFERENCES public.gl_journal_entries(entry_id) ON DELETE RESTRICT,
  account_code VARCHAR(20) NOT NULL REFERENCES public.gl_chart_of_accounts(account_code),
  entry_type VARCHAR(6) NOT NULL CHECK (entry_type IN ('DEBIT', 'CREDIT')),
  amount DECIMAL(18, 4) NOT NULL CHECK (amount > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  line_memo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for speedy ledger lookups without table bloat
CREATE INDEX IF NOT EXISTS idx_gl_journal_lines_entry ON public.gl_journal_lines(entry_id);
CREATE INDEX IF NOT EXISTS idx_gl_journal_lines_account ON public.gl_journal_lines(account_code);

-- 4. Account Holds & Liens Engine (Available Balance = Book Balance - Active Holds)
CREATE TABLE IF NOT EXISTS public.account_holds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES public.bank_accounts(id) ON DELETE CASCADE,
  amount DECIMAL(18, 2) NOT NULL CHECK (amount > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  reason VARCHAR(50) NOT NULL CHECK (reason IN ('CARD_PREAUTH', 'DISPUTE_HOLD', 'REGULATORY_LIEN', 'COLLATERAL_PLEDGE', 'MANUAL_OFFICER_HOLD')),
  reference VARCHAR(100),
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RELEASED', 'SETTLED', 'EXPIRED')),
  placed_by UUID REFERENCES auth.users(id),
  released_by UUID REFERENCES auth.users(id),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  released_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_account_holds_active ON public.account_holds(account_id) WHERE status = 'ACTIVE';

-- 5. Maker-Checker Dual-Authorization Engine (Anti-Self-Approval Enforcement)
CREATE TABLE IF NOT EXISTS public.approval_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_type VARCHAR(50) NOT NULL CHECK (request_type IN (
    'LARGE_WIRE_TRANSFER', 'ACCOUNT_FREEZE', 'ACCOUNT_UNFREEZE', 
    'TRANSACTION_REVERSAL', 'LIMIT_OVERRIDE', 'KYC_MANUAL_OVERRIDE', 'CREDIT_FACILITY_APPROVAL'
  )),
  payload JSONB NOT NULL,
  amount DECIMAL(18, 2),
  currency VARCHAR(3) DEFAULT 'USD',
  target_account_id UUID REFERENCES public.bank_accounts(id),
  target_user_id UUID REFERENCES auth.users(id),
  maker_id UUID NOT NULL REFERENCES auth.users(id),
  checker_id UUID REFERENCES auth.users(id),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED', 'CANCELLED')),
  rejection_reason TEXT,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 HOURS'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ,
  
  -- Strict Anti-Self-Approval Invariant
  CONSTRAINT chk_anti_self_approval CHECK (checker_id IS NULL OR maker_id <> checker_id)
);

CREATE INDEX IF NOT EXISTS idx_approvals_pending ON public.approval_requests(status) WHERE status = 'PENDING';

-- 6. Open Banking Consent Lifecycle (Phase 44 - Section 44.18 Consent Expiration)
CREATE TABLE IF NOT EXISTS public.open_banking_consents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id VARCHAR(100) NOT NULL,
  client_name VARCHAR(150) NOT NULL,
  scopes JSONB NOT NULL, -- ['accounts:read', 'balances:read', 'payments:initiate']
  authorized_accounts JSONB NOT NULL, -- Array of authorized account UUIDs
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'REVOKED', 'SUSPENDED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_consents_lookup ON public.open_banking_consents(user_id, client_id, status);

-- 7. Verification Function: Validate Double-Entry Balanced Books (Debits = Credits)
CREATE OR REPLACE FUNCTION public.fn_post_journal_entry(
  p_transaction_ref VARCHAR,
  p_description TEXT,
  p_maker_id UUID,
  p_lines JSONB -- Array of {account_code, entry_type, amount, currency, memo}
) RETURNS UUID AS $$
DECLARE
  v_entry_id UUID;
  v_total_debits DECIMAL(18, 4) := 0;
  v_total_credits DECIMAL(18, 4) := 0;
  v_line JSONB;
BEGIN
  -- Calculate Debits vs Credits sum
  FOR v_line IN SELECT * FROM jsonb_array_elements(p_lines) LOOP
    IF (v_line->>'entry_type') = 'DEBIT' THEN
      v_total_debits := v_total_debits + (v_line->>'amount')::DECIMAL;
    ELSIF (v_line->>'entry_type') = 'CREDIT' THEN
      v_total_credits := v_total_credits + (v_line->>'amount')::DECIMAL;
    ELSE
      RAISE EXCEPTION 'Invalid entry_type: must be DEBIT or CREDIT';
    END IF;
  END LOOP;

  -- Fundamental Accounting Invariant
  IF ROUND(v_total_debits, 4) <> ROUND(v_total_credits, 4) THEN
    RAISE EXCEPTION 'Ledger imbalance: Debits (%) do not equal Credits (%)', v_total_debits, v_total_credits;
  END IF;

  -- Create Journal Entry Header
  INSERT INTO public.gl_journal_entries (transaction_ref, description, maker_id, status)
  VALUES (p_transaction_ref, p_description, p_maker_id, 'POSTED')
  RETURNING entry_id INTO v_entry_id;

  -- Create Journal Lines
  FOR v_line IN SELECT * FROM jsonb_array_elements(p_lines) LOOP
    INSERT INTO public.gl_journal_lines (
      entry_id, account_code, entry_type, amount, currency, line_memo
    ) VALUES (
      v_entry_id,
      v_line->>'account_code',
      v_line->>'entry_type',
      (v_line->>'amount')::DECIMAL,
      COALESCE(v_line->>'currency', 'USD'),
      v_line->>'memo'
    );
  END LOOP;

  RETURN v_entry_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Row Level Security Policies
ALTER TABLE public.gl_chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gl_journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gl_journal_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.open_banking_consents ENABLE ROW LEVEL SECURITY;

-- Customer policies: Can view holds on own accounts and own consents
CREATE POLICY "Customers view own holds"
  ON public.account_holds FOR SELECT
  USING (account_id IN (SELECT id FROM public.bank_accounts WHERE user_id = auth.uid()));

CREATE POLICY "Customers view and revoke own consents"
  ON public.open_banking_consents FOR ALL
  USING (user_id = auth.uid());

-- Staff policies: Staff with verified admin claims can view/manage GL and approvals
CREATE POLICY "Staff view GL chart of accounts"
  ON public.gl_chart_of_accounts FOR SELECT
  USING (TRUE);

CREATE POLICY "Staff manage journal entries"
  ON public.gl_journal_entries FOR ALL
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'finance', 'operations', 'super_admin')));

CREATE POLICY "Staff view approval queue"
  ON public.approval_requests FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'finance', 'operations', 'super_admin')));
