// Company Intelligence Engine
// Heuristic-based company size and industry detection

const KNOWN_ENTERPRISES = [
  'amazon',
  'google',
  'microsoft',
  'apple',
  'meta',
  'nvidia',
  'tesla',
  'infosys',
  'tcs',
  'wipro',
  'cognizant',
  'accenture',
  'deloitte',
  'ibm',
  'oracle',
  'salesforce',
  'adobe',
  'cisco',
  'intel',
  'samsung',
  'jp morgan',
  'goldman sachs',
  'morgan stanley',
  'citadel',
  'goldman',
  'bank of america',
  'boeing',
  'airbnb',
  'netflix',
  'uber',
  'lyft',
  'slack',
  'shopify',
  'square',
  'stripe',
  'datadog',
  'twilio',
  'cloudflare',
  'splunk',
]

const KNOWN_STARTUPS = [
  'figma',
  'notion',
  'linear',
  'vercel',
  'hashicorp',
  'supabase',
  'replicate',
  'anthropic',
  'cerebras',
  'poolside',
  'hugging face',
]

const INDUSTRY_KEYWORDS = {
  'E-Commerce & Retail': ['shopify', 'amazon', 'flipkart', 'myntra', 'retail', 'ecommerce', 'shop', 'store', 'marketplace'],
  'Finance & Banking': ['bank', 'finance', 'fintech', 'trading', 'investment', 'crypto', 'blockchain', 'payment', 'lending', 'jp morgan', 'goldman', 'morgan stanley'],
  'Tech & SaaS': ['saas', 'software', 'tech', 'platform', 'app', 'cloud', 'slack', 'stripe', 'salesforce', 'datadog', 'splunk'],
  'Cloud & Infrastructure': ['aws', 'azure', 'gcp', 'cloud', 'kubernetes', 'docker', 'infrastructure', 'devops', 'cloudflare', 'vercel'],
  'AI & Machine Learning': ['ai', 'ml', 'machine learning', 'deep learning', 'nnlp', 'vision', 'opencv', 'tensorflow', 'pytorch', 'anthropic'],
  'Gaming & Entertainment': ['gaming', 'game', 'entertainment', 'streaming', 'netflix', 'roblox', 'unity', 'unreal'],
  'Social & Communication': ['social', 'messaging', 'communication', 'meta', 'facebook', 'twitter', 'discord', 'telegram'],
  'Hardware & Semiconductor': ['semiconductor', 'hardware', 'chip', 'nvidia', 'intel', 'AMD', 'tesla', 'samsung'],
  'Consulting & Services': ['consulting', 'accenture', 'deloitte', 'pwc', 'services', 'consulting services'],
  'Healthcare & BioTech': ['health', 'medical', 'pharma', 'biotech', 'hospital', 'healthcare'],
}

/**
 * Detect company size based on company name heuristics
 * @param {string} companyName - Company name
 * @returns {object} { size: 'Startup|Mid-size|Enterprise', category: string, confidence: number }
 */
export function detectCompanySize(companyName) {
  if (!companyName) {
    return { size: 'Startup', category: 'Unknown', confidence: 0 }
  }

  const cleanName = companyName.toLowerCase().trim()

  // Check known enterprises
  if (KNOWN_ENTERPRISES.some(e => cleanName.includes(e))) {
    return { size: 'Enterprise', category: 'Known Enterprise', confidence: 0.95 }
  }

  // Check known startups
  if (KNOWN_STARTUPS.some(s => cleanName.includes(s))) {
    return { size: 'Startup', category: 'Known Startup', confidence: 0.95 }
  }

  // Default heuristic: assume startup by default (conservative)
  return { size: 'Startup', category: 'Unknown', confidence: 0.5 }
}

/**
 * Infer industry from company name and skills
 * @param {string} companyName - Company name
 * @param {object} extractedSkills - Skills extracted from JD
 * @returns {string} Industry category
 */
export function inferIndustry(companyName, extractedSkills = {}) {
  const companyNameLower = companyName.toLowerCase()
  const allSkillsLower = Object.values(extractedSkills)
    .flat()
    .map(s => s.toLowerCase())

  // Check industry keywords in company name
  for (const [industry, keywords] of Object.entries(INDUSTRY_KEYWORDS)) {
    if (keywords.some(kw => companyNameLower.includes(kw))) {
      return industry
    }
  }

  // Check industry keywords in skills
  for (const [industry, keywords] of Object.entries(INDUSTRY_KEYWORDS)) {
    if (keywords.some(kw => allSkillsLower.some(skill => skill.includes(kw)))) {
      return industry
    }
  }

  // Default
  return 'Technology Services'
}

/**
 * Get typical hiring focus based on company size
 * @param {string} size - 'Startup' | 'Mid-size' | 'Enterprise'
 * @returns {object} Hiring focus info
 */
export function getHiringFocus(size) {
  const focuses = {
    Enterprise: {
      focus: 'Structured Problem Solving',
      description: 'Enterprise companies emphasize data structures, algorithms, system design, and CS fundamentals',
      topics: [
        'Data Structures (Arrays, Trees, Graphs, Hash Maps)',
        'Algorithms (Sorting, Search, Dynamic Programming)',
        'DBMS & SQL expertise',
        'System Design (for senior roles)',
        'Core CS Concepts (OS, Networks, Databases)',
      ],
    },
    'Mid-size': {
      focus: 'Balanced Technical Skills',
      description: 'Mid-size companies value both algorithmic thinking and practical implementation expertise',
      topics: [
        'DSA fundamentals (medium difficulty)',
        'Framework expertise (React, Spring, Django)',
        'Database design & optimization',
        'API design & integration',
        'Software engineering practices',
      ],
    },
    Startup: {
      focus: 'Rapid Problem Solving & Stack Depth',
      description: 'Startups prioritize practical coding skills, full-stack capability, and quick learning ability',
      topics: [
        'Product-level coding (end-to-end features)',
        'Full-stack capability preferred',
        'Framework-specific expertise (React, Node, Python)',
        'MVP development mindset',
        'DevOps & deployment basics',
      ],
    },
  }

  return focuses[size] || focuses['Startup']
}

/**
 * Generate round mapping based on company size and detected skills
 * @param {string} size - 'Startup' | 'Mid-size' | 'Enterprise'
 * @param {object} extractedSkills - Skills from JD
 * @returns {array} Array of round objects with details
 */
export function generateRoundMapping(size, extractedSkills = {}) {
  const allSkills = Object.values(extractedSkills).flat().map(s => s.toLowerCase())

  // Detect skill patterns
  const hasDSA = allSkills.some(s => ['dsa', 'algorithm', 'data structure', 'coding', 'leetcode'].some(kw => s.includes(kw)))
  const hasFrontend = allSkills.some(s => ['react', 'angular', 'vue', 'javascript', 'frontend', 'ui', 'ux', 'html', 'css'].some(kw => s.includes(kw)))
  const hasBackend = allSkills.some(s => ['nodejs', 'python', 'java', 'backend', 'api', 'fastapi', 'django', 'spring'].some(kw => s.includes(kw)))
  const hasFullStack = hasFrontend && hasBackend
  const hasSystem = allSkills.some(s => ['system design', 'architecture', 'database', 'sql', 'nosql', 'mongodb'].some(kw => s.includes(kw)))

  const rounds = {
    Enterprise: [
      {
        roundNumber: 1,
        title: 'Online Coding Assessment',
        description: 'Remote test (1-2 hours)',
        focus: 'Data Structures & Algorithms + Aptitude',
        topics: [
          hasDSA ? 'Medium-Hard DSA problems' : 'Basic algorithmic thinking',
          'Logical reasoning & aptitude',
          'Time & space complexity analysis',
        ],
        whyMatters: 'Filters for strong fundamentals. Enterprise values algorithm proficiency as a proxy for problem-solving ability.',
      },
      {
        roundNumber: 2,
        title: 'Technical Round 1 (Core CS)',
        description: 'F2F or video (45-60 mins)',
        focus: hasFullStack ? 'DSA + Core CS + Tech Stack' : hasDSA ? 'DSA + Core CS' : 'Full-Stack concepts',
        topics: [
          'DSA problem discussion',
          'DBMS concepts: Normalization, Transactions, Indexing',
          'System fundamentals: Process, Threading, Memory Management',
          'Network Concepts: TCP/IP, HTTP protocols',
        ],
        whyMatters: 'Evaluates depth in fundamental CS knowledge. This determines if you can handle scalable system architecture.',
      },
      {
        roundNumber: 3,
        title: 'Technical Round 2 (Application & Projects)',
        description: 'F2F or video (45-60 mins)',
        focus: 'Tech stack expertise + Project deep-dive',
        topics: [
          hasFullStack ? `Full-stack: ${hasFrontend ? 'React/Angular + ' : ''}${hasBackend ? 'Node/Python/Java' : ''}` : 'Your specialization',
          'Design patterns & SOLID principles',
          'Real project discussion: architecture, challenges, optimization',
          'Code quality, testing, debugging approach',
        ],
        whyMatters: 'Shows practical capability. Enterprises want engineers who can ship production-grade code and own systems.',
      },
      {
        roundNumber: 4,
        title: 'HR & Culture Fit',
        description: 'HR round (30-45 mins)',
        focus: 'Behavioral & Culture Alignment',
        topics: [
          'Career goals & growth mindset',
          'Team collaboration & communication',
          'Handling pressure & failure',
          'Compensation & expectations discussion',
        ],
        whyMatters: 'Final gate. Ensures cultural fit and realistic expectations about growth and work environment.',
      },
    ],

    'Mid-size': [
      {
        roundNumber: 1,
        title: 'Coding Round',
        description: 'Online or F2F (60 mins)',
        focus: 'Practical coding & DSA fundamentals',
        topics: [
          'Medium difficulty DSA (arrays, strings, trees)',
          'Written + verbal explanation',
          hasFrontend ? 'Frontend problem: state management or UI logic' : hasBackend ? 'API design or backend logic' : 'Language proficiency',
        ],
        whyMatters: 'Verifies you can write clean, correct code under time pressure. Mid-size values practical execution.',
      },
      {
        roundNumber: 2,
        title: 'System Design / Architecture',
        description: 'F2F or video (45 mins)',
        focus: 'Tech stack & design decisions',
        topics: [
          hasFullStack ? 'Full-stack architecture decision rationale' : 'Your stack expertise',
          'Database selection: design tradeoffs',
          'Scalability considerations',
          'Project experience walkthrough',
        ],
        whyMatters: 'Mid-size companies grow fast. They need engineers who think about scalability and can make sound tech choices.',
      },
      {
        roundNumber: 3,
        title: 'Project Discussion & Behavioral',
        description: 'F2F or video (45 mins)',
        focus: 'Past work + team fit',
        topics: [
          'Deep dive: one past project/assignment',
          'Team collaboration examples',
          'How you learn new tech',
          'Growth mindset & ownership',
        ],
        whyMatters: 'Assesses practical experience and cultural alignment. Mid-size values self-starters and learners.',
      },
    ],

    Startup: [
      {
        roundNumber: 1,
        title: 'Practical Coding Challenge',
        description: 'Online (60-90 mins)',
        focus: 'Product-level coding ability',
        topics: [
          hasFrontend ? 'Build a mini feature: form + state + API integration' : hasBackend ? 'Build a small API endpoint with logic and DB' : 'Practical coding task in your stack',
          'Code quality & style',
          'Problem-solving approach',
        ],
        whyMatters: 'Startups need people who ship. This shows you can go from problem statement to working code quickly.',
      },
      {
        roundNumber: 2,
        title: 'Technical Discussion & System Thinking',
        description: 'F2F or video (45 mins)',
        focus: 'Tech stack depth & decision-making',
        topics: [
          'Why certain tech choices (React vs Vue? SQL vs NoSQL?)',
          'Scaling your past solution to 10x users',
          hasFrontend ? 'Frontend performance optimization' : hasBackend ? 'API optimization & database indexing' : 'Your stack weaknesses',
          'DevOps understanding: deployment, CI/CD basics',
        ],
        whyMatters: 'Startups wear multiple hats. They want engineers who understand the whole pipeline and can optimize.',
      },
      {
        roundNumber: 3,
        title: 'Culture Fit & Growth',
        description: 'Video or F2F with founder/lead (45 mins)',
        focus: 'Learning, adaptability & mission fit',
        topics: [
          'Passion for the problem space',
          'Learning velocity & adaptability',
          'Question for founders about vision',
          'Compensation, equity & career trajectory',
        ],
        whyMatters: 'At startups, mindset matters more than specific skills. They invest in your growth. Show enthusiasm and growth potential.',
      },
    ],
  }

  return rounds[size] || rounds['Startup']
}
