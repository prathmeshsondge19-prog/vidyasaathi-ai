import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  MessageSquareText,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { NavTab, QuizAttempt, RoadmapItem, WeakTopic } from '../types/study';

interface ProgressSectionProps {
  roadmap: RoadmapItem[];
  quizHistory: QuizAttempt[];
  weakTopics: WeakTopic[];
  onAskTutorTopic: (topic: string) => void;
  onRetestTopic: (topic: string) => void;
  onResetAllData: () => void;
  onNavigate: (tab: NavTab) => void;
}

export function ProgressSection({
  roadmap,
  quizHistory,
  weakTopics,
  onAskTutorTopic,
  onRetestTopic,
  onResetAllData,
  onNavigate,
}: ProgressSectionProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const totalTopics = roadmap.length;
  const completedTopics = roadmap.filter((i) => i.completed).length;
  const syllabusCompletionPct =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const quizzesAttempted = quizHistory.length;
  const avgQuizAccuracy =
    quizzesAttempted > 0
      ? Math.round(
          quizHistory.reduce((sum, q) => sum + q.percentage, 0) / quizzesAttempted
        )
      : null;

  // Group roadmap items by module for progress bars
  const moduleStats = roadmap.reduce<
    Array<{
      module: string;
      total: number;
      completed: number;
      totalHours: number;
      completedHours: number;
    }>
  >((acc, item) => {
    let mod = acc.find((m) => m.module === item.module);
    if (!mod) {
      mod = {
        module: item.module,
        total: 0,
        completed: 0,
        totalHours: 0,
        completedHours: 0,
      };
      acc.push(mod);
    }
    mod.total += 1;
    mod.totalHours += item.estimatedHours;
    if (item.completed) {
      mod.completed += 1;
      mod.completedHours += item.estimatedHours;
    }
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B365D] sm:text-3xl">
            Progress &amp; Weak-Topic Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track syllabus completion, quiz accuracy, and priority concepts flagged for
            revision.
          </p>
        </div>

        {/* Reset Demo Data Control with Confirmation */}
        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
            <span className="text-xs font-semibold text-amber-900">
              Clear all saved progress?
            </span>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                setConfirmingReset(false);
              }}
              className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Confirm Reset
            </button>
          </div>
        )}
      </div>

      {/* Top 4 KPI Cards */}
      <section
        aria-label="Key progress indicators"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Syllabus Completion</span>
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
            {syllabusCompletionPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalTopics > 0
              ? `${completedTopics} of ${totalTopics} tasks completed`
              : 'No roadmap generated yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Quizzes Attempted</span>
            <ClipboardCheck className="h-4 w-4 text-[#1B365D]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
            {quizzesAttempted}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {quizzesAttempted > 0
              ? `Latest: ${quizHistory[0].score}/${quizHistory[0].total} (${quizHistory[0].percentage}%)`
              : 'Take a 5-question quiz'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Average Quiz Accuracy</span>
            <Award className="h-4 w-4 text-[#1B365D]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
            {avgQuizAccuracy !== null ? `${avgQuizAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {avgQuizAccuracy === null
              ? 'No quiz scores recorded'
              : avgQuizAccuracy >= 60
              ? 'Status: Mastery On Track'
              : 'Status: Needs Revision'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Weak Topics (&lt; 60%)</span>
            <AlertTriangle
              className={`h-4 w-4 ${
                weakTopics.length > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]'
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
            {weakTopics.length}
          </p>
          <p
            className={`mt-1 text-xs font-semibold ${
              weakTopics.length > 0 ? 'text-amber-700' : 'text-[#10B981]'
            }`}
          >
            {weakTopics.length > 0
              ? `${weakTopics.length} topic${weakTopics.length === 1 ? '' : 's'} need revision`
              : 'All tested topics ≥ 60%'}
          </p>
        </div>
      </section>

      {/* Main 2-Column Progress Details */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Module Progress Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#1B365D]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#1B365D]">
                Progress by Module &amp; Chapter
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-[#1B365D] hover:underline"
            >
              Open Roadmap
            </button>
          </div>

          {moduleStats.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-[#F4F7FA]/60 p-8 text-center">
              <p className="text-sm font-medium text-[#1B365D]">
                No syllabus modules tracked yet.
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Generate a roadmap to monitor chapter-by-chapter completion.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {moduleStats.map((mod) => {
                const pct =
                  mod.total > 0 ? Math.round((mod.completed / mod.total) * 100) : 0;
                const isDone = pct === 100;
                return (
                  <div
                    key={mod.module}
                    className="rounded-lg border border-slate-100 bg-[#F4F7FA]/50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1B365D]">{mod.module}</p>
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          isDone ? 'text-[#10B981]' : 'text-slate-600'
                        }`}
                      >
                        {mod.completed}/{mod.total} tasks ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDone ? 'bg-[#10B981]' : 'bg-[#1B365D]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                      {mod.completedHours.toFixed(1)} of {mod.totalHours.toFixed(1)} hrs
                      completed
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Dedicated "Needs Revision" List */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#1B365D]">
                Needs Revision
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">Threshold: &lt; 60%</span>
          </div>

          {weakTopics.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-slate-200 bg-[#F4F7FA]/60 p-6 text-center">
              <p className="text-sm font-medium text-[#1B365D]">
                No weak topics flagged right now.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Any topic scoring below 60% in your Active-Recall Quizzes will appear here
                with a direct shortcut to your AI Tutor.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142947]"
              >
                <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Take a 5-Question Quiz</span>
              </button>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {weakTopics.map((wt) => (
                <li
                  key={wt.topic}
                  className="rounded-lg border border-amber-200 bg-amber-50/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1B365D]">{wt.topic}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {wt.module} ·{' '}
                        <span className="font-semibold text-amber-800 tabular-nums">
                          {wt.lastAccuracy}% accuracy (Needs Revision)
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onAskTutorTopic(wt.topic)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#142947]"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ask AI Tutor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRetestTopic(wt.topic)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B365D] hover:border-[#1B365D]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retest Topic</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent Quiz History Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#1B365D]">
            Recent Quiz History
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="text-xs font-semibold text-[#1B365D] hover:underline"
          >
            New Quiz
          </button>
        </div>

        {quizHistory.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">
            No quizzes completed yet. Complete your first 5-question active-recall quiz to
            see historical accuracy trends here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Scope</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5 pr-4">Accuracy</th>
                  <th className="py-2.5">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizHistory.slice(0, 10).map((attempt) => (
                  <tr key={attempt.id} className="text-slate-700">
                    <td className="py-3 pr-4 text-xs text-slate-500 tabular-nums">
                      {new Date(attempt.timestamp).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#1B365D]">
                      {attempt.scopeLabel}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                      {attempt.score} / {attempt.total}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold tabular-nums">
                      {attempt.percentage}%
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          attempt.percentage >= 60
                            ? 'text-[#10B981]'
                            : 'text-amber-700'
                        }`}
                      >
                        {attempt.percentage >= 60 ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mastered</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Needs Revision</span>
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
