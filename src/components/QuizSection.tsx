import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageSquareText,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavTab, QuizAttempt, QuizQuestion, TopicResult, WeakTopic } from '../types/study';
import { generateAdaptiveQuiz } from '../utils/quizGenerator';
import { parseSyllabusTopics } from '../utils/syllabusParser';

interface QuizSectionProps {
  syllabusText: string;
  weakTopics: WeakTopic[];
  initialFocusTopic: string | null;
  onClearInitialFocus: () => void;
  onLoadDemo: () => void;
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onAskTutorTopic: (topic: string) => void;
  onNavigate: (tab: NavTab) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizSection({
  syllabusText,
  weakTopics,
  initialFocusTopic,
  onClearInitialFocus,
  onLoadDemo,
  onRecordAttempt,
  onAskTutorTopic,
  onNavigate,
}: QuizSectionProps) {
  const parsedTopics = parseSyllabusTopics(syllabusText);
  const uniqueModules = Array.from(new Set(parsedTopics.map((t) => t.module)));

  const [scope, setScope] = useState<string>(initialFocusTopic || 'ALL');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitWarning, setSubmitWarning] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (scope === 'WEAK' && weakTopics.length === 0) {
      setScope('ALL');
    }
  }, [scope, weakTopics.length]);

  useEffect(() => {
    if (initialFocusTopic && syllabusText.trim()) {
      setScope(initialFocusTopic);
      const generated = generateAdaptiveQuiz(syllabusText, initialFocusTopic, 5);
      setQuestions(generated);
      setSelectedAnswers({});
      setSubmitted(false);
      setLastAttempt(null);
      setSubmitWarning(null);
      onClearInitialFocus();
    }
  }, [initialFocusTopic, syllabusText, onClearInitialFocus]);

  const handleGenerateQuiz = (overrideScope?: string) => {
    const activeScope = overrideScope ?? scope;
    const focus =
      activeScope === 'ALL'
        ? null
        : activeScope === 'WEAK'
        ? weakTopics[0]?.topic ?? null
        : activeScope;

    const generated = generateAdaptiveQuiz(syllabusText, focus, 5);
    setQuestions(generated);
    setSelectedAnswers({});
    setSubmitted(false);
    setLastAttempt(null);
    setSubmitWarning(null);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    if (submitWarning) setSubmitWarning(null);
  };

  const handleSubmitQuiz = () => {
    const unanswered = questions.filter((q) => selectedAnswers[q.id] === undefined);
    if (unanswered.length > 0) {
      setSubmitWarning(
        `Please answer all 5 questions before submitting (${unanswered.length} remaining).`
      );
      return;
    }

    let correctCount = 0;
    const topicMap = new Map<
      string,
      { topic: string; module: string; correct: number; total: number }
    >();

    for (const q of questions) {
      const isCorrect = selectedAnswers[q.id] === q.correctIndex;
      if (isCorrect) correctCount += 1;

      const existing = topicMap.get(q.topic) ?? {
        topic: q.topic,
        module: q.module,
        correct: 0,
        total: 0,
      };
      existing.total += 1;
      if (isCorrect) existing.correct += 1;
      topicMap.set(q.topic, existing);
    }

    const topicResults: TopicResult[] = Array.from(topicMap.values()).map((entry) => ({
      ...entry,
      accuracy: Math.round((entry.correct / entry.total) * 100),
    }));

    const percentage = Math.round((correctCount / questions.length) * 100);
    const attempt: QuizAttempt = {
      id: `quiz-${Date.now()}`,
      timestamp: new Date().toISOString(),
      scopeLabel:
        scope === 'ALL'
          ? 'Full Syllabus'
          : scope === 'WEAK'
          ? 'Weak Topics Review'
          : scope,
      score: correctCount,
      total: questions.length,
      percentage,
      topicResults,
    };

    setSubmitted(true);
    setSubmitWarning(null);
    setLastAttempt(attempt);
    onRecordAttempt(attempt);
  };

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B365D] sm:text-3xl">
            Adaptive Active-Recall Quiz
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Test concept mastery with 5 syllabus-grounded questions. Topics scoring below
            60% are flagged automatically for revision.
          </p>
        </div>
      </div>

      {parsedTopics.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF0F7] text-[#1B365D]">
            <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#1B365D]">
            Add Your Syllabus to Generate a Quiz
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Quizzes adapt directly to the topics in your syllabus. Paste your syllabus in
            the Roadmap tab or load the sample engineering syllabus right now.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#142947]"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Load Sample Syllabus</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#1B365D] hover:border-[#1B365D]"
            >
              <span>Go to Roadmap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Quiz Scope & Launch Bar */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1">
                <label
                  htmlFor="quiz-scope-select"
                  className="block text-xs font-semibold text-[#1B365D]"
                >
                  Quiz Topic Scope ({parsedTopics.length} syllabus topics detected)
                </label>
                <select
                  id="quiz-scope-select"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="mt-1.5 w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1B365D] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
                >
                  <option value="ALL">All Syllabus Modules (Mixed 5-Question Check)</option>
                  {weakTopics.length > 0 && (
                    <option value="WEAK">
                      Focus on Weak Topics ({weakTopics.length} flagged)
                    </option>
                  )}
                  {uniqueModules.map((mod) => (
                    <option key={mod} value={mod}>
                      Module: {mod}
                    </option>
                  ))}
                  {scope !== 'ALL' &&
                    scope !== 'WEAK' &&
                    !uniqueModules.includes(scope) && (
                      <option value={scope}>Focused Topic: {scope}</option>
                    )}
                </select>
              </div>

              <button
                type="button"
                onClick={() => handleGenerateQuiz()}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#142947] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {questions.length > 0
                    ? 'Generate New 5-Question Quiz'
                    : 'Generate 5-Question Quiz'}
                </span>
              </button>
            </div>
          </section>

          {/* Quiz Body */}
          {questions.length === 0 ? (
            <section className="rounded-xl border border-dashed border-slate-300 bg-white/80 p-10 text-center">
              <p className="font-display text-base font-semibold text-[#1B365D]">
                Ready for a 5-Question Active-Recall Check
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                Choose a syllabus module above and click Generate 5-Question Quiz to
                begin.
              </p>
            </section>
          ) : (
            <div className="space-y-5">
              {/* Graded Summary Banner */}
              {submitted && lastAttempt && (
                <section
                  aria-live="polite"
                  className={`rounded-xl border p-6 shadow-xs ${
                    lastAttempt.percentage >= 60
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-amber-300 bg-amber-50/80'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {lastAttempt.percentage >= 60 ? (
                          <CheckCircle2
                            className="h-5 w-5 text-[#10B981]"
                            aria-hidden="true"
                          />
                        ) : (
                          <AlertCircle
                            className="h-5 w-5 text-[#F59E0B]"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`text-sm font-bold ${
                            lastAttempt.percentage >= 60
                              ? 'text-emerald-900'
                              : 'text-amber-900'
                          }`}
                        >
                          {lastAttempt.percentage >= 60
                            ? 'Strong Recall — Mastery On Track'
                            : 'Needs Revision — Score Below 60%'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700 tabular-nums">
                        You scored{' '}
                        <span className="font-bold text-[#1B365D]">
                          {lastAttempt.score} / {lastAttempt.total} ({lastAttempt.percentage}
                          %)
                        </span>
                        . Topic scores have been saved to your Progress Dashboard.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleGenerateQuiz()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142947]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>New Quiz</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('progress')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#1B365D] hover:border-[#1B365D]"
                      >
                        <span>View Progress Dashboard</span>
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* Questions List */}
              <div className="space-y-4">
                {questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isCorrect = submitted && chosen === q.correctIndex;
                  const isIncorrect = submitted && chosen !== q.correctIndex;

                  return (
                    <article
                      key={q.id}
                      className={`rounded-xl border bg-white p-5 shadow-xs sm:p-6 ${
                        isCorrect
                          ? 'border-emerald-300'
                          : isIncorrect
                          ? 'border-amber-300'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-medium">
                          Question {qIdx + 1} of {questions.length} · {q.module} ·{' '}
                          <span className="text-[#1B365D]">{q.topic}</span>
                        </span>

                        {submitted && (
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isCorrect ? 'text-[#10B981]' : 'text-amber-700'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>Correct</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                                <span>Incorrect — Needs Revision</span>
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-semibold leading-snug text-[#1B365D]">
                        {q.prompt}
                      </h3>

                      <div className="mt-4 grid gap-2.5">
                        {q.options.map((optText, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isRightOption = q.correctIndex === optIdx;

                          let optionClass =
                            'border-slate-200 bg-white text-slate-700 hover:border-[#1B365D] hover:bg-[#F4F7FA]';

                          if (!submitted && isSelected) {
                            optionClass =
                              'border-[#1B365D] bg-[#EBF0F7] text-[#1B365D] font-semibold';
                          } else if (submitted) {
                            if (isRightOption) {
                              optionClass =
                                'border-[#10B981] bg-emerald-50 text-emerald-950 font-semibold';
                            } else if (isSelected && !isRightOption) {
                              optionClass =
                                'border-amber-400 bg-amber-50 text-amber-950';
                            } else {
                              optionClass = 'border-slate-200 bg-slate-50/60 text-slate-500';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${optionClass}`}
                            >
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                                  !submitted && isSelected
                                    ? 'border-[#1B365D] bg-[#1B365D] text-white'
                                    : submitted && isRightOption
                                    ? 'border-[#10B981] bg-[#10B981] text-white'
                                    : submitted && isSelected && !isRightOption
                                    ? 'border-amber-500 bg-amber-500 text-white'
                                    : 'border-slate-300 bg-[#F4F7FA] text-slate-700'
                                }`}
                              >
                                {OPTION_LETTERS[optIdx]}
                              </span>
                              <span className="flex-1">{optText}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation Panel after submission */}
                      {submitted && (
                        <div
                          className={`mt-4 rounded-lg border p-3.5 text-xs leading-relaxed ${
                            isCorrect
                              ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
                              : 'border-amber-200 bg-amber-50/60 text-amber-950'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold">
                              Explanation:{' '}
                              <span className="font-normal">{q.explanation}</span>
                            </p>
                            {isIncorrect && (
                              <button
                                type="button"
                                onClick={() => onAskTutorTopic(q.topic)}
                                className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#1B365D] hover:border-[#1B365D]"
                              >
                                <MessageSquareText
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Review in AI Tutor</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Submit Footer */}
              {!submitted && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div>
                    <p className="text-sm font-semibold text-[#1B365D] tabular-nums">
                      {answeredCount} of {questions.length} questions answered
                    </p>
                    {submitWarning && (
                      <p className="mt-1 text-xs font-medium text-amber-700">
                        {submitWarning}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B365D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#142947] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
                  >
                    <span>Submit Quiz &amp; Grade</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
