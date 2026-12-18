/**
 * Firestore Security Rules Verification Specification (Dirty Dozen Adversarial Suite)
 * Matches security_spec.md and firestore.rules invariants.
 * Run against Firebase Emulator Suite when @firebase/rules-unit-testing is installed.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  actorUid: string | null;
  emailVerified: boolean;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    id: 1,
    name: 'Cross-User Profile Read',
    actorUid: 'userB',
    emailVerified: true,
    path: '/users/userA',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    actorUid: 'userA',
    emailVerified: false,
    path: '/users/userA',
    operation: 'create',
    payload: {
      ownerId: 'userA',
      syllabusText: 'Module 1: DSA',
      examDate: '2026-12-31',
      dailyHours: 3,
      preferredLanguage: 'English',
      activeTutorTopic: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Owner Spoofing on Create',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA/roadmapItems/item-1',
    operation: 'create',
    payload: { ownerId: 'userB', day: 1, topic: 'Trees' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Profile',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA',
    operation: 'create',
    payload: {
      ownerId: 'userA',
      syllabusText: 'DSA',
      examDate: '2026-12-31',
      dailyHours: 3,
      preferredLanguage: 'English',
      activeTutorTopic: '',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Update on Roadmap Item',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA/roadmapItems/item-1',
    operation: 'update',
    payload: { completed: true, bonusPoints: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA',
    operation: 'create',
    payload: {
      ownerId: 'userA',
      syllabusText: 'DSA',
      examDate: '2026-12-31',
      dailyHours: 3,
      preferredLanguage: 'English',
      activeTutorTopic: '',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable Owner Tampering on WeakTopic',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA/weakTopics/wt-1',
    operation: 'update',
    payload: { ownerId: 'userB', lastAccuracy: 40 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable Quiz Attempt Tampering',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA/quizAttempts/quiz-1',
    operation: 'update',
    payload: { score: 5, percentage: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'ID Poisoning with Oversized or Invalid ID',
    actorUid: 'userA',
    emailVerified: true,
    path: `/users/userA/roadmapItems/${'a'.repeat(160)}$bad`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized Syllabus Denial-of-Wallet String',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA',
    operation: 'create',
    payload: {
      ownerId: 'userA',
      syllabusText: 'x'.repeat(30000),
      examDate: '2026-12-31',
      dailyHours: 3,
      preferredLanguage: 'English',
      activeTutorTopic: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid Preferred Language Enum',
    actorUid: 'userA',
    emailVerified: true,
    path: '/users/userA',
    operation: 'update',
    payload: { preferredLanguage: 'Klingon' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthenticated List Scraping',
    actorUid: null,
    emailVerified: false,
    path: '/users/userA/quizAttempts',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
];
