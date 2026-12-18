import { BookOpen, ExternalLink, Globe } from 'lucide-react';
import { GITHUB_REPO_URL } from '../config/constants';
import { NavTab } from '../types/study';

interface FooterProps {
  onNavigate: (tab: NavTab) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#1B365D]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span className="font-display text-sm font-bold">VidyaSaathi AI</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Aligned with UN Sustainable Development Goal 4 (Quality Education) — Target
              4.1 (Equitable Learning Outcomes) &amp; Target 4.4 (Relevant Technical &amp;
              Academic Skills).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="hover:text-[#1B365D] hover:underline"
            >
              Roadmap Generator
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tutor')}
              className="hover:text-[#1B365D] hover:underline"
            >
              Ask AI Tutor
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="hover:text-[#1B365D] hover:underline"
            >
              Active-Recall Quiz
            </button>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#1B365D] hover:underline"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub Open Source Repository</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
