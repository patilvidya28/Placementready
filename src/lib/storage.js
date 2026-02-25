// localStorage utilities for history management
import { standardizeAnalysisEntry, calculateFinalScore, validateHistory } from './validation'

const HISTORY_KEY = 'placement_readiness_history'

export function saveAnalysis(analysis, company, role, jdText) {
  const now = new Date().toISOString()
  const allSkills = Object.values(analysis.extractedSkills || {}).flat()
  
  // Calculate final score (same as base score on initial creation)
  const finalScore = analysis.readinessScore

  const entry = {
    id: Date.now().toString(),
    createdAt: now,
    updatedAt: now,
    company: company || '',
    role: role || '',
    jdText,
    extractedSkills: analysis.extractedSkills || {},
    checklist: analysis.checklist || [],
    plan: analysis.plan || [],
    questions: analysis.questions || [],
    baseScore: analysis.readinessScore || 0,
    finalScore,
    skillConfidenceMap: {},
  }

  // Standardize entry to ensure consistency
  const standardized = standardizeAnalysisEntry(entry)

  try {
    let history = getHistory()
    history.unshift(standardized)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    return standardized
  } catch (error) {
    console.error('Error saving analysis to localStorage:', error)
    return null
  }
}

export function getHistory() {
  try {
    const data = localStorage.getItem(HISTORY_KEY)
    if (!data) return []
    
    const parsed = JSON.parse(data)
    if (!Array.isArray(parsed)) return []

    // Validate and filter history, removing corrupted entries
    const { valid, corrupted } = validateHistory(parsed)
    
    if (corrupted.length > 0) {
      console.warn(`Found ${corrupted.length} corrupted entries. Cleaning up...`)
      // Clean up localStorage by removing corrupted entries
      localStorage.setItem(HISTORY_KEY, JSON.stringify(valid))
    }

    return valid
  } catch (error) {
    console.error('Error reading history from localStorage:', error)
    return []
  }
}

export function getAnalysisById(id) {
  try {
    const history = getHistory()
    return history.find(entry => entry.id === id) || null
  } catch (error) {
    console.error('Error fetching analysis by ID:', error)
    return null
  }
}

export function deleteAnalysisById(id) {
  try {
    let history = getHistory()
    history = history.filter(entry => entry.id !== id)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    return true
  } catch (error) {
    console.error('Error deleting analysis:', error)
    return false
  }
}

export function updateAnalysis(id, updates) {
  try {
    let history = getHistory()
    const entryIndex = history.findIndex(entry => entry.id === id)
    
    if (entryIndex === -1) return null
    
    const entry = history[entryIndex]
    
    // Update with new data
    const updated = {
      ...entry,
      ...updates,
      updatedAt: new Date().toISOString()
    }

    // If skill confidence map changed, recalculate finalScore
    if (updates.skillConfidenceMap !== undefined) {
      const allSkills = Object.values(updated.extractedSkills || {}).flat()
      updated.finalScore = calculateFinalScore(
        updated.baseScore,
        allSkills,
        updated.skillConfidenceMap
      )
    }

    // Ensure standardization
    const standardized = standardizeAnalysisEntry(updated)
    history[entryIndex] = standardized
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    return history[entryIndex]
  } catch (error) {
    console.error('Error updating analysis:', error)
    return null
  }
}

export function clearAllHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY)
    return true
  } catch (error) {
    console.error('Error clearing history:', error)
    return false
  }
}
