import { useState } from 'react'
import { Sparkles, X, CheckCircle, AlertTriangle } from 'lucide-react'

export default function AIAssignButton({ onAssign }) {
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)

  async function handleClick() {
    setRunning(true)
    setResult(null)
    // Simulate AI processing
    await new Promise((r) => setTimeout(r, 1200))
    const res = onAssign()
    setResult(res)
    setRunning(false)
  }

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={running}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-70"
        style={{
          background: running
            ? '#94a3b8'
            : 'linear-gradient(135deg, #FF6B35 0%, #E55520 100%)',
        }}
      >
        <Sparkles size={15} className={running ? 'animate-spin' : ''} />
        {running ? 'Analyzing...' : 'AI Assign'}
      </button>

      {result && (
        <div
          className={`absolute right-0 top-full mt-2 w-72 rounded-xl shadow-xl border p-4 z-50 bg-white ${
            result.conflicts.length > 0 ? 'border-orange-200' : 'border-green-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              {result.conflicts.length > 0 ? (
                <AlertTriangle size={16} className="text-orange-500 flex-shrink-0 mt-0.5" />
              ) : (
                <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-sm font-semibold ${
                    result.conflicts.length > 0 ? 'text-orange-700' : 'text-green-700'
                  }`}
                >
                  AI Analysis Complete
                </p>
                <p className="text-xs text-slate-600 mt-1">{result.message}</p>
                {result.conflicts.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {result.conflicts.slice(0, 3).map((c, i) => (
                      <li key={i} className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <button
              onClick={() => setResult(null)}
              className="text-slate-400 hover:text-slate-600 flex-shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
