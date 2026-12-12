export type NavTab =
  | 'overview'
  | 'transfers'
  | 'transactions'
  | 'bills'
  | 'loans'
  | 'cards'
  | 'security';

export interface BankAccount {
  id: string;
  name: string;
  nickname: string;
  accountNumber: string;
  routingNumber: string;
  type: 'Checking' | 'Savings' | 'Credit' | 'Treasury';
  balance: number;
  availableBalance: number;
  apy?: number;
  creditLimit?: number;
}

export interface Transaction {
  id: string;
  accountId: string;
  date: string;
  merchant: string;
  category: 'Payroll' | 'Utilities' | 'Wire' | 'Dining' | 'Software' | 'Transfer' | 'Mortgage';
  amount: number;
  status: 'Posted' | 'Pending' | 'Flagged';
  reference: string;
  rawPayload?: string;
}

export interface BillPayee {
  id: string;
  name: string;
  category: string;
  accountMask: string;
  amountDue: number;
  dueDate: string;
  autopay: boolean;
  logoUrl?: string;
}

export interface BankCard {
  id: string;
  name: string;
  network: 'Visa' | 'Mastercard';
  last4: string;
  expiry: string;
  cvv: string;
  frozen: boolean;
  dailyLimit: number;
  spentToday: number;
  securityMeta: {
    token: string;
    riskTier: string;
  } | null;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  ssnMasked: string;
  ssnRaw: string;
  twoFactorEnabled: boolean;
  paperlessStatements: boolean;
}

export interface PlantedBugItem {
  id: string;
  category:
    | 'Financial Logic'
    | 'Runtime / Console'
    | 'Network / API'
    | 'UI / Layout'
    | 'Accessibility'
    | 'Form Validation'
    | 'Navigation / Controls'
    | 'Security Hygiene';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  location: string;
  title: string;
  repro: string;
}
