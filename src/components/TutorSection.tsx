import {
  AlertCircle,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Languages,
  MessageSquareText,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  BOTPRESS_WEBCHAT_URL,
  LANGUAGE_PROMPTS,
  QUICK_PROMPT_TEMPLATES,
} from '../config/constants';
import { NavTab, PreferredLanguage } from '../types/study';
import { parseSyllabusTopics } from '../utils/syllabusParser';

interface TutorSectionProps {
  syllabusText: string;
  examDate: string;
  dailyHours: number;
  preferredLanguage: PreferredLanguage;
  activeTutorTopic: string | null;
  onChangeLanguage: (lang: PreferredLanguage) => void;
  onClearActiveTopic: () => void;
  onNavigate: (tab: NavTab) => void;
}

const LANGUAGES: PreferredLanguage[] = ['English', 'Hindi', 'Marathi'];

export function TutorSection({
  syllabusText,
  examDate,
  dailyHours,
  preferredLanguage,
  activeTutorTopic,
  onChangeLanguage,
  onClearActiveTopic,
  onNavigate,
}: TutorSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPreview, setCopiedPreview] = useState<string | null>(null);

  const parsedTopics = parseSyllabusTopics(syllabusText);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback copy if clipboard permissions are restricted
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    setCopiedPreview(text);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2400);
  };

  const buildSyllabusContextPrompt = () => {
    if (!syllabusText.trim()) {
      return `Hi VidyaSaathi AI! My target exam date is ${examDate} and I can study ${dailyHours} hours/day. ${LANGUAGE_PROMPTS[preferredLanguage]}`;
    }
    const topicNames = parsedTopics.slice(0, 12).map((t) => t.topic).join(', ');
    return `Here is my syllabus context (Exam: ${examDate}, Daily study: ${dailyHours} hrs/day). Topics: ${topicNames}${
      parsedTopics.length > 12 ? ` (+${parsedTopics.length - 12} more)` : ''
    }. ${LANGUAGE_PROMPTS[preferredLanguage]}`;
  };

  const buildFocusedTopicPrompt = (topic: string) =>
    `Please help me revise "${topic}". ${LANGUAGE_PROMPTS[preferredLanguage]} Explain the core intuition, one worked example, and ask me 2 active-recall check questions.`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1B365D] sm:text-3xl">
            Ask AI Concept Tutor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Chat directly with VidyaSaathi AI. Copy a language preset or syllabus prompt
            on the left and paste it straight into the tutor chat.
          </p>
        </div>

        <a
          href={BOTPRESS_WEBCHAT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0 transition-colors hover:border-[#1B365D] hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
        >
          <span>Open in Full Window</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Main 2-Column Tutor Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Rail: Language Presets, Quick-Copy Chips & Saved Syllabus Reminder */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Active Weak/Focused Topic Banner (when routed from Progress or Roadmap) */}
          {activeTutorTopic && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-amber-900">
                    Focused Revision Topic
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#1B365D]">
                    {activeTutorTopic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClearActiveTopic}
                  aria-label="Clear focused topic"
                  className="rounded p-1 text-slate-500 hover:bg-amber-100 hover:text-[#1B365D]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('focused-topic', buildFocusedTopicPrompt(activeTutorTopic))
                }
                className="mt-3 flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#142947]"
              >
                {copiedId === 'focused-topic' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                    <span>Copied Revision Prompt</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Revision Prompt</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Language Selector Pills */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1B365D]">
              <Languages className="h-4 w-4" aria-hidden="true" />
              <h2>Preferred Explanation Language</h2>
            </div>

            <div
              role="group"
              aria-label="Select preferred tutor language"
              className="mt-3 grid grid-cols-3 gap-1.5 rounded-lg bg-[#F4F7FA] p-1"
            >
              {LANGUAGES.map((lang) => {
                const isSelected = preferredLanguage === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onChangeLanguage(lang)}
                    aria-pressed={isSelected}
                    className={`rounded-md px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-[#1B365D] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#1B365D]'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-lg border border-slate-200 bg-[#F4F7FA] p-3">
              <p className="text-xs leading-relaxed text-slate-700">
                {LANGUAGE_PROMPTS[preferredLanguage]}
              </p>
              <button
                type="button"
                onClick={() => copyText('lang-prompt', LANGUAGE_PROMPTS[preferredLanguage])}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:underline"
              >
                {copiedId === 'lang-prompt' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                    <span className="text-[#10B981]">Copied language prompt</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy language instruction</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Quick-Copy Prompt Chips */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1B365D]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <h2>Quick-Copy Tutor Prompts</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Click any prompt to copy it, then paste into the chat window.
            </p>

            <div className="mt-3 flex flex-col gap-2">
              {QUICK_PROMPT_TEMPLATES.map((item) => {
                const isCopied = copiedId === item.id;
                const promptString = item.buildPrompt(
                  syllabusText,
                  examDate,
                  dailyHours,
                  preferredLanguage
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => copyText(item.id, promptString)}
                    className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                      isCopied
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-[#F4F7FA]/60 text-[#1B365D] hover:border-[#1B365D] hover:bg-[#F4F7FA]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isCopied ? (
                      <span className="inline-flex items-center gap-1 text-[#10B981]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </span>
                    ) : (
                      <Copy className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {copiedPreview && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5 text-[11px] leading-relaxed text-emerald-900">
                <span className="font-semibold">Ready to paste (Ctrl/Cmd+V): </span>
                <span className="line-clamp-2">{copiedPreview}</span>
              </div>
            )}
          </section>

          {/* Saved Syllabus & Exam Date Reminder Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1B365D]">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <h2>Your Saved Study Context</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-semibold text-[#1B365D] hover:underline"
              >
                Edit
              </button>
            </div>

            {parsedTopics.length === 0 ? (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                No syllabus saved yet. Add your topics in the Roadmap tab so you can
                copy your study context straight into the tutor chat.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <span>Exam: {examDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dailyHours} hrs/day</span>
                  <span aria-hidden="true">·</span>
                  <span>{parsedTopics.length} topics</span>
                </div>

                <ul className="space-y-1 text-xs text-slate-600">
                  {parsedTopics.slice(0, 4).map((t, idx) => (
                    <li key={`${t.topic}-${idx}`} className="truncate">
                      • {t.topic}
                    </li>
                  ))}
                  {parsedTopics.length > 4 && (
                    <li className="text-slate-400">
                      + {parsedTopics.length - 4} more topic(s)
                    </li>
                  )}
                </ul>

                <button
                  type="button"
                  onClick={() => copyText('syllabus-context', buildSyllabusContextPrompt())}
                  className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B365D] hover:border-[#1B365D] hover:bg-[#F4F7FA]"
                >
                  {copiedId === 'syllabus-context' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                      <span className="text-[#10B981]">Syllabus Context Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Syllabus &amp; Exam Date</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </section>
        </aside>

        {/* Right Main Card: Live Botpress Chatbot Container */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#1B365D] px-5 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="h-5 w-5 text-white/90" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold sm:text-base">
                  VidyaSaathi AI Live Tutor
                </h2>
                <p className="text-[11px] text-slate-200">
                  Interactive Botpress Assistant · Language: {preferredLanguage}
                </p>
              </div>
            </div>

            <a
              href={BOTPRESS_WEBCHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/20"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="bg-slate-50">
            <iframe
              src={BOTPRESS_WEBCHAT_URL}
              title="VidyaSaathi AI Botpress Concept Tutor"
              allow="microphone; clipboard-write"
              className="h-[520px] w-full border-0 sm:h-[620px]"
            />
          </div>

          {/* Clean Fallback Notice */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#F4F7FA] px-5 py-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>
                If the embedded chat appears blank due to browser privacy or iframe
                restrictions, open the tutor directly in a new tab.
              </span>
            </div>
            <a
              href={BOTPRESS_WEBCHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#142947] whitespace-nowrap"
            >
              Launch Botpress Tutor
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
