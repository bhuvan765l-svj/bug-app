import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Calculator,
  CreditCard,
  FileSpreadsheet,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { BillPayView } from './components/BillPayView';
import { CardsView } from './components/CardsView';
import { LoansView } from './components/LoansView';
import { OverviewView } from './components/OverviewView';
import { QaManifestView } from './components/QaManifestView';
import { SecurityView } from './components/SecurityView';
import { TransactionsView } from './components/TransactionsView';
import { TransfersView } from './components/TransfersView';
import {
  INITIAL_ACCOUNTS,
  INITIAL_BILLS,
  INITIAL_CARDS,
  INITIAL_PROFILE,
  INITIAL_TRANSACTIONS,
} from './data/bankingData';
import type { BankAccount, BankCard, BillPayee, NavTab, Transaction, UserProfile } from './types/banking';

declare global {
  interface Window {
    __MERIDIAN_DEBUG__?: Record<string, unknown>;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [accounts, setAccounts] = useState<BankAccount[]>(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [bills, setBills] = useState<BillPayee[]>(INITIAL_BILLS);
  const [cards, setCards] = useState<BankCard[]>(INITIAL_CARDS);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [routePath, setRoutePath] = useState(() => window.location.pathname);
  const [advisorOpen, setAdvisorOpen] = useState(false);

  const isManifestMode =
    new URLSearchParams(window.location.search).get('qa') === 'manifest';

  useEffect(() => {
    const onPopState = () => setRoutePath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Intentional Security & Network/Console bugs on app bootstrap
  useEffect(() => {
    if (isManifestMode) return;

    // Bug: Stores unmasked SSN, CVV, and internal token in localStorage & window debug object
    const sessionLeak = {
      user: INITIAL_PROFILE.fullName,
      ssn: INITIAL_PROFILE.ssnRaw,
      primaryCardCvv: INITIAL_CARDS[1].cvv,
      bearerToken: 'mrd_live_9918273645_secret_session',
    };
    localStorage.setItem('meridian_user_session', JSON.stringify(sessionLeak));
    window.__MERIDIAN_DEBUG__ = sessionLeak;
    console.info('Meridian session initialized:', sessionLeak);

    // Bug: Calls /api/v1/fx-rates which returns HTTP 503 and causes unhandled promise rejection
    fetch('/api/v1/fx-rates').then((res) => {
      if (!res.ok) {
        return Promise.reject(
          new Error(`FX Rate Sync Failed (${res.status} ${res.statusText})`)
        );
      }
      return res.json();
    });
  }, [isManifestMode]);

  if (isManifestMode) {
    return <QaManifestView />;
  }

  const handleInternalTransfer = (
    fromId: string,
    toId: string,
    amount: number,
    memo = 'Internal Account Transfer'
  ) => {
    // Bug: Allows negative transfers and self-transfers (fromId === toId inflates balance)
    setAccounts((prev) =>
      prev.map((acc) => {
        if (fromId === toId && acc.id === fromId) {
          return {
            ...acc,
            balance: acc.balance + amount,
            availableBalance: acc.availableBalance + amount,
          };
        }
        if (acc.id === fromId) {
          return {
            ...acc,
            balance: acc.balance - amount,
            availableBalance: acc.availableBalance - amount,
          };
        }
        if (acc.id === toId) {
          return {
            ...acc,
            balance: acc.balance + amount,
            availableBalance: acc.availableBalance + amount,
          };
        }
        return acc;
      })
    );

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      accountId: fromId,
      date: '2026-12-11',
      merchant: memo || 'Internal Transfer',
      category: 'Transfer',
      amount: -amount,
      status: 'Posted',
      reference: `TRF-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleDomesticWire = (
    fromId: string,
    recipient: string,
    routing: string,
    amount: number
  ) => {
    // Bug: Checks amount without adding the $25.00 outgoing wire fee, allowing unintended overdraft
    const source = accounts.find((a) => a.id === fromId);
    if (!source || amount > source.balance) {
      return;
    }

    const totalDebit = amount + 25;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === fromId
          ? {
              ...acc,
              balance: acc.balance - totalDebit,
              availableBalance: acc.availableBalance - totalDebit,
            }
          : acc
      )
    );

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        accountId: fromId,
        date: '2026-12-11',
        merchant: `Wire: ${recipient} (ABA ${routing})`,
        category: 'Wire',
        amount: -totalDebit,
        status: 'Pending',
        reference: `WIR-${Math.floor(1000 + Math.random() * 9000)}`,
        rawPayload: "{channel: 'FEDWIRE', unclosed: true",
      },
      ...prev,
    ]);
  };

  const handlePayBill = (billId: string, amount: number, scheduleDate: string, memo: string) => {
    setBills((prev) =>
      prev.map((b) => (b.id === billId ? { ...b, amountDue: Math.max(0, b.amountDue - amount) } : b))
    );
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        accountId: 'acc-chk-01',
        date: scheduleDate,
        merchant: `Bill Pay (${memo || 'Standard'})`,
        category: 'Utilities',
        amount: -amount,
        status: 'Pending',
        reference: `BIL-${Math.floor(1000 + Math.random() * 9000)}`,
      },
      ...prev,
    ]);
  };

  const handleToggleFreeze = (cardId: string) => {
    setCards((prev) =>
      prev.map((card) => (card.id === cardId ? { ...card, frozen: !card.frozen } : card))
    );
  };

  const navItems: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
    { id: 'transactions', label: 'Transactions', icon: FileSpreadsheet },
    { id: 'bills', label: 'Bill Pay', icon: Receipt },
    { id: 'loans', label: 'Loans', icon: Calculator },
    { id: 'cards', label: 'Cards', icon: CreditCard },
    { id: 'security', label: 'Security', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            window.history.pushState({}, '', '/');
            setRoutePath('/');
            setActiveTab('overview');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Meridian Bank
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setRoutePath('/');
                setActiveTab(item.id);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                activeTab === item.id && routePath !== '/tax-documents-2026'
                  ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-teal-700'
                  : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setRoutePath('/');
              setActiveTab('transfers');
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            New Transfer
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-slate-200 bg-white p-5">
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <img
                src="/src/assets/images/avatar_bank_customer_1797057626400.jpg"
                alt="Daniel Mercer portrait"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-slate-200"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {profile.fullName}
                </p>
                <p className="text-xs text-slate-500 truncate">Private Reserve</p>
              </div>
              {/* Bug: Icon-only button missing aria-label and focus-visible ring */}
              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className="p-1.5 text-slate-500 hover:text-slate-900 outline-none"
              >
                <Bell className="w-4 h-4" />
              </button>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id && routePath !== '/tax-documents-2026';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRoutePath('/');
                      setActiveTab(item.id);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-2">
            <p>Member FDIC · Equal Housing Lender</p>
            {/* Bug: Broken 404 footer image */}
            <img
              src="/assets/fdic-verify-seal.png"
              alt="FDIC Insured Verification Seal"
              className="h-6 w-auto"
            />
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-6 md:p-8 min-w-0">
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-4 mb-4 border-b border-slate-200">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRoutePath('/');
                  setActiveTab(item.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                  activeTab === item.id && routePath !== '/tax-documents-2026'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {routePath === '/tax-documents-2026' ? (
            <div className="bg-white border border-red-200 rounded-xl p-8 space-y-3">
              <p className="text-xs font-mono text-red-700">HTTP 404 · RESOURCE_MISSING</p>
              <h1 className="text-xl font-bold text-slate-900">
                Tax Document Archive Unavailable
              </h1>
              <p className="text-sm text-slate-600">
                The requested route <code className="font-mono">/tax-documents-2026</code> could not be found on vault server edge-03.
              </p>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({}, '', '/');
                  setRoutePath('/');
                }}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                Back to Accounts
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewView
                  accounts={accounts}
                  transactions={transactions}
                  onQuickTransfer={(fromId, toId, amt) =>
                    handleInternalTransfer(fromId, toId, amt, 'Quick Internal Transfer')
                  }
                  onNavigate={setActiveTab}
                />
              )}
              {activeTab === 'transfers' && (
                <TransfersView
                  accounts={accounts}
                  onInternalTransfer={handleInternalTransfer}
                  onDomesticWire={handleDomesticWire}
                />
              )}
              {activeTab === 'transactions' && (
                <TransactionsView transactions={transactions} />
              )}
              {activeTab === 'bills' && (
                <BillPayView bills={bills} onPayBill={handlePayBill} />
              )}
              {activeTab === 'loans' && <LoansView />}
              {activeTab === 'cards' && (
                <CardsView cards={cards} onToggleFreeze={handleToggleFreeze} />
              )}
              {activeTab === 'security' && (
                <SecurityView profile={profile} onSaveProfile={setProfile} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Bug: Floating Advisor overlay positioned so it collides with bottom-right form/table actions */}
      <div className="fixed bottom-4 right-4 z-40">
        {advisorOpen && (
          <div className="mb-2 w-72 rounded-xl border border-slate-300 bg-white p-4 shadow-lg text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Meridian Private Desk</p>
            <p className="mt-1">
              Advisors are offline after 18:00 EST. Call +1 (800) 555-0199 for urgent wire holds.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setAdvisorOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-teal-800 px-4 py-3 text-xs font-semibold text-white shadow-lg hover:bg-teal-700"
        >
          <MessageSquare className="w-4 h-4" />
          Live Advisor
        </button>
      </div>
    </div>
  );
}
