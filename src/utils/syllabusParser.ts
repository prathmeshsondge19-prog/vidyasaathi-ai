import { RoadmapItem } from '../types/study';

export interface ParsedTopic {
  module: string;
  topic: string;
  estimatedHours: number;
}

const MODULE_HEADER_REGEX =
  /^(?:module|unit|chapter|week|section|part)\s*\d*[:.\-–—]?\s*(.+)$/i;

function estimateTopicHours(topic: string): number {
  const words = topic.split(/\s+/).filter(Boolean).length;
  const hasMultipleConcepts = /[,&/+]|\band\b/i.test(topic);
  if (words >= 7 || (hasMultipleConcepts && words >= 5)) {
    return 2.0;
  }
  if (words >= 4 || hasMultipleConcepts) {
    return 1.5;
  }
  return 1.0;
}

export function parseSyllabusTopics(rawText: string): ParsedTopic[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [];
  }

  const parsed: ParsedTopic[] = [];
  let currentModule = 'Core Concepts';

  for (const line of lines) {
    const cleaned = line.replace(/^[-*•●]\s*/, '').replace(/^\d+[.)]\s*/, '').trim();
    if (!cleaned) continue;

    // Detect explicit module/unit/chapter heading
    const moduleMatch = cleaned.match(MODULE_HEADER_REGEX);
    const isColonHeading =
      cleaned.endsWith(':') && cleaned.length <= 70 && !cleaned.includes(',');

    if (moduleMatch) {
      const headingLabel = cleaned.replace(/:$/, '').trim();
      currentModule = headingLabel;
      continue;
    }

    if (isColonHeading) {
      currentModule = cleaned.slice(0, -1).trim();
      continue;
    }

    // If a single line is comma-separated without parentheses (e.g. "Arrays, Linked Lists, Stacks")
    if (
      lines.length <= 3 &&
      cleaned.includes(',') &&
      !cleaned.includes('(') &&
      cleaned.split(',').length >= 3
    ) {
      const splitTopics = cleaned
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part.length > 1);
      for (const item of splitTopics) {
        parsed.push({
          module: currentModule,
          topic: item,
          estimatedHours: estimateTopicHours(item),
        });
      }
      continue;
    }

    parsed.push({
      module: currentModule,
      topic: cleaned,
      estimatedHours: estimateTopicHours(cleaned),
    });
  }

  // Fallback if user only typed module headers with no sub-items
  if (parsed.length === 0) {
    return lines.map((line) => ({
      module: 'Syllabus Topics',
      topic: line.replace(/:$/, '').trim(),
      estimatedHours: 1.5,
    }));
  }

  return parsed;
}

function formatDateLabel(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultExamDate(daysAhead = 14): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysAhead);
  return toISODate(date);
}

export function generateStudyRoadmap(
  syllabusText: string,
  examDateISO: string,
  dailyHours: number,
  previousRoadmap: RoadmapItem[] = []
): { items: RoadmapItem[]; warning: string | null } {
  const topics = parseSyllabusTopics(syllabusText);
  if (topics.length === 0) {
    return { items: [], warning: 'Please enter at least one syllabus topic.' };
  }

  const completedTopicSet = new Set(
    previousRoadmap
      .filter((item) => item.completed)
      .map((item) => item.topic.toLowerCase())
  );

  const safeDailyHours = Math.max(0.5, Math.min(14, Number(dailyHours) || 2));

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const targetDate = examDateISO ? new Date(`${examDateISO}T12:00:00`) : new Date(today);
  if (Number.isNaN(targetDate.getTime())) {
    targetDate.setTime(today.getTime());
    targetDate.setDate(targetDate.getDate() + 14);
  }

  const diffDays = Math.max(
    1,
    Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  );

  // Reserve up to ~20% of available days for revision buffers when there are >= 4 days
  const revisionDayCount = diffDays >= 6 ? Math.max(1, Math.floor(diffDays * 0.2)) : diffDays >= 3 ? 1 : 0;
  const studyDayBudget = Math.max(1, diffDays - revisionDayCount);

  const totalTopicHours = topics.reduce((sum, t) => sum + t.estimatedHours, 0);
  const totalAvailableStudyHours = studyDayBudget * safeDailyHours;

  let warning: string | null = null;
  if (totalTopicHours > diffDays * safeDailyHours) {
    warning = `Your syllabus requires ~${totalTopicHours.toFixed(
      1
    )} hrs, which exceeds ${(diffDays * safeDailyHours).toFixed(
      1
    )} hrs available before your exam. Topics have been condensed across ${diffDays} day(s) — consider increasing daily hours if possible.`;
  }

  // Distribute topics sequentially across study days
  const items: RoadmapItem[] = [];
  let currentDay = 1;
  let currentDayHours = 0;

  // Target hours per study day to spread evenly when there is plenty of room
  const targetHoursPerDay =
    totalTopicHours < totalAvailableStudyHours
      ? Math.max(safeDailyHours * 0.65, totalTopicHours / studyDayBudget)
      : Math.max(safeDailyHours, totalTopicHours / studyDayBudget);

  const uniqueModules: string[] = [];
  for (const t of topics) {
    if (!uniqueModules.includes(t.module)) {
      uniqueModules.push(t.module);
    }
  }

  let lastModule = topics[0].module;
  let revisionCounter = 1;

  for (let idx = 0; idx < topics.length; idx++) {
    const t = topics[idx];

    // Insert a module consolidation revision buffer when finishing a module (if timeline allows)
    if (
      t.module !== lastModule &&
      revisionDayCount > 1 &&
      revisionCounter < revisionDayCount &&
      currentDay < studyDayBudget
    ) {
      if (currentDayHours > 0) {
        currentDay += 1;
        currentDayHours = 0;
      }
      const revDate = new Date(today);
      revDate.setDate(today.getDate() + (currentDay - 1));
      items.push({
        id: `rev-mod-${revisionCounter}-${idx}`,
        day: currentDay,
        dateISO: toISODate(revDate),
        dateLabel: formatDateLabel(revDate),
        module: lastModule,
        topic: `Revision Buffer: ${lastModule} Active Recall & Past Questions`,
        estimatedHours: Math.min(1.5, safeDailyHours),
        isRevision: true,
        completed: completedTopicSet.has(
          `revision buffer: ${lastModule.toLowerCase()} active recall & past questions`
        ),
      });
      revisionCounter += 1;
      currentDay += 1;
      currentDayHours = 0;
    }

    if (
      currentDayHours > 0 &&
      currentDayHours + t.estimatedHours > targetHoursPerDay + 0.25 &&
      currentDay < diffDays - (revisionDayCount > 0 ? 1 : 0)
    ) {
      currentDay += 1;
      currentDayHours = 0;
    }

    const dayDate = new Date(today);
    dayDate.setDate(today.getDate() + (currentDay - 1));

    items.push({
      id: `topic-${idx}-${t.topic.slice(0, 12).toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      day: currentDay,
      dateISO: toISODate(dayDate),
      dateLabel: formatDateLabel(dayDate),
      module: t.module,
      topic: t.topic,
      estimatedHours: t.estimatedHours,
      isRevision: false,
      completed: completedTopicSet.has(t.topic.toLowerCase()),
    });

    currentDayHours += t.estimatedHours;
    lastModule = t.module;
  }

  // Always add a final pre-exam Revision Buffer session on the last day (or final block)
  const finalDay = Math.min(diffDays, Math.max(currentDay + (revisionDayCount > 0 ? 1 : 0), currentDay));
  const finalDate = new Date(today);
  finalDate.setDate(today.getDate() + (finalDay - 1));

  const finalRevisionTitle =
    uniqueModules.length > 1
      ? `Final Revision Buffer: Mock Test & Weak-Topic Synthesis (${uniqueModules.length} Modules)`
      : `Final Revision Buffer: Full-Syllabus Active Recall & Timed Practice`;

  items.push({
    id: `rev-final-${finalDay}`,
    day: finalDay,
    dateISO: toISODate(finalDate),
    dateLabel: formatDateLabel(finalDate),
    module: 'Exam Readiness',
    topic: finalRevisionTitle,
    estimatedHours: Math.min(2.0, safeDailyHours),
    isRevision: true,
    completed: completedTopicSet.has(finalRevisionTitle.toLowerCase()),
  });

  return { items, warning };
}
