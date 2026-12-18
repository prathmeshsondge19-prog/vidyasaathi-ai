import { SAMPLE_ENGINEERING_SYLLABUS, STORAGE_KEY } from '../config/constants';
import { StudyState } from '../types/study';
import { generateStudyRoadmap, getDefaultExamDate } from './syllabusParser';

export function createInitialState(): StudyState {
  return {
    syllabusText: '',
    examDate: getDefaultExamDate(14),
    dailyHours: 3,
    roadmap: [],
    quizHistory: [],
    weakTopics: [],
    preferredLanguage: 'English',
    activeTutorTopic: null,
  };
}

export function createDemoState(): StudyState {
  const examDate = getDefaultExamDate(14);
  const dailyHours = 3;
  const { items } = generateStudyRoadmap(SAMPLE_ENGINEERING_SYLLABUS, examDate, dailyHours);
  return {
    syllabusText: SAMPLE_ENGINEERING_SYLLABUS,
    examDate,
    dailyHours,
    roadmap: items,
    quizHistory: [],
    weakTopics: [],
    preferredLanguage: 'English',
    activeTutorTopic: null,
  };
}

export function loadStudyState(): StudyState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    return {
      syllabusText: typeof parsed.syllabusText === 'string' ? parsed.syllabusText : '',
      examDate:
        typeof parsed.examDate === 'string' && parsed.examDate
          ? parsed.examDate
          : getDefaultExamDate(14),
      dailyHours:
        typeof parsed.dailyHours === 'number' && parsed.dailyHours > 0
          ? parsed.dailyHours
          : 3,
      roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      weakTopics: Array.isArray(parsed.weakTopics) ? parsed.weakTopics : [],
      preferredLanguage:
        parsed.preferredLanguage === 'Hindi' ||
        parsed.preferredLanguage === 'Marathi' ||
        parsed.preferredLanguage === 'English'
          ? parsed.preferredLanguage
          : 'English',
      activeTutorTopic:
        typeof parsed.activeTutorTopic === 'string' ? parsed.activeTutorTopic : null,
    };
  } catch {
    return createInitialState();
  }
}

export function saveStudyState(state: StudyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function clearStudyState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors silently
  }
}
