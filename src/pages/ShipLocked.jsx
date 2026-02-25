import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, ArrowRight } from 'lucide-react'
import { getChecklistStats } from '../lib/testChecklist'

export default function ShipLocked() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ completed: 0, total: 10, isComplete: false })

  useEffect(() => {
    setStats(getChecklistStats())
    // Poll for changes every 500ms in case user is completing tests in another tab
    const interval = setInterval(() => {
      setStats(getChecklistStats())
    }, 500)
    return () => clearInterval(interval)
  }, [])

  // Redirect if tests are complete
  useEffect(() => {
    if (stats.isComplete) {
      // In a real app, would navigate to actual shipping page
      // For now, show success message
    }
  }, [stats.isComplete])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        {!stats.isComplete ? (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
            {/* Lock Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-900/30 border border-red-700/50 rounded-lg mb-6">
              <Lock className="w-8 h-8 text-red-500" />
            </div>

            <h1 className="text-2xl font-bold text-white mb-2">Shipping Locked</h1>
            <p className="text-slate-400 mb-6">
              Complete all tests before you can ship
            </p>

            {/* Stats Summary */}
            <div className="bg-slate-900/50 rounded-lg p-4 mb-6 border border-slate-700">
              <p className="text-2xl font-bold text-blue-400 mb-1">
                {stats.completed} / {stats.total}
              </p>
              <p className="text-sm text-slate-400">tests passed</p>
            </div>

            {/* Remaining Count */}
            <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4 mb-6">
              <p className="text-amber-400 font-medium">
                {stats.total - stats.completed} tests remaining
              </p>
            </div>

            {/* Navigate to Checklist */}
            <button
              onClick={() => navigate('/prp/07-test')}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors mb-3"
            >
              Go to Checklist
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-slate-500">
              This lock is enforced by the test checklist system
            </p>
          </div>
        ) : (
          <div className="bg-slate-800 border border-emerald-700/50 rounded-lg p-8 text-center bg-emerald-900/10">
            {/* Success Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-900/30 border border-emerald-700/50 rounded-lg mb-6">
              <div className="text-3xl">✅</div>
            </div>

            <h1 className="text-2xl font-bold text-emerald-400 mb-2">Ready to Ship!</h1>
            <p className="text-slate-300 mb-6">
              All tests passed. Your changes are ready for production.
            </p>

            <div className="bg-emerald-900/20 border border-emerald-700/50 rounded-lg p-4 mb-6">
              <p className="text-emerald-400 font-medium text-lg">
                {stats.completed} / {stats.total}
              </p>
              <p className="text-xs text-emerald-300/70 mt-1">tests passed</p>
            </div>

            <p className="text-sm text-slate-400">
              You may now proceed with shipping the Placement Readiness Platform.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
