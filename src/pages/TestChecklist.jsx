import { useState, useEffect } from 'react'
import { ChevronDown, Check, RotateCcw, AlertCircle } from 'lucide-react'
import {
  getChecklist,
  updateChecklistItem,
  resetChecklist,
  getChecklistStats
} from '../lib/testChecklist'

export default function TestChecklist() {
  const [checklist, setChecklist] = useState([])
  const [expandedId, setExpandedId] = useState(null)
  const [stats, setStats] = useState({ completed: 0, total: 10, isComplete: false })

  useEffect(() => {
    const initial = getChecklist()
    setChecklist(initial)
    updateStats()
  }, [])

  const updateStats = () => {
    const newStats = getChecklistStats()
    setStats(newStats)
  }

  const handleToggle = (testId) => {
    const test = checklist.find(t => t.id === testId)
    const updated = updateChecklistItem(testId, !test.completed)
    setChecklist(updated)
    updateStats()
  }

  const handleReset = () => {
    if (window.confirm('Reset all test checks? This cannot be undone.')) {
      const reset = resetChecklist()
      setChecklist(reset)
      setStats({ completed: 0, total: 10, isComplete: false })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Test Checklist</h1>
        <p className="text-slate-400">Complete all 10 tests before shipping</p>
      </div>

      {/* Summary Card */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">
              Tests Passed: <span className="text-blue-400">{stats.completed}</span> / {stats.total}
            </h2>
            <div className="text-sm">
              <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300"
                  style={{ width: `${(stats.completed / stats.total) * 100}%` }}
                />
              </div>
              <p className="text-slate-400 text-xs mt-1">{Math.round((stats.completed / stats.total) * 100)}%</p>
            </div>
          </div>

          {!stats.isComplete && (
            <div className="flex items-start gap-3 bg-amber-900/30 border border-amber-700/50 rounded p-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-amber-400 font-medium text-sm">Fix issues before shipping</p>
                <p className="text-amber-300/70 text-xs mt-1">
                  Complete all {stats.total - stats.completed} remaining tests to unlock /prp/08-ship
                </p>
              </div>
            </div>
          )}

          {stats.isComplete && (
            <div className="flex items-start gap-3 bg-emerald-900/30 border border-emerald-700/50 rounded p-3">
              <Check className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-emerald-400 font-medium text-sm">Ready to ship!</p>
                <p className="text-emerald-300/70 text-xs mt-1">
                  All tests passed. Navigate to <code className="bg-slate-900 px-2 py-1 rounded text-emerald-300">/prp/08-ship</code> to proceed.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Test Items */}
      <div className="max-w-2xl mx-auto space-y-3 mb-8">
        {checklist.map((test) => (
          <div
            key={test.id}
            className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden hover:border-slate-600 transition-colors"
          >
            <button
              onClick={() => handleToggle(test.id)}
              className="w-full px-6 py-4 flex items-start gap-4 text-left hover:bg-slate-700/50 transition-colors"
            >
              {/* Checkbox */}
              <div className="flex-shrink-0 mt-0.5">
                <div
                  className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                    test.completed
                      ? 'bg-blue-500 border-blue-400'
                      : 'border-slate-500 hover:border-slate-400'
                  }`}
                >
                  {test.completed && <Check className="w-4 h-4 text-white" />}
                </div>
              </div>

              {/* Test title and hint */}
              <div className="flex-1">
                <h3 className={`font-medium text-sm transition-colors ${
                  test.completed ? 'text-slate-400 line-through' : 'text-white'
                }`}>
                  {test.title}
                </h3>
                {test.hint && (
                  <p className="text-xs text-slate-500 mt-1">💡 {test.hint}</p>
                )}
              </div>

              {test.hint && (
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5 transition-transform ${
                    expandedId === test.id ? 'rotate-180' : ''
                  }`}
                />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Reset Button */}
      <div className="max-w-2xl mx-auto">
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded-lg transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset checklist
        </button>
      </div>

      {/* Footer Note */}
      <div className="max-w-2xl mx-auto mt-12 pt-8 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">
          Test checklist data is stored locally in your browser. All changes persist automatically.
        </p>
      </div>
    </div>
  )
}
