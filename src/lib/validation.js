/**
 * Data validation and schema standardization
 * Ensures all analysis entries conform to strict schema
 */

/**
 * Standardized analysis entry schema
 */
export const ANALYSIS_SCHEMA = {
  id: 'string (uuid)',
  createdAt: 'ISO string',
  updatedAt: 'ISO string',
  company: 'string (empty string if not provided)',
  role: 'string (empty string if not provided)',
  jdText: 'string (required)',
  extractedSkills: {
    'Core CS': 'string[]',
    'Languages': 'string[]',
    'Web': 'string[]',
    'Data': 'string[]',
    'Cloud/DevOps': 'string[]',
    'Testing': 'string[]',
    'Other': 'string[]'
  },
  checklist: 'object[] with {roundTitle, items[]}',
  plan: 'object[] with {day, topics[]}',
  questions: 'string[]',
  baseScore: 'number (0-100, set at creation, never changes)',
  skillConfidenceMap: 'object {skill: "know"|"practice"}',
  finalScore: 'number (0-100, calculated from baseScore + confidence)',
  companyIntel: 'object (optional, from companyIntel.js)',
  roundMapping: 'object[] (optional, from companyIntel.js)'
}

/**
 * Validates and standardizes extracted skills
 * Ensures all expected categories exist with at least empty arrays
 */
export function standardizeSkills(extractedSkills) {
  const standardized = {
    'Core CS': [],
    'Languages': [],
    'Web': [],
    'Data': [],
    'Cloud/DevOps': [],
    'Testing': [],
    'Other': []
  }

  if (extractedSkills && typeof extractedSkills === 'object') {
    Object.entries(extractedSkills).forEach(([category, skills]) => {
      if (Array.isArray(skills) && skills.length > 0) {
        standardized[category] = skills
      }
    })
  }

  // If no skills detected in any category, populate Other with defaults
  const hasAnySkills = Object.values(standardized).some(arr => arr.length > 0)
  if (!hasAnySkills) {
    standardized['Other'] = [
      'Communication',
      'Problem solving',
      'Basic coding',
      'Projects'
    ]
  }

  return standardized
}

/**
 * Validates analysis entry against schema
 * Returns validation result with errors if any
 */
export function validateAnalysisEntry(entry) {
  const errors = []

  // Check required fields
  if (!entry.id || typeof entry.id !== 'string') {
    errors.push('Missing or invalid id')
  }
  if (!entry.createdAt || typeof entry.createdAt !== 'string') {
    errors.push('Missing or invalid createdAt')
  }
  if (!entry.updatedAt || typeof entry.updatedAt !== 'string') {
    errors.push('Missing or invalid updatedAt')
  }
  if (!entry.jdText || typeof entry.jdText !== 'string') {
    errors.push('Missing or invalid jdText')
  }

  // Check optional but important fields
  if (typeof entry.company !== 'string') {
    errors.push('Invalid company field')
  }
  if (typeof entry.role !== 'string') {
    errors.push('Invalid role field')
  }

  // Check skills
  if (!entry.extractedSkills || typeof entry.extractedSkills !== 'object') {
    errors.push('Missing or invalid extractedSkills')
  }

  // Check scores
  if (typeof entry.baseScore !== 'number' || entry.baseScore < 0 || entry.baseScore > 100) {
    errors.push('Invalid baseScore')
  }
  if (typeof entry.finalScore !== 'number' || entry.finalScore < 0 || entry.finalScore > 100) {
    errors.push('Invalid finalScore')
  }

  // Check arrays
  if (!Array.isArray(entry.checklist)) {
    errors.push('Missing or invalid checklist array')
  }
  if (!Array.isArray(entry.plan)) {
    errors.push('Missing or invalid plan array')
  }
  if (!Array.isArray(entry.questions)) {
    errors.push('Missing or invalid questions array')
  }

  // Check skill confidence map
  if (!entry.skillConfidenceMap || typeof entry.skillConfidenceMap !== 'object') {
    errors.push('Missing or invalid skillConfidenceMap')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Standardizes an analysis entry to ensure all required fields exist
 * Used for data migration and recovery
 */
export function standardizeAnalysisEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const now = new Date().toISOString()

  return {
    // Required fields
    id: entry.id || Date.now().toString(),
    createdAt: entry.createdAt || now,
    updatedAt: entry.updatedAt || now,
    jdText: entry.jdText || '',

    // Optional fields with defaults
    company: entry.company || '',
    role: entry.role || '',

    // Standardized skills
    extractedSkills: standardizeSkills(entry.extractedSkills),

    // Arrays with defaults
    checklist: Array.isArray(entry.checklist) ? entry.checklist : [],
    plan: Array.isArray(entry.plan) ? entry.plan : [],
    questions: Array.isArray(entry.questions) ? entry.questions : [],

    // Scores
    baseScore: typeof entry.baseScore === 'number' ? entry.baseScore : 0,
    finalScore: typeof entry.finalScore === 'number' ? entry.finalScore : 0,

    // Confidence map
    skillConfidenceMap: entry.skillConfidenceMap && typeof entry.skillConfidenceMap === 'object' 
      ? entry.skillConfidenceMap 
      : {},

    // Optional company intel
    ...(entry.companyIntel && { companyIntel: entry.companyIntel }),
    ...(entry.roundMapping && { roundMapping: entry.roundMapping })
  }
}

/**
 * Calculates final score based on base score and skill confidence
 */
export function calculateFinalScore(baseScore, allSkills, skillConfidenceMap) {
  if (!skillConfidenceMap || Object.keys(skillConfidenceMap).length === 0) {
    return baseScore
  }

  let score = baseScore

  // Adjust score based on confidence
  allSkills.forEach(skill => {
    const confidence = skillConfidenceMap[skill]
    if (confidence === 'know') {
      score += 2
    } else if (confidence === 'practice') {
      score -= 2
    }
  })

  // Bound to 0-100
  return Math.max(0, Math.min(100, score))
}

/**
 * Validates the entire history array
 * Returns filtered history with only valid entries
 * Optionally returns corrupted entries for reporting
 */
export function validateHistory(historyArray, includeErrors = false) {
  if (!Array.isArray(historyArray)) {
    return { valid: [], corrupted: [] }
  }

  const valid = []
  const corrupted = []

  historyArray.forEach((entry, index) => {
    const standardized = standardizeAnalysisEntry(entry)
    if (!standardized) {
      if (includeErrors) {
        corrupted.push({ index, entry, reason: 'Could not standardize entry' })
      }
      return
    }

    const validation = validateAnalysisEntry(standardized)
    if (validation.isValid) {
      valid.push(standardized)
    } else {
      if (includeErrors) {
        corrupted.push({ index, entry, reason: validation.errors.join('; ') })
      }
    }
  })

  return { valid, corrupted }
}
