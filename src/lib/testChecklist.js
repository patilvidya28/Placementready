// Test Checklist Management - localStorage backed

const CHECKLIST_KEY = 'prp_test_checklist'

const TESTS = [
  {
    id: 1,
    title: 'JD required validation works',
    hint: 'Try clicking "Analyze" on /analyze without entering a job description'
  },
  {
    id: 2,
    title: 'Short JD warning shows for <200 chars',
    hint: 'Enter 50 characters of text in JD field and look for blue warning banner'
  },
  {
    id: 3,
    title: 'Skills extraction groups correctly',
    hint: 'Analyze a JD and verify extracted skills appear in logical categories'
  },
  {
    id: 4,
    title: 'Round mapping changes based on company + skills',
    hint: 'Enter "Google" vs "Startup" and verify different round counts on Results'
  },
  {
    id: 5,
    title: 'Score calculation is deterministic',
    hint: 'Take same JD twice, verify same base score both times'
  },
  {
    id: 6,
    title: 'Skill toggles update score live',
    hint: 'On Results page, toggle skills and watch "Adjusted by" value change'
  },
  {
    id: 7,
    title: 'Changes persist after refresh',
    hint: 'Toggle a skill, refresh page (F5), verify toggle state preserved'
  },
  {
    id: 8,
    title: 'History saves and loads correctly',
    hint: 'Create analysis, go to History, verify entry shows with correct data'
  },
  {
    id: 9,
    title: 'Export buttons copy the correct content',
    hint: 'Click export button on Results, verify JD text in clipboard'
  },
  {
    id: 10,
    title: 'No console errors on core pages',
    hint: 'Open DevTools (F12), visit /analyze → Results → History, check Console tab'
  }
]

export function getChecklist() {
  const stored = localStorage.getItem(CHECKLIST_KEY)
  if (!stored) {
    const initial = TESTS.map(test => ({
      ...test,
      completed: false
    }))
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(initial))
    return initial
  }
  return JSON.parse(stored)
}

export function updateChecklistItem(testId, completed) {
  const checklist = getChecklist()
  const updated = checklist.map(test =>
    test.id === testId ? { ...test, completed } : test
  )
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(updated))
  return updated
}

export function resetChecklist() {
  const initial = TESTS.map(test => ({
    ...test,
    completed: false
  }))
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(initial))
  return initial
}

export function getChecklistStats() {
  const checklist = getChecklist()
  const completed = checklist.filter(t => t.completed).length
  const total = checklist.length
  return { completed, total, isComplete: completed === total }
}
