import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  PreferredLanguage,
  QuizAttempt,
  RoadmapItem,
  StudyState,
  WeakTopic,
} from '../types/study';
import { getDefaultExamDate } from '../utils/syllabusParser';
import { OperationType, db, handleFirestoreError } from './firebase';

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

export function topicToWeakId(topic: string): string {
  // Deterministic safe ID matching ^[a-zA-Z0-9_-]{1,128}$
  let hash = 0;
  for (let i = 0; i < topic.length; i++) {
    hash = (hash * 31 + topic.charCodeAt(i)) | 0;
  }
  const hex = Math.abs(hash).toString(16);
  const slug = sanitizeFirestoreId(topic.toLowerCase()).slice(0, 72);
  return `wt-${slug}-${hex}`;
}

function clampString(val: string, maxLen: number): string {
  return val.slice(0, maxLen);
}

function clampHours(val: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return 3;
  return Math.max(0.5, Math.min(14, Math.round(val * 4) / 4));
}

function normalizeDateISO(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  return getDefaultExamDate(14);
}

function toISOStringFromFirestore(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function loadUserStudyStateFromFirestore(
  uid: string
): Promise<StudyState | null> {
  const profilePath = `users/${uid}`;
  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (!profileSnap.exists()) {
    return null;
  }

  const profileData = profileSnap.data();

  const roadmapPath = `users/${uid}/roadmapItems`;
  let roadmapDocs;
  try {
    const roadmapQuery = query(
      collection(db, roadmapPath),
      where('ownerId', '==', uid),
      limit(250)
    );
    roadmapDocs = await getDocs(roadmapQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, roadmapPath);
  }

  const roadmap: RoadmapItem[] = roadmapDocs.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        day: Number(data.day) || 1,
        dateISO: String(data.dateISO || getDefaultExamDate(14)),
        dateLabel: String(data.dateLabel || ''),
        module: String(data.module || 'Core Concepts'),
        topic: String(data.topic || ''),
        estimatedHours: Number(data.estimatedHours) || 1,
        isRevision: Boolean(data.isRevision),
        completed: Boolean(data.completed),
        _sortOrder: Number(data.sortOrder) || 0,
      };
    })
    .sort((a, b) => a._sortOrder - b._sortOrder)
    .map(({ _sortOrder: _, ...item }) => item);

  const attemptsPath = `users/${uid}/quizAttempts`;
  let attemptDocs;
  try {
    const attemptQuery = query(
      collection(db, attemptsPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    attemptDocs = await getDocs(attemptQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, attemptsPath);
  }

  const quizHistory: QuizAttempt[] = attemptDocs.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        timestamp: toISOStringFromFirestore(data.createdAt),
        scopeLabel: String(data.scopeLabel || 'Full Syllabus'),
        score: Number(data.score) || 0,
        total: Number(data.total) || 5,
        percentage: Number(data.percentage) || 0,
        topicResults: Array.isArray(data.topicResults) ? data.topicResults : [],
      };
    })
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const weakPath = `users/${uid}/weakTopics`;
  let weakDocs;
  try {
    const weakQuery = query(
      collection(db, weakPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    weakDocs = await getDocs(weakQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, weakPath);
  }

  const weakTopics: WeakTopic[] = weakDocs.docs.map((d) => {
    const data = d.data();
    return {
      topic: String(data.topic || ''),
      module: String(data.module || ''),
      lastAccuracy: Number(data.lastAccuracy) || 0,
      attempts: Number(data.attempts) || 1,
      lastTestedAt: toISOStringFromFirestore(data.updatedAt),
    };
  });

  const preferredLang = profileData.preferredLanguage;
  const preferredLanguage: PreferredLanguage =
    preferredLang === 'Hindi' || preferredLang === 'Marathi' ? preferredLang : 'English';

  return {
    syllabusText: String(profileData.syllabusText || ''),
    examDate: normalizeDateISO(String(profileData.examDate || '')),
    dailyHours: clampHours(Number(profileData.dailyHours)),
    roadmap,
    quizHistory,
    weakTopics,
    preferredLanguage,
    activeTutorTopic: profileData.activeTutorTopic
      ? String(profileData.activeTutorTopic)
      : null,
  };
}

function buildProfilePayload(uid: string, state: StudyState, isCreate: boolean) {
  const base = {
    ownerId: uid,
    syllabusText: clampString(state.syllabusText, 25000),
    examDate: normalizeDateISO(state.examDate),
    dailyHours: clampHours(state.dailyHours),
    preferredLanguage: state.preferredLanguage,
    activeTutorTopic: clampString(state.activeTutorTopic || '', 300),
    updatedAt: serverTimestamp(),
  };
  return isCreate ? { ...base, createdAt: serverTimestamp() } : base;
}

export async function ensureUserProfileDoc(uid: string, state: StudyState): Promise<void> {
  const profileRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, buildProfilePayload(uid, state, true));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function syncFullStateToFirestore(
  uid: string,
  state: StudyState
): Promise<void> {
  const profileRef = doc(db, 'users', uid);
  try {
    const batch = writeBatch(db);
    batch.set(profileRef, buildProfilePayload(uid, state, true));

    const cappedItems = state.roadmap.slice(0, 250);
    cappedItems.forEach((item, index) => {
      const safeId = sanitizeFirestoreId(item.id);
      const itemRef = doc(db, `users/${uid}/roadmapItems`, safeId);
      batch.set(itemRef, {
        ownerId: uid,
        day: Math.max(1, Math.min(365, Math.round(item.day))),
        dateISO: normalizeDateISO(item.dateISO),
        dateLabel: clampString(item.dateLabel || `Day ${item.day}`, 40),
        module: clampString(item.module || 'Core Concepts', 160),
        topic: clampString(item.topic || 'Study Topic', 300),
        estimatedHours: Math.max(0.25, Math.min(14, Number(item.estimatedHours) || 1)),
        isRevision: Boolean(item.isRevision),
        completed: Boolean(item.completed),
        sortOrder: index,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    state.weakTopics.slice(0, 50).forEach((wt) => {
      const wtId = topicToWeakId(wt.topic);
      const wtRef = doc(db, `users/${uid}/weakTopics`, wtId);
      batch.set(wtRef, {
        ownerId: uid,
        topic: clampString(wt.topic, 300),
        module: clampString(wt.module || 'General', 160),
        lastAccuracy: Math.max(0, Math.min(100, Math.round(wt.lastAccuracy))),
        attempts: Math.max(1, Math.min(1000, Math.round(wt.attempts))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function saveProfileSettingsToFirestore(
  uid: string,
  state: StudyState,
  changedFields: 'syllabus' | 'language' | 'tutorTopic'
): Promise<void> {
  const path = `users/${uid}`;
  const profileRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, buildProfilePayload(uid, state, true));
      return;
    }

    if (changedFields === 'language') {
      await updateDoc(profileRef, {
        preferredLanguage: state.preferredLanguage,
        updatedAt: serverTimestamp(),
      });
    } else if (changedFields === 'tutorTopic') {
      await updateDoc(profileRef, {
        activeTutorTopic: clampString(state.activeTutorTopic || '', 300),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(profileRef, {
        syllabusText: clampString(state.syllabusText, 25000),
        examDate: normalizeDateISO(state.examDate),
        dailyHours: clampHours(state.dailyHours),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function replaceRoadmapInFirestore(
  uid: string,
  state: StudyState,
  items: RoadmapItem[]
): Promise<RoadmapItem[]> {
  const roadmapPath = `users/${uid}/roadmapItems`;
  try {
    await ensureUserProfileDoc(uid, state);
    await saveProfileSettingsToFirestore(uid, state, 'syllabus');

    const existingSnap = await getDocs(
      query(collection(db, roadmapPath), where('ownerId', '==', uid), limit(300))
    );

    const normalizedItems = items.slice(0, 250).map((item, idx) => ({
      ...item,
      id: sanitizeFirestoreId(`${idx + 1}-${item.id}`),
    }));

    // Delete existing items in safe chunks
    for (let i = 0; i < existingSnap.docs.length; i += 400) {
      const delBatch = writeBatch(db);
      existingSnap.docs.slice(i, i + 400).forEach((docSnap) => {
        delBatch.delete(docSnap.ref);
      });
      await delBatch.commit();
    }

    // Write new items in safe chunks
    for (let i = 0; i < normalizedItems.length; i += 400) {
      const createBatch = writeBatch(db);
      normalizedItems.slice(i, i + 400).forEach((item, offset) => {
        const index = i + offset;
        const ref = doc(db, roadmapPath, item.id);
        createBatch.set(ref, {
          ownerId: uid,
          day: Math.max(1, Math.min(365, Math.round(item.day))),
          dateISO: normalizeDateISO(item.dateISO),
          dateLabel: clampString(item.dateLabel || `Day ${item.day}`, 40),
          module: clampString(item.module || 'Core Concepts', 160),
          topic: clampString(item.topic || 'Study Topic', 300),
          estimatedHours: Math.max(0.25, Math.min(14, Number(item.estimatedHours) || 1)),
          isRevision: Boolean(item.isRevision),
          completed: Boolean(item.completed),
          sortOrder: index,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await createBatch.commit();
    }
    return normalizedItems;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, roadmapPath);
  }
}

export async function toggleRoadmapItemInFirestore(
  uid: string,
  itemId: string,
  completed: boolean
): Promise<void> {
  const safeId = sanitizeFirestoreId(itemId);
  const path = `users/${uid}/roadmapItems/${safeId}`;
  try {
    await updateDoc(doc(db, `users/${uid}/roadmapItems`, safeId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordQuizInFirestore(
  uid: string,
  state: StudyState,
  attempt: QuizAttempt,
  nextWeakTopics: WeakTopic[],
  clearedTopics: string[]
): Promise<void> {
  const attemptsPath = `users/${uid}/quizAttempts`;
  try {
    await ensureUserProfileDoc(uid, state);

    const safeAttemptId = sanitizeFirestoreId(attempt.id);
    const boundedResults = attempt.topicResults.slice(0, 20).map((tr) => ({
      topic: clampString(tr.topic, 300),
      module: clampString(tr.module || 'General', 160),
      correct: Math.max(0, Math.round(tr.correct)),
      total: Math.max(1, Math.round(tr.total)),
      accuracy: Math.max(0, Math.min(100, Math.round(tr.accuracy))),
    }));

    await setDoc(doc(db, attemptsPath, safeAttemptId), {
      ownerId: uid,
      scopeLabel: clampString(attempt.scopeLabel, 160),
      score: Math.max(0, Math.min(50, Math.round(attempt.score))),
      total: Math.max(1, Math.min(50, Math.round(attempt.total))),
      percentage: Math.max(0, Math.min(100, Math.round(attempt.percentage))),
      topicResults: boundedResults,
      createdAt: serverTimestamp(),
    });

    for (const tr of attempt.topicResults) {
      if (tr.accuracy < 60) {
        const matched = nextWeakTopics.find((w) => w.topic === tr.topic);
        const wtId = topicToWeakId(tr.topic);
        const wtRef = doc(db, `users/${uid}/weakTopics`, wtId);
        const existingSnap = await getDoc(wtRef);

        if (existingSnap.exists()) {
          await updateDoc(wtRef, {
            lastAccuracy: Math.max(0, Math.min(100, Math.round(tr.accuracy))),
            attempts: Math.max(1, Math.min(1000, matched?.attempts ?? 1)),
            module: clampString(tr.module || 'General', 160),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(wtRef, {
            ownerId: uid,
            topic: clampString(tr.topic, 300),
            module: clampString(tr.module || 'General', 160),
            lastAccuracy: Math.max(0, Math.min(100, Math.round(tr.accuracy))),
            attempts: Math.max(1, Math.min(1000, matched?.attempts ?? 1)),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    for (const topicName of clearedTopics) {
      const wtId = topicToWeakId(topicName);
      const wtRef = doc(db, `users/${uid}/weakTopics`, wtId);
      const existingSnap = await getDoc(wtRef);
      if (existingSnap.exists()) {
        await deleteDoc(wtRef);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, attemptsPath);
  }
}

export async function resetAllFirestoreData(uid: string): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    const subcollections = ['roadmapItems', 'quizAttempts', 'weakTopics'] as const;
    const batch = writeBatch(db);

    for (const sub of subcollections) {
      const subPath = `${userPath}/${sub}`;
      const snap = await getDocs(
        query(collection(db, subPath), where('ownerId', '==', uid), limit(300))
      );
      snap.docs.forEach((d) => batch.delete(d.ref));
    }

    const profileRef = doc(db, 'users', uid);
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      batch.delete(profileRef);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, userPath);
  }
}
