import { PreferredLanguage } from '../types/study';

export const BOTPRESS_WEBCHAT_URL =
  'https://vdk-viber-runtime-prod.bot.botpress.host/edge/?botId=a06d666e-8dee-47e8-9000-f84abda059f7';

export const HERO_ILLUSTRATION_URL =
  '/src/assets/images/hero_academic_study_1797576492410.jpg';

export const STORAGE_KEY = 'vidyasaathi_ai_state_v1';

export const GITHUB_REPO_URL = 'https://github.com/vidyasaathi-ai/vidyasaathi-platform';

export const SAMPLE_ENGINEERING_SYLLABUS = `Module 1: Data Structures & Algorithms
- Asymptotic Complexity (Big-O, Omega, Theta)
- Binary Search Trees & AVL Rotations
- Graph Traversals (BFS, DFS & Topological Sort)
- Dijkstra's Shortest Path & Minimum Spanning Trees
- Dynamic Programming & Memoization

Module 2: Operating Systems
- Process States & CPU Scheduling Algorithms
- Synchronization, Mutexes & Semaphores
- Deadlock Prevention & Banker's Algorithm
- Virtual Memory, Paging & Page Replacement

Module 3: Database Management Systems
- Relational Algebra & SQL Query Optimization
- Functional Dependencies & Normalization (1NF to BCNF)
- ACID Properties & Concurrency Control
- B+ Tree Indexing & Transaction Recovery

Module 4: Computer Networks & Software Design
- OSI Model, TCP Congestion Control & Flow Control
- IP Addressing, Subnetting & Routing Protocols
- HTTP, DNS & RESTful API Architecture
- Software Development Lifecycle & Unit Testing`;

export const LANGUAGE_PROMPTS: Record<PreferredLanguage, string> = {
  English:
    'Explain this concept clearly in English with step-by-step reasoning and one practical engineering example.',
  Hindi:
    'Explain in Hindi keeping technical terms in English, using simple everyday analogies.',
  Marathi:
    'Explain in Marathi keeping technical terms in English, with clear step-by-step bullet points.',
};

export const QUICK_PROMPT_TEMPLATES = [
  {
    id: 'roadmap',
    label: 'Build my study roadmap',
    buildPrompt: (syllabus: string, examDate: string, dailyHours: number, lang: PreferredLanguage) => {
      const summary = syllabus.trim()
        ? syllabus.trim().split('\n').slice(0, 8).join('; ')
        : 'my upcoming exam syllabus';
      return `Build a prioritized study plan for my exam on ${examDate || 'upcoming exam'} with ${dailyHours} hours/day. ${LANGUAGE_PROMPTS[lang]} Syllabus topics: ${summary}`;
    },
  },
  {
    id: 'analogy',
    label: 'Explain simpler with an analogy',
    buildPrompt: (_syllabus: string, _examDate: string, _dailyHours: number, lang: PreferredLanguage) =>
      `Explain this concept simpler with a real-world analogy, then highlight the top 2 exam pitfalls to avoid. ${LANGUAGE_PROMPTS[lang]}`,
  },
  {
    id: 'quiz',
    label: 'Quiz me with 5 MCQs',
    buildPrompt: (syllabus: string, _examDate: string, _dailyHours: number, lang: PreferredLanguage) => {
      const summary = syllabus.trim()
        ? syllabus.trim().split('\n').slice(0, 6).join('; ')
        : 'my current study topics';
      return `Quiz me with 5 active-recall multiple-choice questions (one at a time or together with answer key after I reply) based on: ${summary}. ${LANGUAGE_PROMPTS[lang]}`;
    },
  },
] as const;
