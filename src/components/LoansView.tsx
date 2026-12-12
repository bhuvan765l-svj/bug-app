import { useEffect, useState } from 'react';

export function LoansView() {
  const [principal, setPrincipal] = useState(350000);
  const [apr, setApr] = useState(6.25);
  const [termYears, setTermYears] = useState(30);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  // Bug 1: Divides APR by 100 instead of 1200 (treats annual APR as monthly interest rate!)
  // Bug 2: Missing termYears in dependency array — changing Loan Term fails to recalculate!
  useEffect(() => {
    const r = apr / 100;
    const n = termYears * 12;
    const factor = Math.pow(1 + r, n);
    const payment = (principal * r * factor) / (factor - 1);
    setMonthlyPayment(payment);
    setTotalInterest(payment * n - principal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [principal, apr]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Loans & Mortgage Calculator</h1>
        <p className="text-sm text-slate-500 mt-1">
          Estimate commercial real estate, residential mortgage, or credit line amortization schedules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <label htmlFor="loan-principal" className="block text-xs font-medium text-slate-700 mb-1">
              Loan Principal (USD)
            </label>
            <input
              id="loan-principal"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="loan-apr" className="block text-xs font-medium text-slate-700 mb-1">
                Annual Interest Rate (APR %)
              </label>
              <input
                id="loan-apr"
                type="number"
                step="0.05"
                value={apr}
                onChange={(e) => setApr(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="loan-term" className="block text-xs font-medium text-slate-700 mb-1">
                Amortization Term
              </label>
              <select
                id="loan-term"
                value={termYears}
                onChange={(e) => setTermYears(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={10}>10 Years (120 Months)</option>
                <option value={15}>15 Years (180 Months)</option>
                <option value={20}>20 Years (240 Months)</option>
                <option value={30}>30 Years (360 Months)</option>
              </select>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Active Facility Summary</h2>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Existing Mortgage</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">$412,800.00</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Next Installment</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">2027-01-01</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Escrow Balance</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">$4,920.15</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 text-white rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs text-slate-300">Estimated Monthly Installment</p>
            <p className="text-3xl font-mono font-bold tabular-nums mt-2">
              ${Number.isFinite(monthlyPayment) ? monthlyPayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Principal & Interest for {termYears}-year fixed term at {apr}% APR
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Interest Paid</span>
              <span className="font-mono tabular-nums">
                ${Number.isFinite(totalInterest) ? totalInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Origination Fee (0.5%)</span>
              <span className="font-mono tabular-nums">${(principal * 0.005).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
