import { Card, CardHeader, CardTitle, CardContent } from './Card'
import { ChevronDown, CheckCircle2, Circle } from 'lucide-react'
import { useState } from 'react'

export default function RoundMapping({ rounds }) {
  const [expandedRound, setExpandedRound] = useState(0)

  if (!rounds || rounds.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-slate-900">Dynamic Round Mapping</h2>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Interview Round Flow</CardTitle>
          <p className="text-sm text-slate-600 mt-2">Customized based on company size and your skills</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {rounds.map((round, idx) => {
              const isExpanded = expandedRound === idx
              const isLast = idx === rounds.length - 1

              return (
                <div key={idx} className="relative">
                  {/* Timeline Line */}
                  {!isLast && (
                    <div className="absolute left-6 top-16 w-0.5 h-12 bg-gradient-to-b from-primary/40 to-primary/10"></div>
                  )}

                  {/* Round Card */}
                  <div
                    onClick={() => setExpandedRound(isExpanded ? -1 : idx)}
                    className={`relative cursor-pointer p-4 rounded-lg border-2 transition-all ${
                      isExpanded
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-slate-200 bg-white hover:border-primary/40 hover:shadow-sm'
                    }`}
                  >
                    {/* Timeline Circle */}
                    <div className="absolute -left-4 top-5 w-8 h-8 rounded-full border-4 border-white bg-primary flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{round.roundNumber}</span>
                    </div>

                    {/* Header */}
                    <div className="ml-6 flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 text-lg">{round.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">{round.description}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="inline-block px-2 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded">
                            {round.focus}
                          </span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-primary flex-shrink-0 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>

                    {/* Expanded Content */}
                    {isExpanded && (
                      <div className="mt-4 ml-6 pt-4 border-t border-slate-200 space-y-4">
                        {/* Topics */}
                        <div>
                          <h4 className="font-semibold text-slate-900 text-sm mb-2">Expected Topics:</h4>
                          <ul className="space-y-1.5">
                            {round.topics.map((topic, topicIdx) => (
                              <li key={topicIdx} className="flex gap-2 text-sm text-slate-700">
                                <span className="text-primary mt-1">→</span>
                                <span>{topic}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Why Matters Section */}
                        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                          <h4 className="font-semibold text-blue-900 text-sm mb-2 flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-blue-400"></span>
                            Why This Round Matters
                          </h4>
                          <p className="text-sm text-blue-800 leading-relaxed">
                            {round.whyMatters}
                          </p>
                        </div>

                        {/* Preparation Tips */}
                        <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                          <h4 className="font-semibold text-amber-900 text-sm mb-2">💡 Preparation Tip:</h4>
                          <p className="text-sm text-amber-800">
                            {getPreparationTip(round.roundNumber, round.title)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Summary */}
          <div className="mt-6 pt-4 border-t border-slate-200">
            <div className="bg-slate-50 rounded-lg p-4">
              <h4 className="font-semibold text-slate-900 mb-2">📋 Interview Journey</h4>
              <p className="text-sm text-slate-700 leading-relaxed">
                You'll progress through {rounds.length} rounds over approximately{' '}
                <strong>2-4 weeks</strong>. Each round evaluates different skills. Expect 15-30 minutes between rounds for
                feedback and scheduling.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function getPreparationTip(roundNumber, title) {
  const tips = {
    1: 'Start with easier problems to warm up. Focus on communication and explaining your thinking. Time management is critical.',
    2: 'Review your fundamentals. Be ready to discuss trade-offs and justify your technical choices. Prepare concrete examples.',
    3: 'Deep dive into your past projects. Prepare to discuss what you would do differently. Show growth and learning mindset.',
    4: 'Practice your behavioral stories using STAR method (Situation, Task, Action, Result). Ask thoughtful questions about the role.',
    default: 'Be authentic, prepare thoroughly, and communicate clearly. Show genuine interest in solving problems.',
  }

  return tips[roundNumber] || tips.default
}
