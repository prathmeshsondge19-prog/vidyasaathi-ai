import {
  ArrowRight,
  BookMarked,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  MessageSquareText,
} from 'lucide-react';
import { useState } from 'react';
import { HERO_ILLUSTRATION_URL } from '../config/constants';
import { NavTab, StudyState } from '../types/study';

interface HomeSectionProps {
  state: StudyState;
  onNavigate: (tab: NavTab) => void;
  onLoadDemo: () => void;
}

export function HomeSection({ state, onNavigate, onLoadDemo }: HomeSectionProps) {
  const [imageError, setImageError] = useState(false);

  const totalTopics = state.roadmap.length;
  const completedTopics = state.roadmap.filter((item) => item.completed).length;
  const completionPct =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return (
    <div className="space-y-12">
      {/* Hero Split */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-slate-500">
              UN Sustainable Development Goal 4 · Equitable Quality Education
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-[#1B365D] [text-wrap:balance] sm:text-4xl lg:text-[2.65rem]">
              Turn Any Syllabus Into a Personalized Study Plan &amp; AI Tutor.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              VidyaSaathi AI empowers every learner under UN SDG 4 (Quality Education) to
              convert raw course syllabi into structured day-by-day study schedules, ask
              guided questions in English, Hindi, or Marathi, and strengthen long-term
              retention through active-recall quizzes.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B365D] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#142947] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
              >
                <span>Start With My Syllabus</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('tutor')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1B365D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#1B365D] hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                <span>Ask AI Tutor</span>
              </button>
            </div>

            {totalTopics === 0 ? (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
                <span>Exploring the platform?</span>
                <button
                  type="button"
                  onClick={() => {
                    onLoadDemo();
                    onNavigate('roadmap');
                  }}
                  className="font-semibold text-[#1B365D] underline decoration-slate-300 underline-offset-4 hover:decoration-[#1B365D]"
                >
                  Load sample engineering syllabus &amp; generate roadmap
                </button>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#10B981]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Active study plan saved</span>
                </span>
                <span className="tabular-nums">
                  {completedTopics} / {totalTopics} topics completed ({completionPct}%)
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Target exam: {state.examDate}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            {!imageError ? (
              <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-[#1B365D]">
                <img
                  src={HERO_ILLUSTRATION_URL}
                  alt="Calm study desk with geometric textbook and structured study roadmap cards"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-64 w-full object-cover sm:h-72 lg:h-full"
                />
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#EBF0F7] p-8 text-center lg:h-full">
                <BookMarked className="h-10 w-10 text-[#1B365D]" aria-hidden="true" />
                <p className="mt-3 font-display text-base font-semibold text-[#1B365D]">
                  Structured Academic Companion
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Syllabus planning, concept clarity, and active recall in one calm workspace.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Compact 3-Card Highlights Row */}
      <section aria-labelledby="highlights-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="highlights-heading"
              className="font-display text-xl font-bold text-[#1B365D] sm:text-2xl"
            >
              Three Pillars for Deeper Understanding
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Built to turn passive reading into measurable exam readiness.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF0F7] text-[#1B365D]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#1B365D]">
                Grounded Syllabus Tutor
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Chat with the live VidyaSaathi AI tutor using prompts grounded in your own
                syllabus, with instant language presets for English, Hindi, and Marathi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tutor')}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:underline"
            >
              <span>Open AI Tutor</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF0F7] text-[#1B365D]">
                <CalendarCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#1B365D]">
                Day-by-Day Roadmap
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Paste any syllabus, pick your exam date and daily study hours, and generate
                a realistic daily checklist complete with module revision buffers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:underline"
            >
              <span>Build Roadmap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-transform duration-150 hover:-translate-y-0.5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF0F7] text-[#1B365D]">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#1B365D]">
                Active-Recall Quizzes
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Generate targeted 5-question multiple-choice checks from your syllabus with
                instant explanations and automatic weak-topic tracking below 60%.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:underline"
            >
              <span>Take a Practice Quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* UN SDG 4 Alignment Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1B365D]">
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>UN SDG 4: Ensure Inclusive and Equitable Quality Education</span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#1B365D] sm:text-xl">
              Designed for Self-Paced Access Across Languages &amp; Devices
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              All progress, roadmaps, and quiz diagnostics save locally in your browser so
              learners can return anytime without friction, supporting SDG Target 4.1
              (effective learning outcomes) and Target 4.4 (technical and academic skill
              readiness).
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:shrink-0">
            <div className="rounded-lg border border-slate-200 bg-[#F4F7FA] px-4 py-3">
              <p className="text-xs font-semibold text-[#1B365D]">SDG Target 4.1</p>
              <p className="mt-1 text-xs text-slate-600">
                Equitable, high-clarity learning support for academic mastery.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#F4F7FA] px-4 py-3">
              <p className="text-xs font-semibold text-[#1B365D]">SDG Target 4.4</p>
              <p className="mt-1 text-xs text-slate-600">
                Technical &amp; analytical skills verified via active recall.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
