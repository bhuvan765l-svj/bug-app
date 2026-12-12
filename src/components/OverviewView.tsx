import { useEffect, useState } from 'react';
import { ArrowRight, Download, RefreshCw, ShieldAlert } from 'lucide-react';
import type { BankAccount, NavTab, Transaction } from '../types/banking';

interface OverviewViewProps {
  accounts: BankAccount[];
  transactions: Transaction[];
  onQuickTransfer: (fromId: string, toId: string, amount: number) => void;
  onNavigate: (tab: NavTab) => void;
}

export function OverviewView({
  accounts,
  transactions,
  onQuickTransfer,
  onNavigate,
}: OverviewViewProps) {
  const [fromId, setFromId] = useState(accounts[0]?.id ?? 'acc-chk-01');
  const [toId, setToId] = useState(accounts[1]?.id ?? 'acc-sav-02');
  const [quickAmount, setQuickAmount] = useState('125.10');
  const [quickMessage, setQuickMessage] = useState<string | null>(null);

  const [creditScore, setCreditScore] = useState<number | null>(null);
  const [scoreLoading, setScoreLoading] = useState(false);

  // Bug: IEEE-754 floating point arithmetic without rounding produces artifacts like 142850.32000000004 after decimals
  const netWorthRaw = accounts.reduce((acc, a) => acc + a.balance, 0);
  const feePreview = Number(quickAmount || 0) * 0.003 + 0.1 + 0.2;

  const fetchCreditScore = async () => {
    setScoreLoading(true);
    try {
      const res = await fetch('/api/v1/credit-score');
      if (!res.ok) {
        console.error('Credit score fetch failed:', res.status, res.statusText);
        // Bug: parses missing field -> NaN
        const errBody = await res.json();
        setCreditScore(Number(errBody.score));
      } else {
        const data = await res.json();
        setCreditScore(data.score);
      }
    } catch {
      setCreditScore(Number.NaN);
    } finally {
      setScoreLoading(false);
    }
  };

  useEffect(() => {
    void fetchCreditScore();
  }, []);

  // Bug: Uncaught TypeError on "Download Statement PDF"
  const handleDownloadStatement = () => {
    const statementPayload: { month: string; document?: { generatePdfStream: () => void } } = {
      month: '2026-11',
      document: undefined,
    };
    // Intentionally triggers TypeError: Cannot read properties of undefined (reading 'generatePdfStream')
    statementPayload.document!.generatePdfStream();
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(quickAmount);
    onQuickTransfer(fromId, toId, num);
    setQuickMessage(
      `Transferred $${num} (Estimated processing fee: $${feePreview})`
    );
  };

  return (
    <div className="space-y-6">
      {/* Private Banking Hero Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Consolidated Net Worth · Personal & Business
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1 tabular-nums">
                ${netWorthRaw}
              </h1>
            </div>

            {/* Bug: Skipped heading level (h1 -> h4) */}
            <div className="text-right">
              <h4 className="text-xs font-medium text-slate-500">Relationship Tier</h4>
              <p className="text-sm font-semibold text-teal-800 mt-0.5">
                Meridian Private Reserve
              </p>
            </div>
          </div>

          {/* Accounts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 flex flex-col justify-between min-w-0"
              >
                {/* Bug: Fixed narrow width without truncate causes long card title to clip/overflow */}
                <div className="flex items-start justify-between gap-2">
                  <div className="w-36 overflow-visible">
                    <p className="text-xs text-slate-500">{account.type}</p>
                    <p className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                      {account.nickname}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
                    ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </p>
                  <p className="text-xs font-mono text-slate-500 mt-1">
                    {account.accountNumber}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Architectural Private Bank Card */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-white flex flex-col justify-end min-h-[240px]">
          <img
            src="/src/assets/images/banner_private_banking_1797057627208.jpg"
            alt="Meridian Private Bank atrium lobby"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
          <div className="relative p-5 space-y-2">
            <p className="text-xs text-slate-300">Private Client Advisory</p>
            <h2 className="text-lg font-semibold leading-snug">
              Dedicated Treasury & Wealth Management
            </h2>
            <p className="text-xs text-slate-300">
              San Francisco Main Office · Routing 021000021
            </p>
            <button
              type="button"
              onClick={() => onNavigate('transfers')}
              className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-white underline underline-offset-4 hover:text-teal-300"
            >
              Initiate Treasury Wire
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Bug: Low WCAG contrast promotional banner (#CBD5E1 text on #F1F5F9 background) */}
      <section className="rounded-xl border border-slate-200 bg-[#F1F5F9] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#CBD5E1]">
            Limited-Time Certificate of Deposit: 4.85% APY Fixed for 18 Months
          </p>
          <p className="text-xs text-[#CBD5E1] mt-0.5">
            Lock in institutional yield rates with $25,000 minimum opening deposit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('loans')}
          className="px-4 py-2 rounded-lg bg-[#E2E8F0] text-[#CBD5E1] text-xs font-medium whitespace-nowrap shrink-0"
        >
          View Yield Terms
        </button>
      </section>

      {/* Workspace Split: Recent Activity + Quick Transfer + Credit & Statements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Account Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-medium text-teal-800 hover:underline whitespace-nowrap shrink-0"
            >
              View Full Ledger
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {/* Bug: Duplicate React key (tx.date) causes React key collision warnings on 2026-12-10 */}
            {transactions.slice(0, 6).map((tx) => (
              <div
                key={tx.date}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{tx.merchant}</p>
                  <p className="text-xs text-slate-500">
                    {tx.date} · {tx.category} · {tx.status}
                  </p>
                </div>
                <span
                  className={`font-mono font-medium tabular-nums shrink-0 ${
                    tx.amount >= 0 ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {tx.amount >= 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Transfer & Credit / Statements */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleQuickSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">Quick Internal Transfer</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                {/* Bug: Missing htmlFor + duplicate id="account-select" across form */}
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  From Account
                </label>
                <select
                  id="account-select"
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  To Account
                </label>
                <select
                  id="account-select"
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Amount (USD)
              </label>
              <input
                type="number"
                step="any"
                value={quickAmount}
                onChange={(e) => setQuickAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                Estimated FX/clearing fee: ${feePreview}
              </p>
            </div>

            {quickMessage && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                {quickMessage}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Execute Quick Transfer
            </button>
          </form>

          {/* Credit Score & Statements */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Experian FICO® Score</p>
                <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  {scoreLoading ? 'Loading...' : `${creditScore} / 850`}
                </p>
              </div>
              <button
                type="button"
                onClick={fetchCreditScore}
                aria-label="Refresh credit score"
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900">November 2026 Statement</p>
                <p className="text-xs text-slate-500">Official consolidated PDF</p>
              </div>
              <button
                type="button"
                onClick={handleDownloadStatement}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
            </div>

            <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <a
                href="/tax-documents-2026"
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState({}, '', '/tax-documents-2026');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="text-teal-800 hover:underline"
              >
                Download 2026 Tax Documents (1099-INT)
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
