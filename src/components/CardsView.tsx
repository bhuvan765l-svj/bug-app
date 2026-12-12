import { useState } from 'react';
import { Lock, Shield, X } from 'lucide-react';
import type { BankCard } from '../types/banking';

interface CardsViewProps {
  cards: BankCard[];
  onToggleFreeze: (cardId: string) => void;
}

export function CardsView({ cards, onToggleFreeze }: CardsViewProps) {
  const [pinModalCardId, setPinModalCardId] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  const handleFreezeClick = (card: BankCard) => {
    // Bug: card-02 has securityMeta === null; accessing token throws uncaught TypeError
    const tokenSignature = card.securityMeta!.token.toUpperCase();
    console.info('Updating card lock state for token:', tokenSignature);
    onToggleFreeze(card.id);
  };

  // Bug: Dead button — does nothing when clicked
  const handleLimitIncrease = () => {
    // intentionally unimplemented / swallowed click
  };

  const handleSavePin = () => {
    setPinStatus(`PIN updated to ${newPin || '0000'} for card ending ${cards.find((c) => c.id === pinModalCardId)?.last4}`);
    setPinModalCardId(null);
    setNewPin('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Cards & Spend Controls</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage physical and virtual debit or credit cards, freeze access, and update PIN credentials.
        </p>
      </div>

      {pinStatus && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {pinStatus}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card) => (
          <div
            key={card.id}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="rounded-xl bg-slate-900 text-white p-5 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">{card.name}</span>
                <span className="text-xs font-semibold tracking-wide">{card.network}</span>
              </div>

              <p className="font-mono text-lg tracking-widest tabular-nums">
                •••• •••• •••• {card.last4}
              </p>

              <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
                <span>EXP {card.expiry}</span>
                {/* Bug: Displays unmasked CVV directly on card tile */}
                <span>CVV {card.cvv}</span>
                <span>{card.frozen ? 'FROZEN' : 'ACTIVE'}</span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Spent Today</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  ${card.spentToday.toFixed(2)} / ${card.dailyLimit.toLocaleString('en-US')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleFreezeClick(card)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Lock className="w-3.5 h-3.5" />
                {card.frozen ? 'Unfreeze Card' : 'Freeze Card'}
              </button>

              <button
                type="button"
                onClick={() => setPinModalCardId(card.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Shield className="w-3.5 h-3.5" />
                Change PIN
              </button>

              <button
                type="button"
                onClick={handleLimitIncrease}
                className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Request Limit Increase
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Change PIN Modal — Bug: Close X button is unwired, and Cancel button submits PIN! */}
      {pinModalCardId && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Update Card PIN</h2>
              {/* Bug: Dead X close button */}
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {}}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="pin-input" className="block text-xs font-medium text-slate-700 mb-1">
                New 4-Digit PIN
              </label>
              <input
                id="pin-input"
                type="text"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="1234"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              {/* Bug: Cancel button invokes handleSavePin instead of closing */}
              <button
                type="button"
                onClick={handleSavePin}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePin}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                Save PIN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
