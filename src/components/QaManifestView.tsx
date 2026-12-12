import { PLANTED_BUG_MANIFEST } from '../data/bankingData';

export function QaManifestView() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Meridian Bank QA Ground-Truth Bug Manifest
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Reference checklist of {PLANTED_BUG_MANIFEST.length} planted defects across financial logic, runtime JS, network APIs, layout, accessibility, forms, and security.
            </p>
          </div>
          <a
            href="/"
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium whitespace-nowrap"
          >
            Return to Banking Portal
          </a>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Defect & Reproduction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PLANTED_BUG_MANIFEST.map((bug) => (
                <tr key={bug.id} className="align-top">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {bug.id}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {bug.category}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        bug.severity === 'Critical'
                          ? 'text-red-700'
                          : bug.severity === 'High'
                            ? 'text-amber-700'
                            : 'text-slate-700'
                      }
                    >
                      {bug.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                    {bug.location}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{bug.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{bug.repro}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
