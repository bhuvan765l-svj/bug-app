import { useState } from 'react';
import type { BillPayee } from '../types/banking';

interface BillPayViewProps {
  bills: BillPayee[];
  onPayBill: (billId: string, amount: number, scheduleDate: string, memo: string) => void;
}

function encodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function BillPayView({ bills, onPayBill }: BillPayViewProps) {
  const [selectedBillId, setSelectedBillId] = useState(bills[0]?.id ?? 'bill-01');
  const [payAmount, setPayAmount] = useState(String(bills[0]?.amountDue ?? 312.4));
  const [scheduleDate, setScheduleDate] = useState('2026-12-18');
  // Bug: Initialized as undefined -> controlled/uncontrolled React warning when user types
  const [memo, setMemo] = useState<string | undefined>(undefined);
  const [receipt, setReceipt] = useState<string | null>(null);

  const selectedBill = bills.find((b) => b.id === selectedBillId) ?? bills[0];

  const handleBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(payAmount);
    // Bug: No past-date validation (allows 2020-01-01) and double HTML-entity encodes memo text
    const encodedMemo = encodeHtmlEntities(memo ?? '');
    onPayBill(selectedBill.id, numeric, scheduleDate, encodedMemo);
    setReceipt(
      `Scheduled $${numeric.toFixed(2)} to ${selectedBill.name} for ${scheduleDate}. Memo: ${encodeHtmlEntities(encodedMemo)}`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bill Pay & Scheduled Merchants</h1>
        <p className="text-sm text-slate-500 mt-1">
          Pay recurring utility, telecom, and mortgage obligations directly from Primary Checking.
        </p>
      </div>

      {receipt && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {receipt}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {bills.map((bill) => (
            /* Bug: Clickable <div> without role="button" or tabIndex for keyboard accessibility */
            <div
              key={bill.id}
              onClick={() => {
                setSelectedBillId(bill.id);
                setPayAmount(String(bill.amountDue));
              }}
              className={`cursor-pointer bg-white border rounded-xl p-5 flex items-center justify-between gap-4 transition-colors ${
                selectedBillId === bill.id ? 'border-slate-900' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                {bill.logoUrl ? (
                  /* Bug: Missing alt attribute AND broken 404 image path */
                  <img
                    src={bill.logoUrl}
                    className="w-10 h-10 rounded-lg border border-slate-200 object-contain bg-slate-50"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-700">
                    {bill.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{bill.name}</p>
                  <p className="text-xs text-slate-500">
                    {bill.category} · {bill.accountMask} · Due {bill.dueDate}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-mono font-semibold text-slate-900 tabular-nums">
                  ${bill.amountDue.toFixed(2)}
                </p>
                <p className="text-xs text-slate-500">
                  {bill.autopay ? 'Autopay On' : 'Manual Pay'}
                </p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleBillSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Schedule Payment · {selectedBill?.name}
          </h2>

          <div>
            <label htmlFor="bill-amount" className="block text-xs font-medium text-slate-700 mb-1">
              Payment Amount (USD)
            </label>
            <input
              id="bill-amount"
              type="number"
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="bill-date" className="block text-xs font-medium text-slate-700 mb-1">
              Delivery Date
            </label>
            {/* Bug: No min={today} validation; accepts past dates like 2020-01-01 */}
            <input
              id="bill-date"
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>

          <div>
            <label htmlFor="bill-memo" className="block text-xs font-medium text-slate-700 mb-1">
              Account Memo
            </label>
            <input
              id="bill-memo"
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="e.g. AT&T Fiber Invoice"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
          >
            Schedule Bill Payment
          </button>
        </form>
      </div>
    </div>
  );
}
