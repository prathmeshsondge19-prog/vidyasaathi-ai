import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  MessageSquareText,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { SAMPLE_ENGINEERING_SYLLABUS } from '../config/constants';
import { RoadmapItem } from '../types/study';
import { generateStudyRoadmap, getDefaultExamDate } from '../utils/syllabusParser';

interface RoadmapSectionProps {
  syllabusText: string;
  examDate: string;
  dailyHours: number;
  roadmap: RoadmapItem[];
  onUpdateSyllabus: (text: string) => void;
  onUpdateExamDate: (date: string) => void;
  onUpdateDailyHours: (hours: number) => void;
  onSetRoadmap: (items: RoadmapItem[]) => void;
  onToggleComplete: (id: string) => void;
  onAskTutorTopic: (topic: string) => void;
}

type ChecklistFilter = 'all' | 'remaining' | 'completed' | 'revision';

export function RoadmapSection({
  syllabusText,
  examDate,
  dailyHours,
  roadmap,
  onUpdateSyllabus,
  onUpdateExamDate,
  onUpdateDailyHours,
  onSetRoadmap,
  onToggleComplete,
  onAskTutorTopic,
}: RoadmapSectionProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [capacityWarning, setCapacityWarning] = useState<string | null>(null);
  const [filter, setFilter] = useState<ChecklistFilter>('all');
  const [hoursInput, setHoursInput] = useState<string>(String(dailyHours));

  useEffect(() => {
    setHoursInput(String(dailyHours));
  }, [dailyHours]);

  const handleGenerate = () => {
    if (!syllabusText.trim()) {
      setValidationError(
        'Please paste your syllabus topics or notes before generating a study roadmap, or load the sample engineering syllabus.'
      );
      setCapacityWarning(null);
      return;
    }

    const parsedHours = parseFloat(hoursInput);
    const effectiveHours = Number.isNaN(parsedHours)
      ? dailyHours
      : Math.max(0.5, Math.min(14, parsedHours));
    onUpdateDailyHours(effectiveHours);
    setHoursInput(String(effectiveHours));

    const { items, warning } = generateStudyRoadmap(
      syllabusText,
      examDate,
      effectiveHours,
      roadmap
    );

    if (items.length === 0) {
      setValidationError(
        'We could not detect individual topics. Please list topics one per line or separated by commas.'
      );
      return;
    }

    const todayISO = getDefaultExamDate(0);
    let finalWarning = warning;
    if (examDate && examDate < todayISO) {
      finalWarning =
        'Your target exam date is in the past, so topics were condensed into a 1-day sprint. Update the Target Exam Date to spread sessions across multiple days.';
    }

    setValidationError(null);
    setCapacityWarning(finalWarning);
    onSetRoadmap(items);
  };

  const handleLoadSample = () => {
    const defaultDate = getDefaultExamDate(14);
    const defaultHours = 3;
    onUpdateSyllabus(SAMPLE_ENGINEERING_SYLLABUS);
    onUpdateExamDate(defaultDate);
    onUpdateDailyHours(defaultHours);
    setHoursInput(String(defaultHours));
    const { items, warning } = generateStudyRoadmap(
      SAMPLE_ENGINEERING_SYLLABUS,
      defaultDate,
      defaultHours
    );
    setValidationError(null);
    setCapacityWarning(warning);
    onSetRoadmap(items);
  };

  const filteredItems = roadmap.filter((item) => {
    if (filter === 'remaining') return !item.completed;
    if (filter === 'completed') return item.completed;
    if (filter === 'revision') return item.isRevision;
    return true;
  });

  // Group filtered items by Day
  const groupedDays = filteredItems.reduce<
    Array<{ day: number; dateLabel: string; totalHours: number; items: RoadmapItem[] }>
  >((acc, item) => {
    let group = acc.find((g) => g.day === item.day);
    if (!group) {
      group = { day: item.day, dateLabel: item.dateLabel, totalHours: 0, items: [] };
      acc.push(group);
    }
    group.items.push(item);
    group.totalHours += item.estimatedHours;
    return acc;
  }, []);

  const totalTopics = roadmap.length;
  const completedCount = roadmap.filter((i) => i.completed).length;
  const totalHoursPlanned = roadmap.reduce((sum, i) => sum + i.estimatedHours, 0);
  const revisionCount = roadmap.filter((i) => i.isRevision).length;
  const completionPct =
    totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B365D] sm:text-3xl">
            Syllabus-to-Roadmap Generator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Paste your course topics, set your exam timeline, and generate a paced
            day-by-day checklist with built-in revision buffers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0 transition-colors hover:border-[#1B365D] hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Load Sample Engineering Syllabus</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Panel: Syllabus Input & Timeline Settings */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="space-y-5">
            <div>
              <label
                htmlFor="syllabus-textarea"
                className="block text-sm font-semibold text-[#1B365D]"
              >
                Course Syllabus Topics or Study Notes
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Include module headings (e.g., Module 1: ...) and list one topic per line.
              </p>
              <textarea
                id="syllabus-textarea"
                rows={11}
                value={syllabusText}
                onChange={(e) => {
                  onUpdateSyllabus(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={`Example:\nModule 1: Data Structures\n- Binary Search Trees & AVL Rotations\n- Graph Traversals (BFS & DFS)\n\nModule 2: Operating Systems\n- CPU Scheduling Algorithms\n- Virtual Memory & Paging`}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F4F7FA]/50 p-3 text-sm leading-relaxed text-[#1B365D] placeholder:text-slate-400 focus:border-[#1B365D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="exam-date-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#1B365D]"
                >
                  <Calendar className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Target Exam Date</span>
                </label>
                <input
                  id="exam-date-input"
                  type="date"
                  value={examDate}
                  onChange={(e) => onUpdateExamDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1B365D] tabular-nums focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="daily-hours-input"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#1B365D]"
                >
                  <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Daily Study Hours</span>
                </label>
                <input
                  id="daily-hours-input"
                  type="number"
                  min={0.5}
                  max={14}
                  step={0.5}
                  value={hoursInput}
                  onChange={(e) => {
                    const nextStr = e.target.value;
                    setHoursInput(nextStr);
                    const val = parseFloat(nextStr);
                    if (!Number.isNaN(val) && val >= 0.5 && val <= 14) {
                      onUpdateDailyHours(val);
                    }
                  }}
                  onBlur={() => {
                    const val = parseFloat(hoursInput);
                    const clamped = Number.isNaN(val)
                      ? dailyHours
                      : Math.max(0.5, Math.min(14, val));
                    setHoursInput(String(clamped));
                    onUpdateDailyHours(clamped);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1B365D] tabular-nums focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
                />
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                  aria-hidden="true"
                />
                <span>{validationError}</span>
              </div>
            )}

            {capacityWarning && !validationError && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                  aria-hidden="true"
                />
                <span>{capacityWarning}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#142947] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Generate Study Roadmap</span>
            </button>
          </div>
        </section>

        {/* Right Panel: Day-by-Day Roadmap Checklist */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          {roadmap.length === 0 ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-[#F4F7FA]/60 p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF0F7] text-[#1B365D]">
                <Calendar className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-[#1B365D]">
                Your Personalized Schedule Will Appear Here
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Paste your syllabus on the left and click Generate Study Roadmap, or load
                the sample engineering syllabus to explore a ready-made 14-day plan.
              </p>
              <button
                type="button"
                onClick={handleLoadSample}
                className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142947]"
              >
                <span>Load Sample &amp; Generate Now</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1B365D]">
                    Day-by-Day Study Checklist
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {completedCount} of {totalTopics} completed ({completionPct}%) ·{' '}
                    {totalHoursPlanned.toFixed(1)} total hrs · {revisionCount} revision
                    buffer{revisionCount === 1 ? '' : 's'}
                  </p>
                </div>

                {/* Filter Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Filter roadmap tasks"
                  className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F7FA] p-1"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'remaining', label: 'Remaining' },
                      { id: 'completed', label: 'Done' },
                      { id: 'revision', label: 'Revision' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={filter === tab.id}
                      onClick={() => setFilter(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        filter === tab.id
                          ? 'bg-white font-semibold text-[#1B365D] shadow-xs'
                          : 'text-slate-600 hover:text-[#1B365D]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Overall Progress Bar */}
              <div className="space-y-1.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>

              {/* Grouped Days */}
              {groupedDays.length === 0 ? (
                <div className="rounded-lg bg-[#F4F7FA] p-6 text-center text-sm text-slate-600">
                  No tasks match this filter. Switch back to All to see your full schedule.
                </div>
              ) : (
                <div className="space-y-5">
                  {groupedDays.map((group) => (
                    <div
                      key={group.day}
                      className="rounded-lg border border-slate-200 bg-[#F4F7FA]/40 p-4"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#1B365D] tabular-nums">
                          <span>Day {group.day}</span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="font-medium text-slate-600">
                            {group.dateLabel}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                          {group.totalHours.toFixed(1)} hrs scheduled
                        </span>
                      </div>

                      <ul className="space-y-2">
                        {group.items.map((item) => (
                          <li
                            key={item.id}
                            className={`flex items-start justify-between gap-3 rounded-lg border p-3 transition-colors ${
                              item.completed
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : item.isRevision
                                ? 'border-amber-200 bg-amber-50/40'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <label className="flex flex-1 cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={item.completed}
                                onChange={() => onToggleComplete(item.id)}
                                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#10B981] accent-[#10B981] focus:ring-[#1B365D]"
                              />
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-sm font-medium ${
                                    item.completed
                                      ? 'text-slate-500 line-through'
                                      : 'text-[#1B365D]'
                                  }`}
                                >
                                  {item.topic}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                                  <span>{item.module}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {item.estimatedHours.toFixed(1)} hrs
                                  </span>
                                  {item.isRevision && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-semibold text-amber-700">
                                        Revision Buffer
                                      </span>
                                    </>
                                  )}
                                  {item.completed && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 font-semibold text-[#10B981]">
                                        <CheckCircle2
                                          className="h-3.5 w-3.5"
                                          aria-hidden="true"
                                        />
                                        Completed
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </label>

                            <button
                              type="button"
                              onClick={() => onAskTutorTopic(item.topic)}
                              title={`Ask AI Tutor about ${item.topic}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B365D] hover:border-[#1B365D] hover:bg-[#F4F7FA]"
                            >
                              <MessageSquareText
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span className="hidden sm:inline">Ask Tutor</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
