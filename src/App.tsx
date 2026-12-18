/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { HomeSection } from './components/HomeSection';
import { Navbar } from './components/Navbar';
import { ProgressSection } from './components/ProgressSection';
import { QuizSection } from './components/QuizSection';
import { RoadmapSection } from './components/RoadmapSection';
import { TutorSection } from './components/TutorSection';
import { auth, googleProvider } from './lib/firebase';
import {
  loadUserStudyStateFromFirestore,
  recordQuizInFirestore,
  replaceRoadmapInFirestore,
  resetAllFirestoreData,
  saveProfileSettingsToFirestore,
  syncFullStateToFirestore,
  toggleRoadmapItemInFirestore,
} from './lib/firestoreSync';
import {
  NavTab,
  PreferredLanguage,
  QuizAttempt,
  RoadmapItem,
  StudyState,
  WeakTopic,
} from './types/study';
import {
  clearStudyState,
  createDemoState,
  createInitialState,
  loadStudyState,
  saveStudyState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<StudyState>(() => loadStudyState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [quizFocusTopic, setQuizFocusTopic] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [dbNotice, setDbNotice] = useState<{
    type: 'info' | 'warning';
    text: string;
  } | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const syllabusDebounceRef = useRef<number | null>(null);
  const isHydratingRef = useRef(false);

  // Always keep localStorage synced as fast local cache & offline fallback
  useEffect(() => {
    saveStudyState(state);
  }, [state]);

  // Auth Readiness Gate + Firestore Hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        return;
      }

      isHydratingRef.current = true;
      setIsSyncing(true);
      try {
        const cloudState = await loadUserStudyStateFromFirestore(nextUser.uid);
        if (cloudState) {
          setState(cloudState);
        } else {
          const currentLocal = stateRef.current;
          const hasLocalData =
            Boolean(currentLocal.syllabusText.trim()) ||
            currentLocal.roadmap.length > 0 ||
            currentLocal.weakTopics.length > 0;
          if (hasLocalData) {
            await syncFullStateToFirestore(nextUser.uid, currentLocal);
          }
        }
        setDbNotice(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('Quota exceeded')) {
          setDbNotice({
            type: 'warning',
            text: 'Firestore daily free-tier quota exceeded. Changes are still saved locally on this device.',
          });
        } else {
          setDbNotice({
            type: 'warning',
            text: 'Could not reach cloud database right now. Continuing with local browser storage.',
          });
        }
      } finally {
        isHydratingRef.current = false;
        setIsSyncing(false);
      }
    });

    return () => {
      unsubscribe();
      if (syllabusDebounceRef.current) {
        window.clearTimeout(syllabusDebounceRef.current);
      }
    };
  }, []);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setDbNotice({
          type: 'warning',
          text: 'Google Sign-In was blocked or cancelled. Please allow popups to enable cloud sync.',
        });
      }
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setDbNotice({
        type: 'info',
        text: 'Signed out of cloud sync. Your study data remains saved locally in this browser.',
      });
    } catch {
      // Ignore signout errors
    }
  }, []);

  const scheduleProfileSync = useCallback(
    (nextState: StudyState) => {
      if (!user || isHydratingRef.current) return;
      if (syllabusDebounceRef.current) {
        window.clearTimeout(syllabusDebounceRef.current);
      }
      syllabusDebounceRef.current = window.setTimeout(async () => {
        try {
          setIsSyncing(true);
          await saveProfileSettingsToFirestore(user.uid, nextState, 'syllabus');
        } catch {
          setDbNotice({
            type: 'warning',
            text: 'Cloud sync paused temporarily; changes saved locally.',
          });
        } finally {
          setIsSyncing(false);
        }
      }, 1200);
    },
    [user]
  );

  const handleLoadDemo = useCallback(() => {
    const demo = createDemoState();
    const nextState: StudyState = {
      ...demo,
      preferredLanguage: stateRef.current.preferredLanguage,
    };
    setState(nextState);

    if (user) {
      setIsSyncing(true);
      void replaceRoadmapInFirestore(user.uid, nextState, nextState.roadmap)
        .then((normalizedItems) => {
          setState((curr) => ({ ...curr, roadmap: normalizedItems }));
        })
        .catch(() => {
          setDbNotice({
            type: 'warning',
            text: 'Demo roadmap saved locally; cloud sync will retry later.',
          });
        })
        .finally(() => setIsSyncing(false));
    }
  }, [user]);

  const handleToggleRoadmapComplete = useCallback(
    (id: string) => {
      const target = stateRef.current.roadmap.find((item) => item.id === id);
      if (!target) return;
      const updatedCompleted = !target.completed;

      setState((prev) => ({
        ...prev,
        roadmap: prev.roadmap.map((item) =>
          item.id === id ? { ...item, completed: updatedCompleted } : item
        ),
      }));

      if (user) {
        void toggleRoadmapItemInFirestore(user.uid, id, updatedCompleted).catch(() => {
          setDbNotice({
            type: 'warning',
            text: 'Task status saved locally; cloud sync failed.',
          });
        });
      }
    },
    [user]
  );

  const handleSetRoadmap = useCallback(
    (items: RoadmapItem[]) => {
      const nextState = { ...stateRef.current, roadmap: items };
      setState(nextState);

      if (user) {
        if (syllabusDebounceRef.current) {
          window.clearTimeout(syllabusDebounceRef.current);
        }
        setIsSyncing(true);
        void replaceRoadmapInFirestore(user.uid, nextState, items)
          .then((normalizedItems) => {
            setState((curr) => ({ ...curr, roadmap: normalizedItems }));
          })
          .catch(() => {
            setDbNotice({
              type: 'warning',
              text: 'Roadmap saved locally; cloud sync failed.',
            });
          })
          .finally(() => setIsSyncing(false));
      }
    },
    [user]
  );

  const handleAskTutorTopic = useCallback(
    (topic: string) => {
      const nextState: StudyState = {
        ...stateRef.current,
        activeTutorTopic: topic,
      };
      setState(nextState);
      setActiveTab('tutor');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (user) {
        void saveProfileSettingsToFirestore(user.uid, nextState, 'tutorTopic').catch(
          () => {}
        );
      }
    },
    [user]
  );

  const handleRetestTopic = useCallback((topic: string) => {
    setQuizFocusTopic(topic);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecordQuizAttempt = useCallback(
    (attempt: QuizAttempt) => {
      const prev = stateRef.current;
      const nextWeakMap = new Map<string, WeakTopic>();
      for (const existing of prev.weakTopics) {
        nextWeakMap.set(existing.topic, existing);
      }

      const clearedTopics: string[] = [];
      for (const tr of attempt.topicResults) {
        if (tr.accuracy < 60) {
          const prevEntry = nextWeakMap.get(tr.topic);
          nextWeakMap.set(tr.topic, {
            topic: tr.topic,
            module: tr.module,
            lastAccuracy: tr.accuracy,
            attempts: (prevEntry?.attempts ?? 0) + 1,
            lastTestedAt: attempt.timestamp,
          });
        } else {
          if (nextWeakMap.has(tr.topic)) {
            clearedTopics.push(tr.topic);
            nextWeakMap.delete(tr.topic);
          }
        }
      }

      const nextWeakTopics = Array.from(nextWeakMap.values());
      const nextState: StudyState = {
        ...prev,
        quizHistory: [attempt, ...prev.quizHistory],
        weakTopics: nextWeakTopics,
      };
      setState(nextState);

      if (user) {
        setIsSyncing(true);
        void recordQuizInFirestore(
          user.uid,
          nextState,
          attempt,
          nextWeakTopics,
          clearedTopics
        )
          .catch(() => {
            setDbNotice({
              type: 'warning',
              text: 'Quiz score saved locally; cloud sync failed.',
            });
          })
          .finally(() => setIsSyncing(false));
      }
    },
    [user]
  );

  const handleResetAllData = useCallback(() => {
    clearStudyState();
    setState(createInitialState());
    setQuizFocusTopic(null);

    if (user) {
      setIsSyncing(true);
      void resetAllFirestoreData(user.uid)
        .catch(() => {
          setDbNotice({
            type: 'warning',
            text: 'Local data cleared; cloud reset encountered a temporary error.',
          });
        })
        .finally(() => setIsSyncing(false));
    }
  }, [user]);

  const handleChangeLanguage = useCallback(
    (lang: PreferredLanguage) => {
      const nextState: StudyState = {
        ...stateRef.current,
        preferredLanguage: lang,
      };
      setState(nextState);

      if (user) {
        void saveProfileSettingsToFirestore(user.uid, nextState, 'language').catch(
          () => {}
        );
      }
    },
    [user]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FA] text-[#1B365D]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        userEmail={user?.email ?? null}
        authReady={authReady}
        isSyncing={isSyncing}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {dbNotice && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs font-medium ${
              dbNotice.type === 'warning'
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {dbNotice.type === 'warning' ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
              )}
              <span>{dbNotice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setDbNotice(null)}
              aria-label="Dismiss notice"
              className="rounded p-1 hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'home' && (
          <HomeSection
            state={state}
            onNavigate={setActiveTab}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapSection
            syllabusText={state.syllabusText}
            examDate={state.examDate}
            dailyHours={state.dailyHours}
            roadmap={state.roadmap}
            onUpdateSyllabus={(syllabusText) => {
              const next = { ...stateRef.current, syllabusText };
              setState(next);
              scheduleProfileSync(next);
            }}
            onUpdateExamDate={(examDate) => {
              const next = { ...stateRef.current, examDate };
              setState(next);
              scheduleProfileSync(next);
            }}
            onUpdateDailyHours={(dailyHours) => {
              const next = { ...stateRef.current, dailyHours };
              setState(next);
              scheduleProfileSync(next);
            }}
            onSetRoadmap={handleSetRoadmap}
            onToggleComplete={handleToggleRoadmapComplete}
            onAskTutorTopic={handleAskTutorTopic}
          />
        )}

        {activeTab === 'tutor' && (
          <TutorSection
            syllabusText={state.syllabusText}
            examDate={state.examDate}
            dailyHours={state.dailyHours}
            preferredLanguage={state.preferredLanguage}
            activeTutorTopic={state.activeTutorTopic}
            onChangeLanguage={handleChangeLanguage}
            onClearActiveTopic={() => {
              const next = { ...stateRef.current, activeTutorTopic: null };
              setState(next);
              if (user) {
                void saveProfileSettingsToFirestore(user.uid, next, 'tutorTopic').catch(
                  () => {}
                );
              }
            }}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizSection
            syllabusText={state.syllabusText}
            weakTopics={state.weakTopics}
            initialFocusTopic={quizFocusTopic}
            onClearInitialFocus={() => setQuizFocusTopic(null)}
            onLoadDemo={handleLoadDemo}
            onRecordAttempt={handleRecordQuizAttempt}
            onAskTutorTopic={handleAskTutorTopic}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressSection
            roadmap={state.roadmap}
            quizHistory={state.quizHistory}
            weakTopics={state.weakTopics}
            onAskTutorTopic={handleAskTutorTopic}
            onRetestTopic={handleRetestTopic}
            onResetAllData={handleResetAllData}
            onNavigate={setActiveTab}
          />
        )}
      </main>

      <Footer onNavigate={setActiveTab} />
    </div>
  );
}
