import { useState } from 'react';
import type { BankAccount } from '../types/banking';

interface TransfersViewProps {
  accounts: BankAccount[];
  onInternalTransfer: (fromId: string, toId: string, amount: number, memo: string) => void;
  onDomesticWire: (fromId: string, recipient: string, routing: string, amount: number) => void;
}

export function TransfersView({
  accounts,
  onInternalTransfer,
  onDomesticWire,
}: TransfersViewProps) {
  const [mode, setMode] = useState<'internal' | 'domestic' | 'international'>('internal');

  // Internal
  const [fromAcc, setFromAcc] = useState(accounts[0]?.id ?? 'acc-chk-01');
  const [toAcc, setToAcc] = useState(accounts[1]?.id ?? 'acc-sav-02');
  const [amount, setAmount] = useState('250.00');
  const [memo, setMemo] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Domestic ACH / Wire
  const [recipientName, setRecipientName] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  const [recipientAccount, setRecipientAccount] = useState('');
  const [wireAmount, setWireAmount] = useState('1000.00');

  // International SWIFT
  const [swiftCode, setSwiftCode] = useState('DEUTDEFF');
  const [currency, setCurrency] = useState<'EUR' | 'GBP' | 'JPY'>('EUR');
  const [intlAmount, setIntlAmount] = useState('1000');
  const [serverError, setServerError] = useState<string | null>(null);

  // Bug: Inverted FX rate (USD -> EUR should be ~0.92, not 1.18)
  const fxMultipliers: Record<'EUR' | 'GBP' | 'JPY', number> = {
    EUR: 1.184,
    GBP: 1.295,
    JPY: 0.0065, // Bug: divides/multiplies wrong direction for JPY
  };

  const handleInternalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    // Bug: No check for negative amounts, zero, or same source/dest account
    onInternalTransfer(fromAcc, toAcc, numericAmount, memo);
    setStatusMsg(
      `Transfer of $${numericAmount} completed. Reference memo: ${memo || 'None'}`
    );
  };

  const handleDomesticSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(wireAmount);
    // Bug: Allows alphabetic characters in ABA routingNumber and ignores $25 wire fee in balance check
    onDomesticWire(fromAcc, recipientName || 'Unnamed Beneficiary', routingNumber, numericAmount);
    setStatusMsg(
      `Domestic wire of $${numericAmount.toFixed(2)} (+ $25.00 fee) dispatched to routing ${routingNumber}.`
    );
  };

  const handleInternationalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    try {
      const res = await fetch('/api/v1/wire-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromAccount: fromAcc,
          swiftCode,
          currency,
          amount: Number(intlAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Bug: Displays raw SQL stack trace returned by HTTP 500 server error
        setServerError(`${data.error}: ${data.detail}`);
      }
    } catch (err) {
      setServerError(String(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transfers & Global Wires</h1>
          <p className="text-sm text-slate-500 mt-1">
            Move funds between Meridian accounts, domestic ACH counterparties, or SWIFT corridors.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setMode('internal');
              setStatusMsg(null);
              setServerError(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              mode === 'internal'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Internal Transfer
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('domestic');
              setStatusMsg(null);
              setServerError(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              mode === 'domestic'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Domestic Wire / ACH
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('international');
              setStatusMsg(null);
              setServerError(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              mode === 'international'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            International SWIFT
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {statusMsg}
        </div>
      )}

      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-mono text-red-900 break-all">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          {mode === 'internal' && (
            <form onSubmit={handleInternalSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="internal-from" className="block text-xs font-medium text-slate-700 mb-1">
                    Source Account
                  </label>
                  <select
                    id="internal-from"
                    value={fromAcc}
                    onChange={(e) => setFromAcc(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} (${acc.balance.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="internal-to" className="block text-xs font-medium text-slate-700 mb-1">
                    Destination Account
                  </label>
                  <select
                    id="internal-to"
                    value={toAcc}
                    onChange={(e) => setToAcc(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} (${acc.balance.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="internal-amount" className="block text-xs font-medium text-slate-700 mb-1">
                    Transfer Amount (USD)
                  </label>
                  {/* Bug: Allows negative values & arbitrary decimals */}
                  <input
                    id="internal-amount"
                    type="number"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="internal-memo" className="block text-xs font-medium text-slate-700 mb-1">
                    Reference Memo
                  </label>
                  <input
                    id="internal-memo"
                    type="text"
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    placeholder="Monthly reserve allocation"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Bug: Dead recurring toggle (changes UI state without saving or scheduling anything) */}
              <div className="flex items-center gap-3 pt-1">
                <input
                  id="recurring-toggle"
                  type="checkbox"
                  checked={recurring}
                  onChange={(e) => setRecurring(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <label htmlFor="recurring-toggle" className="text-sm text-slate-700">
                  Schedule as recurring monthly transfer
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
                >
                  Submit Internal Transfer
                </button>
              </div>
            </form>
          )}

          {mode === 'domestic' && (
            <form onSubmit={handleDomesticSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Beneficiary Name
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Acme Supply Corp"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ABA Routing Number (9 digits)
                  </label>
                  {/* Bug: No numeric/length validation — accepts letters like ABCD */}
                  <input
                    type="text"
                    value={routingNumber}
                    onChange={(e) => setRoutingNumber(e.target.value)}
                    placeholder="021000021"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Beneficiary Account Number
                  </label>
                  <input
                    type="text"
                    value={recipientAccount}
                    onChange={(e) => setRecipientAccount(e.target.value)}
                    placeholder="0099128391"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Wire Amount (USD) · $25.00 Wire Fee
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={wireAmount}
                    onChange={(e) => setWireAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
              >
                Dispatch Domestic Wire
              </button>
            </form>
          )}

          {mode === 'international' && (
            <form onSubmit={handleInternationalSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    SWIFT / BIC Code
                  </label>
                  <input
                    type="text"
                    value={swiftCode}
                    onChange={(e) => setSwiftCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Settlement Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as 'EUR' | 'GBP' | 'JPY')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                    <option value="JPY">JPY — Japanese Yen</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Send Amount (USD)
                  </label>
                  <input
                    type="number"
                    value={intlAmount}
                    onChange={(e) => setIntlAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
                <span className="text-xs text-slate-600">
                  Estimated Recipient Settlement ({currency})
                </span>
                <span className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                  {(Number(intlAmount || 0) * fxMultipliers[currency]).toFixed(2)} {currency}
                </span>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
              >
                Send SWIFT Wire
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Wire Cutoff & Limits</h2>
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span>Domestic Fedwire Cutoff</span>
              <span className="font-mono text-slate-900">17:00 EST</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span>Daily Online Wire Limit</span>
              <span className="font-mono text-slate-900">$100,000.00</span>
            </div>
            <div className="flex justify-between py-2">
              <span>Outgoing Wire Fee</span>
              <span className="font-mono text-slate-900">$25.00</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
