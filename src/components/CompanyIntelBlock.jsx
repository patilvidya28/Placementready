import { Card, CardHeader, CardTitle, CardContent } from './Card'
import { AlertCircle, Building2, MapPin, TrendingUp } from 'lucide-react'

export default function CompanyIntelBlock({ company, companyIntel }) {
  if (!company || !companyIntel) {
    return null
  }

  const { size, category, industry, hiringFocus } = companyIntel

  return (
    <div className="space-y-4">
      {/* Demo Mode Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          <strong>Demo Mode:</strong> Company intel generated heuristically based on name and skills. Not verified data.
        </p>
      </div>

      {/* Company Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Company Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left column */}
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Company</h4>
                <p className="text-lg font-bold text-slate-900">{company}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Industry</h4>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary/40"></div>
                  <span className="text-slate-900 font-medium">{industry}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Company Size</h4>
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    size === 'Enterprise' ? 'bg-purple-100 text-purple-800' :
                    size === 'Mid-size' ? 'bg-blue-100 text-blue-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {size}
                  </div>
                  <span className={`text-xs font-medium ${
                    size === 'Enterprise' ? 'text-purple-700' :
                    size === 'Mid-size' ? 'text-blue-700' :
                    'text-orange-700'
                  }`}>
                    {size === 'Enterprise' ? '2000+ employees' : size === 'Mid-size' ? '200-2000 employees' : '<200 employees (lean team)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right column - Hiring Focus */}
            <div>
              <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">Typical Hiring Focus</h4>
              <div className="bg-slate-50 rounded-lg p-4 space-y-3 border border-slate-200">
                <div className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{hiringFocus.focus}</p>
                    <p className="text-xs text-slate-600 mt-1">{hiringFocus.description}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs font-semibold text-slate-700 mb-2">Key Assessment Areas:</p>
                  <ul className="space-y-1">
                    {hiringFocus.topics.map((topic, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex gap-2">
                        <span className="text-primary font-bold">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
