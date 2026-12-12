import { useState } from 'react';
import { ArrowUpDown, Download, Search } from 'lucide-react';
import type { Transaction } from '../types/banking';

interface TransactionsViewProps {
  transactions: Transaction[];
}

export function TransactionsView({ transactions }: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Posted' | 'Pending'>('All');
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.merchant.toLowerCase().includes(search.toLowerCase()) ||
      tx.reference.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Bug: Sorts financial amounts lexicographically as formatted strings instead of numerically
  const sorted = [...filtered].sort((a, b) => {
    const strA = `$${Math.abs(a.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    const strB = `$${Math.abs(b.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strA);
  });

  // Bug: Exporting CSV when a Pending transaction is visible throws SyntaxError parsing malformed rawPayload
  const handleExportCsv = () => {
    const rows = sorted.map((tx) => {
      const meta = tx.rawPayload ? JSON.parse(tx.rawPayload) : {};
      return `${tx.date},${tx.merchant},${tx.amount},${meta.channel ?? 'ONLINE'}`;
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meridian-ledger.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const checkingNetSum = transactions
    .filter((t) => t.accountId === 'acc-chk-01')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transaction Ledger</h1>
          <p className="text-sm text-slate-500 mt-1 tabular-nums">
            Checking Ledger Sum: ${checkingNetSum.toFixed(2)} · Displayed Account Balance: $24,618.45
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by merchant or reference..."
            aria-label="Search transactions"
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['All', 'Posted', 'Pending'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Bug: Missing overflow-x-auto and rigid min-w-[1100px] causes horizontal page overflow on smaller viewports */}
      <div className="bg-white border border-slate-200 rounded-xl">
        <table className="w-full min-w-[1100px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Merchant / Description</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Reference</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Amount
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {sorted.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                  {tx.date}
                </td>
                <td className="py-3 px-4 font-medium text-slate-900">{tx.merchant}</td>
                <td className="py-3 px-4 text-slate-600">{tx.category}</td>
                <td className="py-3 px-4 font-mono text-xs text-slate-500">{tx.reference}</td>
                <td className="py-3 px-4 text-xs text-slate-700">{tx.status}</td>
                <td
                  className={`py-3 px-4 text-right font-mono font-medium tabular-nums ${
                    tx.amount >= 0 ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {tx.amount >= 0
                    ? `+$${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                    : `-$${Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
