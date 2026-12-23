import { useState, useEffect, createContext, ReactNode, useContext } from "react";
import { Language, supportedLanguages, commonTranslations } from "./translations";
import { comprehensiveTranslations } from "./universal-translations";
import { startUniversalDomTranslator, translateString } from "./universal-dom-translator";

export type { Language };
export { supportedLanguages };

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  supportedLanguages: typeof supportedLanguages;
}

const translations = {
  en: {
    // Login & Auth
    'world_bank': 'WORLD BANK',
    'international_banking_solutions': 'International Banking Solutions',
    'sign_in': 'Sign In',
    'access_your_secure_banking_portal': 'Access your secure banking portal',
    'email_address': 'Email Address',
    'user_id_or_email': 'User ID or Email',
    'id_placeholder': 'Enter your ID or email',
    'password': 'Password',
    'enter_password': 'Enter your password',
    'login_failed': 'Login Failed',
    'login_successful': 'Login Successful',
    'welcome_back': 'Welcome back to World Bank',
    'invalid_pin': 'Invalid PIN. Please try again.',
    'verification_failed': 'Verification failed. Please try again.',
    'enter_pin': 'Enter PIN',
    'pin_verification': 'PIN Verification',
    'enter_4_digit_pin': 'Enter your 4-digit PIN to continue',
    'security_center': 'Security Center',
    'new_customer': 'New customer?',
    'create_account': 'Create Account',

    // Dashboard
    'dashboard': 'Dashboard',
    'dashboard.title': 'Dashboard',
    'dashboard.balance': 'Total Balance',
    'dashboard.available': 'Available Balance',
    'dashboard.pending': 'Pending Transactions',
    'dashboard.accounts': 'Accounts',
    'dashboard.recent': 'Recent Transactions',
    'dashboard.transfer': 'Transfer',
    'dashboard.deposit': 'Deposit',
    'dashboard.withdraw': 'Withdraw',
    'dashboard.pay': 'Pay Bills',
    'balance': 'Balance',
    'account': 'Account',
    'total_balance': 'Total Balance',
    'available_balance': 'Available Balance',
    'quick_actions': 'Quick Actions',
    'send_money': 'Send Money',
    'pay_bill': 'Pay Bill',
    'recent_activity': 'Recent Activity',
    'view_all': 'View All',

    // Transfer
    'transfer': 'Transfer',
    'transfer.title': 'Transfer Money',
    'transfer.amount': 'Amount',
    'transfer.recipient': 'Recipient',
    'transfer.account': 'Account Number',
    'transfer.submit': 'Send Transfer',
    'transfer.processing': 'Processing',
    'transfer.success': 'Transfer Successful',
    'international_transfer': 'International Transfer',
    'international_transfer_title': 'International Wire Transfer',
    'international_transfer_desc': 'SWIFT Network • Bank Grade Security • Global Coverage',
    'domestic_transfer': 'Domestic Transfer',
    'domestic_transfer_title': 'Domestic Transfer',
    'domestic_transfer_desc': 'Instant delivery • No fees • 24/7 service',
    'card_transfer_title': 'Card Transfer',
    'card_transfer_desc': 'Debit/Credit cards • Instant delivery',
    'mobile_money_title': 'Mobile Money',
    'same_day': 'Same day',
    'minutes_to_hours': 'Minutes to hours',
    'account_number': 'Account Number',
    'account_id': 'ID',
    'my_accounts': 'Accounts',
    'amount': 'Amount',
    'recipient': 'Recipient',
    'welcome': 'Welcome Mr. 👋',
    'available': 'Available Balance',
    'checking_account': 'Primary Checking Account',
    'savings_account': 'High-Yield Savings Account',
    'investment_account': 'Investment Portfolio Account',
    'send_money_worldwide': 'Send money worldwide with complete security',
    'request_money': 'Payment Request Service',
    'fund_account': 'Account Funding Options',
    'customer_support': 'Premium Customer Support',
    'banking_alerts': 'Security & Transaction Alerts',
    'new_notifications': 'unread notifications',
    'download_reports': 'Financial Statement Download',
    'currency_rates': 'Real-Time Exchange Rates',
    'portfolio_view': 'Investment Portfolio Analysis',
    'recent_transactions': 'Transaction History',
    'salary_payment': 'Salary Direct Deposit',
    'grocery_store': 'Retail Purchase Transaction',
    'investment_return': 'Investment Portfolio Return',
    'processing': 'Transaction Processing',
    'transaction_completed': 'Successfully Completed',
    'pending': 'Awaiting Approval',
    'failed': 'Transaction Declined',

    // Navigation
    'nav.home': 'Home',
    'nav.transfer': 'Transfer',
    'nav.cards': 'Cards',
    'nav.profile': 'Profile',
    'nav.support': 'Support',
    'home': 'Home',
    'cards': 'Cards',
    'profile': 'Profile',
    'support': 'Support',
    'history': 'History',

    // Cards
    'my_cards': 'My Cards',
    'manage_cards': 'Manage your credit and debit cards',
    'add_card': 'Add Card',
    'card_settings': 'Card Settings',
    'lock_card': 'Lock Card',
    'unlock_card': 'Unlock Card',
    'view_details': 'View Details',
    'manage': 'Manage',

    // Common
    'loading': 'Loading...',
    'common.loading': 'Loading...',
    'pin_verification_required': 'PIN Verification Required',
    'enter_pin_complete_login': 'Enter your PIN to complete login',
    'security_pin': 'Security PIN',
    'cancel': 'Cancel',
    'verify_pin': 'Verify PIN',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.save': 'Save',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'save': 'Save',
    'edit': 'Edit',
    'delete': 'Delete',
    'close': 'Close',
    'confirm': 'Confirm',
    'continue': 'Continue',
    'back': 'Back',
    'next': 'Next',
    'submit': 'Submit',
    'error': 'Error',
    'success': 'Success',
    'warning': 'Warning',
    'info': 'Information',

    // International Banking
    'international_banking': 'International Banking',
    'international_transfers': 'International Transfers',
    'international_money_transfer': 'International Money Transfer',
    'send_money_description': 'Send money worldwide securely',
    'you_send': 'You Send',
    'recipient_gets': 'Recipient Gets',
    'bank_grade_security': 'Bank-Grade Security',
    'real_time_transfer': 'Real-time Transfer',
    'best_rates_guaranteed': 'Best Rates Guaranteed',
    'quick_transfer_calculator': 'Quick Transfer Calculator',
    '190_countries': '190+ Countries',
    'recipient_information': 'Recipient Information',
    'recent_recipients': 'Recent Recipients',
    'add_new_recipient': 'Add New Recipient',
    'why_choose_world_bank': 'Why Choose World Bank?',
    'best_exchange_rates': 'Best Exchange Rates',
    'guaranteed_competitive_rates': 'Guaranteed competitive rates',
    '256bit_encryption': '256-bit encryption & fraud protection',
    'ultra_fast_delivery': 'Ultra-Fast Delivery',
    'real_time_same_day': 'Real-time to same-day delivery',
    'support_24_7': '24/7 Support',
    'multilingual_service': 'Multilingual customer service',
    'currency_exchange': 'Currency Exchange',
    'cross_border_payments': 'Cross-Border Payments',
    'swift_transfers': 'SWIFT Transfers',
    'correspondent_banking': 'Correspondent Banking',
    'foreign_exchange': 'Foreign Exchange',
    'trade_finance': 'Trade Finance',
    'letter_of_credit': 'Letter of Credit',
    'wire_transfers': 'Wire Transfers',
    'multi_currency_accounts': 'Multi-Currency Accounts',
    'exchange_rates': 'Exchange Rates',
    'international_compliance': 'International Compliance',
    'anti_money_laundering': 'Anti-Money Laundering (AML)',
    'know_your_customer': 'Know Your Customer (KYC)',
    'sanctions_screening': 'Sanctions Screening',
    'regulatory_reporting': 'Regulatory Reporting',

    // Account & Profile
    'verified_account': 'Verified Account',
    'account_preferences': 'Account Preferences',
    'manage_account_settings': 'Manage your account settings and preferences',
    'notification_preferences': 'Notification Preferences',
    'email_notifications': 'Email Notifications',
    'sms_notifications': 'SMS Notifications',
    'push_notifications': 'Push Notifications',
    'privacy_settings': 'Privacy Settings',
    'show_balance': 'Show Balance',
    'two_factor_auth': 'Two-Factor Authentication',
    'display_preferences': 'Display Preferences',
    'preferred_currency': 'Preferred Currency',
    'language': 'Language',
    'security_settings': 'Security Settings',
    'session_timeout': 'Session Timeout',
    'biometric_auth': 'Biometric Authentication',
    'save_preferences': 'Save Preferences',
    'phone': 'Phone Number',
    'profession': 'Profession',
    'online': 'Active',
    'authenticated': 'Authenticated',
    'no_credit_cards': 'No Credit Cards',
    'you_dont_have_any_credit_cards_yet': "You don't have any credit cards yet.",
    'apply_for_card': 'Apply for Card',
    'mobile_pay': 'Mobile Pay',
    'cards_and_wallets': 'Cards & Digital Wallets',
    'card_details': 'Card Details',
    'show_card_number': 'Show Number',
    'hide_card_number': 'Hide Number',
    'show_cvv': 'Show CVV',
    'hide_cvv': 'Hide CVV',
    'freeze_card': 'Freeze Card',
    'unfreeze_card': 'Unfreeze Card',
    'card_frozen': 'Card Frozen',
    'card_active': 'Active',
    'view_pin': 'View PIN',
    'card_limits': 'Card Limits',
    'daily_spending_limit': 'Daily Spending Limit',
    'atm_withdrawal_limit': 'ATM Withdrawal Limit',
    'online_payments': 'Online Transactions',
    'contactless_payments': 'Contactless Payments',
    'international_usage': 'International Usage',
    'recent_card_transactions': 'Recent Card Activity',
    'card_controls': 'Card Security & Controls',
    'no_recent_transactions_available': 'No recent transactions available',
    'prof': 'Profile',
    'receive': 'Receive',
    'live_chat': 'Live Chat',
    'statements': 'Statements',
    'exchange': 'Exchange',
    'investments': 'Investments',
    'vs_last_month': 'vs last month',
    'processing_transfer': 'Processing transfer',
    'send_amount': 'Send Amount',
    'profile_settings': 'Profile Settings',
    'view_your_profile_information_and_account_details': 'View your profile information and account details',
    'profile_information': 'Profile Information',
    'secure_profile': 'Secure Profile',
    'address_information': 'Address Information',
    'address': 'Address',
    'postal_code': 'Postal Code',
    'city': 'City',
    'transfer_pin_settings': 'Transfer PIN Settings',
    'contact_customer_support_to_request_pin_changes': 'Contact customer support to request PIN changes',
    'admin_only': 'Admin Only',
    'admin_will_review_shortly': 'Our customer support team will review your request shortly',
    'two_factor_authentication': 'Two-Factor Authentication',
    'add_an_extra_layer_of_security': 'Add an extra layer of security',
    'enabled': 'Enabled',
    'session_security': 'Session Security',
    'automatic_logout_and_session_management': 'Automatic logout and session management',
    'active': 'Active',
    'account_actions': 'Account Actions',
    'verification_center': 'Verification Center',
    'need_to_update_your_profile_information': 'Need to update your profile information? Contact our customer support team for assistance.',
    'contact_support': 'Contact Support',
    'full_name': 'Full Name',
    'nationality': 'Nationality',
    'annual_income': 'Annual Income',
    'country': 'Country',
    'select_country': 'Select country',

    // Transfer Details
    'transfer_details': 'Transfer Details',
    'transfer_amount': 'Transfer Amount (USD)',
    'recipient_name': 'Recipient Name',
    'street_address': 'Street Address',
    'bank_details': 'Bank Details',
    'bank_name': 'Bank Name',
    'swift_code': 'SWIFT Code',
    'iban': 'IBAN',
    'routing_number': 'Routing Number',
    'account_details': 'Account Details',
    'confirm_account': 'Confirm Account Number',
    'verify_details': 'Verify Details',
    'transfer_summary': 'Transfer Summary',
    'estimated_fee': 'Estimated Fee',
    'total_amount': 'Total Amount',
    'international_wire': 'International Wire',
    'fee': 'Fee',
    'time': 'Time',
    'limit': 'Limit',
    'select_transfer_method': 'Select Transfer Method',

    // Business Banking
    'business_banking_title': 'Business Banking Solutions',
    'get_started': 'Get Started',
    'contact_specialist': 'Contact Specialist',
    'global_capabilities': 'Global Business Banking Capabilities',
    'countries_served': 'Countries Served',
    'currencies_supported': 'Currencies Supported',
    'corporate_clients': 'Corporate Clients',
    'assets_under_management': 'Assets Under Management',
    'business_accounts': 'Business Accounts',
    'tailored_accounts': 'Tailored accounts for businesses of all sizes',
    'corporate_cards': 'Corporate Cards',
    'expense_management': 'Expense management and corporate credit solutions',
    'trade_finance_title': 'Trade Finance',
    'international_trade_financing': 'International trade financing solutions',
    'treasury_services_title': 'Treasury Services',
    'cash_management_desc': 'Cash management and liquidity solutions',

    // Banking Services
    'banking_services': 'Banking Services',
    'personal_banking': 'Personal Banking',
    'business_banking': 'Business Banking',
    'investment_services': 'Investment Services',
    'loans_credit': 'Loans & Credit',
    'checking_accounts': 'Checking Accounts',
    'checking_description': 'Secure checking accounts with competitive rates',
    'no_minimum_balance': 'No Minimum Balance',
    'free_atm_worldwide': 'Free ATM Worldwide',
    'mobile_banking': 'Mobile Banking',
    'savings_accounts': 'Savings Accounts',
    'savings_description': 'High-yield savings accounts with great rates',
    'high_apy': 'High APY',
    'no_monthly_fees': 'No Monthly Fees',
    'automatic_savings': 'Automatic Savings',
    'credit_cards': 'Credit Cards',
    'credit_cards_description': 'Premium credit cards with exclusive benefits',
    'no_foreign_fees': 'No Foreign Fees',
    'travel_rewards': 'Travel Rewards',
    'purchase_protection': 'Purchase Protection',
    'mortgage_services': 'Mortgage Services',
    'mortgage_description': 'Competitive mortgage rates for your dream home',
    'competitive_rates': 'Competitive Rates',
    'multiple_currencies': 'Multiple Currencies',
    'expert_guidance': 'Expert Guidance',
    'business_banking_description': 'Complete business banking solutions for growth',
    'bulk_payments': 'Bulk payments',
    'api_integration': 'API integration',
    'dedicated_manager': 'Dedicated relationship manager',
    'starting_25_month': 'Starting from $25/month',
    'employee_cards': 'Employee cards',
    'expense_tracking': 'Expense tracking',
    'spending_controls': 'Spending controls',
    'rewards_program': 'Rewards program',
    'no_annual_fee': 'No annual fee',
    'letters_of_credit': 'Letters of credit',
    'documentary_collections': 'Documentary collections',
    'trade_guarantees': 'Trade guarantees',
    'supply_chain': 'Supply chain finance',
    'cash_pooling': 'Cash pooling',
    'sweep_accounts': 'Sweep accounts',
    'investment_management': 'Investment management',
    'custom_pricing': 'Custom pricing',
    'international_trade': 'International Trade',
    'international_trade_description': 'Global trade services and solutions',
    'investment_services_description': 'Professional investment management',
    'portfolio_management': 'Portfolio Management',
    'market_research': 'Market Research',
    'risk_assessment': 'Risk Assessment',
    'treasury_services_description': 'Corporate treasury and payment solutions',
    'liquidity_management': 'Liquidity Management',
    'fx_services': 'FX Services',
    'payment_solutions': 'Payment Solutions',
    'loan_services_description': 'Flexible lending options',
    'personal_loans': 'Personal Loans',
    'auto_loans': 'Auto Loans',
    'business_loans': 'Business Loans',
    'equipment_financing': 'Equipment Financing',
    'education_financing_description': 'Education financing for your future',
    'student_loans': 'Student Loans',
    'education_savings': 'Education Savings',
    'study_abroad_financing': 'Study Abroad Financing',
    'insurance_services_description': 'Comprehensive insurance products',
    'life_insurance': 'Life Insurance',
    'property_insurance': 'Property Insurance',
    'business_insurance': 'Business Insurance',
    'specialty_services': 'Specialty Services',
    'global_infrastructure': 'Global Infrastructure',
    'learn_more': 'Learn More',
    'explore_options': 'Explore Options',
    'comprehensive_solutions': 'Comprehensive financial solutions designed for individuals and businesses operating globally',

    // Admin Tools
    'create_transaction': 'Create Transaction',
    'create_transactions_description': 'Manually create transactions for customer accounts',
    'manual_adjustment': 'Manual Adjustment',
    'deposit_action': 'Deposit',
    'withdrawal_action': 'Withdrawal',
    'interest_action': 'Interest',
    'bonus_action': 'Bonus',
    'refund_action': 'Refund',
    'correction_action': 'Correction',

    // Add Money Methods
    'debit_card': 'Debit Card',
    'debit_card_desc': 'Instant transfer from your debit card',
    'bank_transfer': 'Bank Transfer',
    'bank_transfer_desc': 'Transfer from your bank account',
    'cash_deposit': 'Cash Deposit',
    'cash_deposit_desc': 'Deposit cash at World Bank branches',
    'one_to_three_business_days': '1-3 business days',
    'one_point_five_percent': '1.5%',
    'add_funds_to_account': 'Add funds to your World Bank account',
    'select_amount': 'Select Amount',
    'enter_custom_amount': 'Enter custom amount',
    'missing_information': 'Missing Information',
    'select_payment_and_amount': 'Please select a payment method and enter an amount.',
    'add_money_success': 'Successfully added',
    'add_money_via': 'via',
    'add_money_failed': 'Failed to add money. Please try again.',
    'select_payment_method': 'Select Payment Method',
    'enter_amount': 'Enter Amount',

    // Industries
    'industry_technology': 'Technology',
    'technology_desc': 'Fintech and software companies',
    'industry_healthcare': 'Healthcare',
    'healthcare_desc': 'Medical and pharmaceutical',
    'industry_manufacturing': 'Manufacturing',
    'manufacturing_desc': 'Industrial and production',
    'industry_real_estate': 'Real Estate',
    'real_estate_desc': 'Property development and investment',
    'industry_energy': 'Energy',
    'energy_desc': 'Oil, gas and renewable energy',
    'industry_retail': 'Retail',
    'retail_desc': 'E-commerce and traditional retail',
    'account_active': 'Active',
    'account_inactive': 'Inactive',
    'status_pending': 'Pending',
    'status_approved': 'Approved',
    'status_rejected': 'Rejected',
    'status_processing': 'Processing',
    'status_completed': 'Completed',
    'status_failed': 'Failed',
    'verified': 'Verified',
    'unverified': 'Unverified',
    'saving': 'Saving...',
    'save_changes': 'Save Changes',
    'transfer_processing': 'Processing Transfer',
    'please_wait_processing': 'Please wait while we process your transaction',
    'verifying_details': 'Verifying transfer details...',
    'security_validation_complete': 'Security validation complete',
    'processing_transaction': 'Processing transaction...',
    'transfer_processing_secure': 'Your transfer is being processed securely. This may take a few moments.',
    'access_admin_panel': 'Access Admin Panel',
    'creating_account': 'Creating Account...',
    'submitting': 'Submitting...',
    'copy_link': 'Copy Link',
    'copied': 'Copied!',
    'reference_id': 'Reference ID:',
    'amount_sent': 'Amount Sent:',
    'amount_received': 'Amount Received:',
    'exchange_rate': 'Exchange Rate:',
    'transfer_fee': 'Transfer Fee:',
    'completed_timestamp': 'Completed:',
    'select_chat_session': 'Select a chat session',
    'chat_with': 'Chat with',
    'failed_to_load': 'Failed to load',
    'failed_to_fetch': 'Failed to fetch',
    'pin_verification_failed': 'PIN verification failed',
    'confirm_password_label': 'Confirm Password',
    'agree_terms': 'You must agree to terms and conditions',
    'transfer_reference': 'Transfer Reference',
    'attempted': 'Attempted:',
    'reason': 'Reason:',
    'status': 'Status:',
    'security_verification_required': 'Security verification required',

    // Support & Help
    'help_center': 'Help Center',
    'contact_us': 'Contact Us',
    'privacy_policy': 'Privacy Policy',
    'copyright': '© 2025 World Bank',
    'terms_of_service': 'Terms of Service',
    'connect': 'Connect With Us',
    'secure_trusted_global': 'Secure • Trusted • Global',
    'submit_support_request': 'Submit Support Request',
    'subject': 'Subject',
    'category': 'Category',
    'select_issue_category': 'Select issue category',
    'priority': 'Priority',
    'select_priority_level': 'Select priority level',
    'description': 'Description',
    'submit_request': 'Submit Request',
    'contact_information': 'Contact Information',
    'phone_support': 'Phone Support',
    'email_support': 'Email Support',
    'response_within_24_hours': 'Response within 24 hours',
    'emergency_services': 'Emergency Services',
    'report_lost_stolen_card': 'Report Lost/Stolen Card',
    'dispute_transaction': 'Dispute Transaction',
    'freeze_account': 'Freeze Account',
    'submit_support_ticket': 'Submit Support Ticket',
    'exchange_page_not_found': 'Exchange Page Not Found',
    'the_exchange_page_is_currently_unavailable': 'The exchange page is currently unavailable. Please try again later.',
    'go_to_dashboard': 'Go to Dashboard',
    'support_ticket_submission_failed': 'Support Ticket Submission Failed',
    'your_support_ticket_could_not_be_submitted': 'Your support ticket could not be submitted. Please try again or contact us directly.',
    'preferences_saved': 'Preferences saved successfully.',

    // Add Money / Payment Methods
    'payment_method': 'Payment Method',
    'mobile_money': 'Mobile Money',
    'mobile_money_desc': 'Send to mobile numbers',
    'digital_wallet': 'Digital Wallet',
    'digital_wallet_desc': 'Secure digital payments',
    'add_money': 'Add Money',

    // Investment Portfolio
    'investment_portfolio': 'Investment Portfolio',
    'manage_investments': 'Manage Your Investments',
    'invest_now': 'Invest Now',
    'total_portfolio_value': 'Total Portfolio Value',
    'last_30_days': 'Last 30 Days',
    'market_overview': 'Market Overview',
    'stocks': 'Stocks',
    'bonds': 'Bonds',
    'crypto': 'Cryptocurrency',
    'forex': 'Foreign Exchange',
    'investment_actions': 'Investment Actions',
    'buy_stocks': 'Buy Stocks',
    'portfolio_review': 'Portfolio Review',
    'market_analysis': 'Market Analysis',
    'rebalance': 'Rebalance Portfolio',

    // Verification Center
    'manage_account_verification_status': 'Manage Account Verification Status',
    'account_security_level': 'Account Security Level',
    'fully_verified': 'Fully Verified',
    'total_verifications': 'Total Verifications',
    'all_verifications': 'All Verifications',
    'identity_verification': 'Identity Verification',
    'government_issued_id_verification': 'Government Issued ID',
    'submitted_documents': 'Submitted Documents',
    'email_verification': 'Email Verification',
    'confirm_email_address': 'Confirm Email Address',
    'phone_verification': 'Phone Verification',
    'verify_mobile_number': 'Verify Mobile Number',
    'address_verification': 'Address Verification',
    'proof_of_residence_verification': 'Proof of Residence',
    'income_verification': 'Income Verification',
    'employment_and_income_proof': 'Employment & Income Proof',
    'enhanced_due_diligence': 'Enhanced Due Diligence',
    'additional_verification_high_value': 'Additional Verification',
    'biometric_verification': 'Biometric Verification',
    'facial_recognition_fingerprint': 'Facial Recognition & Fingerprint',
    'under_review': 'Under Review',
    'tax_compliance': 'Tax Compliance',
    'tax_residency_status': 'Tax Residency Status',
    'upload_documents': 'Upload Documents',
    'regulatory_compliance': 'Regulatory Compliance',
    'verification_compliance_description': 'We comply with international banking regulations and standards',
    'know_your_customer_kyc': 'Know Your Customer (KYC)',
    'anti_money_laundering_aml': 'Anti-Money Laundering (AML)',
    'combating_financing_terrorism_cft': 'Combating Financing of Terrorism (CFT)',
    'international_banking_regulations': 'International Banking Regulations',

    // Banking Services (missing labels)
    'cash_management': 'Cash Management',
    'treasury_services': 'Treasury Services',
    'loan_services': 'Loan Services',
    'education_financing': 'Education Financing',
    'insurance_services': 'Insurance Services',

    // Business Banking
    'corporate_clients_label': 'Corporate Clients',
    'assets_under_mgmt_label': 'Assets Under Management',
  },
  zh: {
    // Login & Auth
    'world_bank': '世界银行',
    'international_banking_solutions': '国际银行解决方案',
    'sign_in': '登录',
    'access_your_secure_banking_portal': '访问您的安全银行门户',
    'email_address': '电子邮箱',
    'user_id_or_email': '用户ID或邮箱',
    'id_placeholder': '输入您的ID或邮箱',
    'password': '密码',
    'enter_password': '输入您的密码',
    'login_failed': '登录失败',
    'login_successful': '登录成功',
    'welcome_back': '欢迎回到世界银行',
    'invalid_pin': '无效的PIN。请重试。',
    'verification_failed': '验证失败。请重试。',
    'enter_pin': '输入PIN',
    'pin_verification': 'PIN验证',
    'enter_4_digit_pin': '输入您的4位PIN以继续',
    'signing_in': '登录中...',
    'security_center': '安全中心',
    'new_customer': '新客户？',
    'create_account': '创建账户',

    // Dashboard
    'dashboard': '仪表板',
    'dashboard.title': '仪表板',
    'dashboard.balance': '总余额',
    'dashboard.available': '可用余额',
    'dashboard.pending': '待处理交易',
    'dashboard.accounts': '我的账户',
    'dashboard.recent': '最近交易',
    'dashboard.transfer': '转账',
    'dashboard.deposit': '存款',
    'dashboard.withdraw': '取款',
    'dashboard.pay': '缴费',
    'balance': '余额',
    'account': '账户',
    'total_balance': '总余额',
    'available_balance': '可用余额',
    'quick_actions': '快速操作',
    'send_money': '转账',
    'add_money': '存款',
    'pay_bill': '缴费',
    'recent_activity': '最近活动',
    'view_all': '查看全部',

    // Transfer
    'transfer': '转账',
    'transfer.title': '转账',
    'transfer.amount': '金额',
    'transfer.recipient': '收款人',
    'transfer.account': '账号',
    'transfer.submit': '发送转账',
    'transfer.processing': '处理中',
    'transfer.success': '转账成功',
    'international_transfer': '国际转账',
    'international_transfer_title': '国际汇款',
    'international_transfer_desc': 'SWIFT网络·银行级安全·全球覆盖',
    'domestic_transfer': '国内转账',
    'domestic_transfer_title': '国内转账',
    'domestic_transfer_desc': '即时送达·无费用·24/7服务',
    'card_transfer_title': '卡转账',
    'card_transfer_desc': '借记卡/信用卡·即时送达',
    'mobile_money_title': '移动支付',
    'same_day': '当日',
    'minutes_to_hours': '分钟至小时',
    'account_number': '账户号码',
    'account_id': 'ID',
    'my_accounts': '我的账户',
    'amount': '金额',
    'recipient': '收款人',
    'welcome': 'Welcome Mr. 👋',
    'available': '可用余额',
    'checking_account': '主支票账户',
    'savings_account': '高收益储蓄账户',
    'investment_account': '投资组合账户',
    'send_money_worldwide': '安全地向全球发送资金',
    'request_money': '支付请求服务',
    'fund_account': '账户资金选项',
    'customer_support': '优质客户支持',
    'banking_alerts': '安全和交易提醒',
    'new_notifications': '未读通知',
    'download_reports': '财务报表下载',
    'currency_rates': '实时汇率',
    'portfolio_view': '投资组合分析',
    'recent_transactions': '交易历史',
    'salary_payment': '工资直接存款',
    'grocery_store': '零售购物交易',
    'investment_return': '投资组合回报',
    'processing': '交易处理中',
    'completed': '已完成',
    'pending': '待处理',
    'failed': '已失败',

    // Navigation
    'nav.home': '首页',
    'nav.transfer': '转账',
    'nav.cards': '卡片',
    'nav.profile': '个人资料',
    'nav.support': '客服',
    'home': '首页',
    'cards': '卡片',
    'profile': '个人资料',
    'support': '客服',
    'history': '历史记录',

    // Cards
    'my_cards': '我的卡片',
    'manage_cards': '管理您的信用卡和借记卡',
    'add_card': '添加卡片',
    'card_settings': '卡片设置',
    'lock_card': '锁定卡片',
    'unlock_card': '解锁卡片',
    'view_details': '查看详情',
    'manage': '管理',

    // Common
    'loading': '加载中...',
    'common.loading': '加载中...',
    'pin_verification_required': 'PIN验证必需',
    'enter_pin_complete_login': '输入PIN完成登录',
    'security_pin': '安全PIN',
    'cancel': '取消',
    'verify_pin': '验证PIN',
    'common.error': '错误',
    'common.success': '成功',
    'common.cancel': '取消',
    'common.confirm': '确认',
    'common.close': '关闭',
    'common.save': '保存',
    'common.edit': '编辑',
    'common.delete': '删除',
    'save': '保存',
    'edit': '编辑',
    'delete': '删除',
    'close': '关闭',
    'confirm': '确认',
    'continue': '继续',
    'back': '返回',
    'next': '下一步',
    'submit': '提交',
    'error': '错误',
    'success': '成功',
    'warning': '警告',
    'info': '信息',

    // International Banking
    'international_banking': '国际银行',
    'international_transfers': '国际转账',
    'currency_exchange': '外汇兑换',
    'cross_border_payments': '跨境支付',
    'swift_transfers': 'SWIFT转账',
    'correspondent_banking': '代理银行',
    'foreign_exchange': '外汇',
    'trade_finance': '贸易融资',
    'letter_of_credit': '信用证',
    'wire_transfers': '电汇',
    'multi_currency_accounts': '多币种账户',
    'exchange_rates': '汇率',
    'international_compliance': '国际合规',
    'anti_money_laundering': '反洗钱 (AML)',
    'know_your_customer': '了解您的客户 (KYC)',
    'sanctions_screening': '制裁筛查',
    'regulatory_reporting': '监管报告',

    // Account & Profile
    'verified_account': '已验证账户',
    'account_preferences': '账户偏好设置',
    'manage_account_settings': '管理您的账户设置和偏好',
    'notification_preferences': '通知偏好',
    'email_notifications': '邮件通知',
    'sms_notifications': '短信通知',
    'push_notifications': '推送通知',
    'privacy_settings': '隐私设置',
    'show_balance': '显示余额',
    'two_factor_auth': '双重身份验证',
    'display_preferences': '显示偏好',
    'preferred_currency': '首选货币',
    'language': '语言',
    'security_settings': '安全设置',
    'session_timeout': '会话超时',
    'biometric_auth': '生物识别认证',
    'save_preferences': '保存偏好设置',
    'phone': '电话号码',
    'profession': '职业',
    'online': '在线',
    'authenticated': '已认证',
    'no_credit_cards': '无信用卡',
    'you_dont_have_any_credit_cards_yet': '您尚未拥有任何信用卡。',
    'apply_for_card': '申请卡片',
    'mobile_pay': '移动支付',
    'no_recent_transactions_available': '暂无最近交易',
    'prof': '个人',
    'receive': '接收',
    'live_chat': '在线客服',
    'statements': '对账单',
    'exchange': '外汇',
    'investments': '投资',
    'vs_last_month': '与上月相比',
    'processing_transfer': '转账处理中',
    'send_amount': '发送金额',
    'profile_settings': '个人资料设置',
    'view_your_profile_information_and_account_details': '查看您的个人资料信息和账户详情',
    'profile_information': '个人信息',
    'secure_profile': '安全资料',
    'address_information': '地址信息',
    'address': '地址',
    'postal_code': '邮政编码',
    'city': '城市',
    'country': '国家',
    'select_country': '选择国家',
    'transfer_pin_settings': '转账PIN设置',
    'contact_customer_support_to_request_pin_changes': '联系客户支持请求PIN更改',
    'admin_only': '仅限管理员',
    'admin_will_review_shortly': '我们的客户支持团队将很快审查您的请求',
    'two_factor_authentication': '双重身份验证',
    'add_an_extra_layer_of_security': '添加额外的安全层',
    'enabled': '已启用',
    'session_security': '会话安全',
    'automatic_logout_and_session_management': '自动注销和会话管理',
    'active': '活跃',
    'account_actions': '账户操作',
    'verification_center': '验证中心',
    'need_to_update_your_profile_information': '需要更新您的个人资料信息？请联系我们的客户支持团队寻求帮助。',
    'contact_support': '联系支持',
    'full_name': '全名',
    'nationality': '国籍',
    'annual_income': '年收入',

    // Transfer Details
    'transfer_details': '转账详情',
    'transfer_amount': '转账金额 (美元)',
    'recipient_information': '收款人信息',
    'recipient_name': '收款人姓名',
    'street_address': '街道地址',
    'bank_details': '银行详情',
    'bank_name': '银行名称',
    'swift_code': 'SWIFT代码',
    'iban': '国际银行账号',
    'routing_number': '路由号码',
    'account_details': '账户详情',
    'confirm_account': '确认账户号码',
    'verify_details': '验证详情',
    'transfer_summary': '转账摘要',
    'estimated_fee': '估计费用',
    'total_amount': '总金额',
    'international_wire': '国际汇款',
    'fee': '费用',
    'time': '时间',
    'limit': '限额',
    'select_transfer_method': '选择转账方式',

    // Business Banking
    'business_banking_title': '商业银行解决方案',
    'get_started': '开始使用',
    'contact_specialist': '联系专家',
    'global_capabilities': '全球商业银行能力',
    'countries_served': '服务国家',
    'currencies_supported': '支持的货币',
    'corporate_clients': '企业客户',
    'assets_under_management': '管理资产',
    'business_accounts': '商业账户',
    'tailored_accounts': '为各种规模企业量身定制的账户',
    'corporate_cards': '公司卡',
    'expense_management': '费用管理和公司信用解决方案',
    'trade_finance_title': '贸易融资',
    'international_trade_financing': '国际贸易融资解决方案',
    'treasury_services_title': '资金库服务',
    'cash_management_desc': '现金管理和流动性解决方案',

    // Banking Services
    'banking_services': '银行服务',
    'personal_banking': '个人银行业务',
    'business_banking': '企业银行业务',
    'investment_services': '投资服务',
    'loans_credit': '贷款与信贷',
    'checking_accounts': '支票账户',
    'checking_description': '具有竞争性利率的安全支票账户',
    'no_minimum_balance': '无最低余额',
    'free_atm_worldwide': '全球免费ATM',
    'mobile_banking': '手机银行',
    'savings_accounts': '储蓄账户',
    'savings_description': '高收益储蓄账户，利率优惠',
    'high_apy': '高年利率',
    'no_monthly_fees': '无月费',
    'automatic_savings': '自动转账',
    'credit_cards': '信用卡',
    'credit_cards_description': '带有独家优势的优质信用卡',
    'no_foreign_fees': '无外币费用',
    'travel_rewards': '旅游奖励',
    'purchase_protection': '购物保护',
    'mortgage_services': '抵押服务',
    'mortgage_description': '为您的梦想家园提供竞争性抵押利率',
    'competitive_rates': '竞争性利率',
    'multiple_currencies': '多种货币',
    'expert_guidance': '专家指导',
    'business_banking_description': '完整的业务银行解决方案，助力增长',
    'bulk_payments': '批量支付',
    'api_integration': 'API集成',
    'dedicated_manager': '专属关系经理',
    'starting_25_month': '起价$25/月',
    'employee_cards': '员工卡',
    'expense_tracking': '费用跟踪',
    'spending_controls': '支出控制',
    'rewards_program': '奖励计划',
    'no_annual_fee': '无年费',
    'letters_of_credit': '信用证',
    'documentary_collections': '单据托收',
    'trade_guarantees': '贸易担保',
    'supply_chain': '供应链融资',
    'cash_pooling': '资金池',
    'sweep_accounts': '扫账户',
    'investment_management': '投资管理',
    'custom_pricing': '定制价格',
    'international_trade': '国际贸易',
    'international_trade_description': '全球贸易服务和解决方案',
    'investment_services_description': '专业投资管理',
    'portfolio_management': '投资组合管理',
    'market_research': '市场研究',
    'risk_assessment': '风险评估',
    'treasury_services_description': '公司资金库和支付解决方案',
    'liquidity_management': '流动性管理',
    'fx_services': '外汇服务',
    'payment_solutions': '支付解决方案',
    'loan_services_description': '灵活的贷款选项',
    'personal_loans': '个人贷款',
    'auto_loans': '汽车贷款',
    'business_loans': '商业贷款',
    'equipment_financing': '设备融资',
    'education_financing_description': '为您的未来提供教育融资',
    'student_loans': '学生贷款',
    'education_savings': '教育储蓄',
    'study_abroad_financing': '出国留学融资',
    'insurance_services_description': '全面的保险产品',
    'life_insurance': '人寿保险',
    'property_insurance': '财产保险',
    'business_insurance': '商业保险',
    'specialty_services': '专业服务',
    'global_infrastructure': '全球基础设施',
    'learn_more': '了解更多',
    'explore_options': '探索选项',
    'comprehensive_solutions': '为在全球范围内开展业务的个人和企业设计的全面金融解决方案',

    // Admin Tools
    'create_transaction': '创建交易',
    'create_transactions_description': '为客户账户手动创建交易',
    'manual_adjustment': '手动调整',
    'deposit_action': '存款',
    'withdrawal_action': '取款',
    'interest_action': '利息',
    'bonus_action': '奖金',
    'refund_action': '退款',
    'correction_action': '更正',

    // Add Money Methods
    'debit_card': '借记卡',
    'debit_card_desc': '从您的借记卡即时转账',
    'bank_transfer': '银行转账',
    'bank_transfer_desc': '从您的银行账户转账',
    'cash_deposit': '现金存款',
    'cash_deposit_desc': '在世界银行分行存入现金',
    'mobile_money': '移动支付',
    'free': '免费',
    'one_to_three_business_days': '1-3个工作日',
    'one_point_five_percent': '1.5%',
    'add_funds_to_account': '向您的世界银行账户添加资金',
    'select_amount': '选择金额',
    'enter_custom_amount': '输入自定义金额',
    'missing_information': '信息不完整',
    'select_payment_and_amount': '请选择支付方式并输入金额。',
    'add_money_success': '成功添加',
    'add_money_via': '通过',
    'add_money_failed': '添加资金失败。请重试。',
    'select_payment_method': '选择支付方式',
    'enter_amount': '输入金额',

    // Investment Portfolio
    'investment_portfolio': '投资组合',
    'manage_investments': '管理您的投资',
    'invest_now': '立即投资',
    'total_portfolio_value': '投资组合总价值',
    'last_30_days': '最近30天',
    'market_overview': '市场概览',
    'stocks': '股票',
    'bonds': '债券',
    'crypto': '加密货币',
    'forex': '外汇',
    'investment_actions': '投资操作',
    'buy_stocks': '购买股票',
    'portfolio_review': '投资组合评论',
    'market_analysis': '市场分析',
    'rebalance': '重新平衡投资组合',

    // Verification Center
    'manage_account_verification_status': '管理账户验证状态',
    'account_security_level': '账户安全级别',
    'fully_verified': '完全验证',
    'total_verifications': '总验证数',
    'all_verifications': '所有验证',
    'identity_verification': '身份验证',
    'government_issued_id_verification': '政府签发身份证',
    'submitted_documents': '已提交文件',
    'email_verification': '电子邮件验证',
    'confirm_email_address': '确认电子邮件地址',
    'phone_verification': '电话验证',
    'verify_mobile_number': '验证手机号码',
    'address_verification': '地址验证',
    'proof_of_residence_verification': '居住证明',
    'income_verification': '收入验证',
    'employment_and_income_proof': '就业和收入证明',
    'enhanced_due_diligence': '加强尽职调查',
    'additional_verification_high_value': '附加验证',
    'biometric_verification': '生物识别验证',
    'facial_recognition_fingerprint': '面部识别和指纹',
    'under_review': '审核中',
    'tax_compliance': '税务合规',
    'tax_residency_status': '税务居住地状态',
    'upload_documents': '上传文件',
    'regulatory_compliance': '监管合规',
    'verification_compliance_description': '我们遵守国际银行法规和标准',
    'know_your_customer_kyc': '了解你的客户 (KYC)',
    'anti_money_laundering_aml': '反洗钱 (AML)',
    'combating_financing_terrorism_cft': '打击恐怖融资 (CFT)',
    'international_banking_regulations': '国际银行法规',

    // Banking Services (missing labels)
    'cash_management': '现金管理',
    'treasury_services': '资金库服务',
    'loan_services': '贷款服务',
    'education_financing': '教育融资',
    'insurance_services': '保险服务',

    // Business Banking
    'corporate_clients_label': '企业客户',
    'assets_under_mgmt_label': '管理资产',

    // Industries
    'industry_technology': '科技',
    'technology_desc': '金融科技和软件公司',
    'industry_healthcare': '医疗',
    'healthcare_desc': '医疗和制药',
    'industry_manufacturing': '制造',
    'manufacturing_desc': '工业和生产',
    'industry_real_estate': '房地产',
    'real_estate_desc': '房产开发和投资',
    'industry_energy': '能源',
    'energy_desc': '石油、天然气和可再生能源',
    'industry_retail': '零售',
    'retail_desc': '电子商务和传统零售',
    'account_active': '活跃',
    'account_inactive': '不活跃',
    'status_pending': '待处理',
    'status_approved': '已批准',
    'status_rejected': '已拒绝',
    'status_processing': '处理中',
    'status_completed': '已完成',
    'status_failed': '失败',
    'verified': '已验证',
    'unverified': '未验证',
    'saving': '保存中...',
    'save_changes': '保存更改',
    'transfer_processing': '正在处理转账',
    'please_wait_processing': '请等待我们处理您的交易',
    'verifying_details': '正在验证转账详情...',
    'security_validation_complete': '安全验证完成',
    'processing_transaction': '处理交易中...',
    'transfer_processing_secure': '您的转账正在安全处理中。这可能需要几分钟。',
    'access_admin_panel': '访问管理员面板',
    'creating_account': '创建账户中...',
    'submitting': '提交中...',
    'copy_link': '复制链接',
    'copied': '已复制!',
    'reference_id': '参考ID:',
    'amount_sent': '发送金额:',
    'amount_received': '收到金额:',
    'exchange_rate': '汇率:',
    'transfer_fee': '转账费用:',
    'completed_timestamp': '已完成:',
    'transaction_completed': '交易已完成',
    'select_chat_session': '选择聊天会话',
    'chat_with': '与...聊天',
    'failed_to_load': '加载失败',
    'failed_to_fetch': '获取失败',
    'pin_verification_failed': 'PIN验证失败',
    'confirm_password_label': '确认密码',
    'agree_terms': '您必须同意条款和条件',
    'transfer_reference': '转账参考号',
    'attempted': '尝试时间:',
    'reason': '原因:',
    'status': '状态:',
    'security_verification_required': '需要安全验证',

    // Support & Help
    'help_center': '帮助中心',
    'contact_us': '联系我们',
    'privacy_policy': '隐私政策',
    'copyright': '© 2025 世界银行',
    'terms_of_service': '服务条款',
    'connect': '与我们联系',
    'secure_trusted_global': '安全 • 可信 • 全球',
    'submit_support_request': '提交支持请求',
    'subject': '主题',
    'category': '类别',
    'select_issue_category': '选择问题类别',
    'priority': '优先级',
    'select_priority_level': '选择优先级级别',
    'description': '描述',
    'submit_request': '提交请求',
    'contact_information': '联系信息',
    'phone_support': '电话支持',
    'email_support': '邮件支持',
    'response_within_24_hours': '24小时内回复',
    'emergency_services': '紧急服务',
    'report_lost_stolen_card': '报告卡片丢失/被盗',
    'dispute_transaction': '交易争议',
    'freeze_account': '冻结账户',
    'submit_support_ticket': '提交支持工单',
    'exchange_page_not_found': '未找到兑换页面',
    'the_exchange_page_is_currently_unavailable': '兑换页面目前不可用。请稍后再试。',
    'go_to_dashboard': '转到仪表板',
    'support_ticket_submission_failed': '支持工单提交失败',
    'your_support_ticket_could_not_be_submitted': '您的支持工单未能提交。请重试或直接联系我们。',
    'preferences_saved': '偏好设置已保存。'
  }
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const validLanguages: Language[] = ['en', 'es', 'fr', 'de', 'zh', 'ar', 'pt', 'ru', 'ja', 'hi'];

// Auto-detect user's region and language
function detectUserLanguage(): Language {
  const urlParams = new URLSearchParams(window.location.search);
  const urlLang = urlParams.get('lang') as Language;
  if (urlLang && validLanguages.includes(urlLang)) {
    return urlLang;
  }

  const savedLang = localStorage.getItem('worldbank_language') as Language;
  if (savedLang && validLanguages.includes(savedLang)) {
    return savedLang;
  }

  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('es')) return 'es';
  if (browserLang.startsWith('fr')) return 'fr';
  if (browserLang.startsWith('de')) return 'de';
  if (browserLang.startsWith('ar')) return 'ar';
  if (browserLang.startsWith('pt')) return 'pt';
  if (browserLang.startsWith('ru')) return 'ru';
  if (browserLang.startsWith('ja')) return 'ja';
  if (browserLang.startsWith('hi')) return 'hi';
  if (browserLang.startsWith('zh')) return 'zh';

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (timezone.includes('Shanghai') || timezone.includes('Beijing') || timezone.includes('Hong_Kong')) {
    return 'zh';
  }
  if (timezone.includes('Madrid') || timezone.includes('Buenos_Aires') || timezone.includes('Mexico')) {
    return 'es';
  }
  if (timezone.includes('Paris')) return 'fr';
  if (timezone.includes('Berlin')) return 'de';
  if (timezone.includes('Tokyo')) return 'ja';
  if (timezone.includes('Kolkata')) return 'hi';
  if (timezone.includes('Dubai') || timezone.includes('Riyadh') || timezone.includes('Cairo')) return 'ar';
  if (timezone.includes('Sao_Paulo')) return 'pt';
  if (timezone.includes('Moscow')) return 'ru';

  return 'en';
}

// Pre-build inverse map: lowercase English phrase -> translation key
const englishPhraseToKey: Record<string, string> = {};
const populateInverse = (dict: Record<string, string>) => {
  if (!dict) return;
  for (const [k, v] of Object.entries(dict)) {
    if (typeof v === 'string' && v.trim()) {
      const cleanVal = v.toLowerCase().trim();
      if (!englishPhraseToKey[cleanVal]) {
        englishPhraseToKey[cleanVal] = k;
      }
    }
  }
};
if ((translations as any)['en']) populateInverse((translations as any)['en']);
if (commonTranslations['en']) populateInverse(commonTranslations['en']);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => detectUserLanguage());

  useEffect(() => {
    startUniversalDomTranslator(language);
  }, [language]);

  const changeLanguage = (newLang: Language) => {
    setLanguage(newLang);
    try {
      localStorage.setItem('worldbank_language', newLang);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = newLang;
        document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
      }
    } catch (e) {
      console.warn('Could not persist language preference:', e);
    }
  };

  const t = (key: string): string => {
    if (!key) return '';

    const cleanInput = String(key).trim();
    const cleanLower = cleanInput.toLowerCase();

    // 1. Comprehensive Regional Dictionary lookup
    const compDict = comprehensiveTranslations[language];
    if (compDict && compDict[cleanInput]) return compDict[cleanInput];
    if (compDict && compDict[cleanLower]) return compDict[cleanLower];

    // 2. Direct lookup in primary dictionary
    const langDict = (translations as any)[language];
    if (langDict && langDict[cleanInput]) return langDict[cleanInput];

    // 3. Direct lookup in common dictionary
    const commonDict = commonTranslations[language];
    if (commonDict && commonDict[cleanInput]) return commonDict[cleanInput];

    // 4. Normalized key lookup (e.g., "Total Balance" -> "total_balance", "Recent Transactions" -> "recent_transactions")
    const norm = cleanLower.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (compDict && compDict[norm]) return compDict[norm];
    if (langDict && langDict[norm]) return langDict[norm];
    if (commonDict && commonDict[norm]) return commonDict[norm];

    // 5. Dot-notation or underscore aliases
    const dotted = norm.replace(/_/g, '.');
    if (langDict && langDict[dotted]) return langDict[dotted];
    if (commonDict && commonDict[dotted]) return commonDict[dotted];

    // 6. Natural Language Phrase translation via DOM translator engine
    if (language !== 'en') {
      const naturalTranslated = translateString(cleanInput, language);
      if (naturalTranslated && naturalTranslated !== cleanInput) {
        return naturalTranslated;
      }
    }

    // 7. English phrase to key reverse mapping (translates English natural phrases into current language)
    if (language !== 'en') {
      const mappedKey = englishPhraseToKey[cleanLower] || englishPhraseToKey[norm];
      if (mappedKey) {
        if (compDict && compDict[mappedKey]) return compDict[mappedKey];
        if (langDict && langDict[mappedKey]) return langDict[mappedKey];
        if (commonDict && commonDict[mappedKey]) return commonDict[mappedKey];
      }
    }

    // 8. Fallback to English primary dictionary
    const enComp = comprehensiveTranslations['en'];
    if (enComp && enComp[cleanInput]) return enComp[cleanInput];
    if (enComp && enComp[norm]) return enComp[norm];

    const enDict = (translations as any)['en'];
    if (enDict && enDict[cleanInput]) return enDict[cleanInput];
    if (enDict && enDict[norm]) return enDict[norm];
    if (enDict && enDict[dotted]) return enDict[dotted];

    // 9. Fallback to English common dictionary
    const enCommon = commonTranslations['en'];
    if (enCommon && enCommon[cleanInput]) return enCommon[cleanInput];
    if (enCommon && enCommon[norm]) return enCommon[norm];
    if (enCommon && enCommon[dotted]) return enCommon[dotted];

    // 10. Human-friendly title formatting for any leftover snake_case or dotted keys
    if (cleanInput.includes('_') || cleanInput.includes('.')) {
      return cleanInput
        .replace(/[._]+/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }

    return cleanInput;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t, supportedLanguages }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
