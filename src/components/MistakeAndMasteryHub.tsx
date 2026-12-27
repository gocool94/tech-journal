import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CalendarPlus,
  Check,
  CheckCircle2,
  Compass,
  Filter,
  Flame,
  Layers,
  Plus,
  Radar,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  advanceMistakeReview,
  deleteMistakeEntry,
  recordMistake,
  todayLocalYmd,
  toggleMistakeMastered,
  updateMistakeEntry,
  useMistakeLedger,
  type MistakeEntry,
  type MistakeRootCause,
} from '../lib/mistakeLedger';
import { addCustomFlashcard } from '../data/flashcards';
import { useProgress } from '../lib/progress';
import { loadInterviewPrepState } from '../data/interviewSchedule';
import { loadLearningSportState } from '../data/learningSport';
import { loadPlannerProfile } from '../data/planner2027';
import {
  findNextFreeSlot,
  loadLearningCalendar,
  saveLearningCalendar,
  todayIsoDate,
  type CalendarBlockEvent,
} from '../data/learningCalendar';
import {
  computePatternMasteryMatrix,
  computeSkillRadar,
  type SkillRadarAxis,
} from '../lib/learningAnalytics';

type SubTab = 'mistakes' | 'radar' | 'patterns';

const ROOT_CAUSE_TAGS: MistakeRootCause[] = [
  'Edge Case',
  'Complexity / TLE',
  'SQL Join / Null',
  'Syntax / API',
  'Conceptual Gap',
];

function causeBadgeClass(cause: MistakeRootCause): string {
  switch (cause) {
    case 'Edge Case':
      return 'bg-[#fff7ed] text-[#c2410c] border-[#fed7aa]';
    case 'Complexity / TLE':
      return 'bg-[#ffe8ed] text-[#d91b42] border-[#fecdd3]';
    case 'SQL Join / Null':
      return 'bg-[#e6f7f5] text-[#008c7a] border-[#99f6e4]';
    case 'Syntax / API':
      return 'bg-[#f3e8ff] text-[#6d28d9] border-[#ddd6fe]';
    default:
      return 'bg-[#e8f1fd] text-[#0071e3] border-[#bfdbfe]';
  }
}

function SvgSkillRadar({ axes }: { axes: SkillRadarAxis[] }) {
  const cx = 175;
  const cy = 165;
  const maxR = 112;
  const n = axes.length;

  const pointAt = (idx: number, valPct: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    const r = (Math.max(6, Math.min(100, valPct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const labelAt = (idx: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    const r = maxR + 26;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPoly = (vals: number[]) =>
    vals.map((v, i) => {
      const p = pointAt(i, v);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const targetPoly = toPoly(axes.map((a) => a.target));
  const currentPoly = toPoly(axes.map((a) => a.current));

  return (
    <svg viewBox="0 0 350 330" className="mx-auto w-full max-w-[360px]" role="img" aria-label="Skill Radar Chart">
      {/* Concentric guide rings */}
      {[25, 50, 75, 100].map((ring) => (
        <polygon
          key={ring}
          points={toPoly(axes.map(() => ring))}
          fill="none"
          stroke="rgba(15,23,42,0.08)"
          strokeWidth="1"
        />
      ))}

      {/* Axis spokes */}
      {axes.map((ax, idx) => {
        const edge = pointAt(idx, 100);
        const lbl = labelAt(idx);
        return (
          <g key={ax.id}>
            <line x1={cx} y1={cy} x2={edge.x} y2={edge.y} stroke="rgba(15,23,42,0.1)" strokeWidth="1" />
            <text
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[#334155] text-[10.5px] font-bold"
            >
              {ax.shortLabel}
            </text>
          </g>
        );
      })}

      {/* Target Benchmark Polygon */}
      <polygon
        points={targetPoly}
        fill="rgba(124, 58, 237, 0.10)"
        stroke="#7c3aed"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Current User Mastery Polygon */}
      <polygon
        points={currentPoly}
        fill="rgba(0, 113, 227, 0.22)"
        stroke="#0071e3"
        strokeWidth="2.5"
      />

      {/* Data Dots */}
      {axes.map((ax, idx) => {
        const p = pointAt(idx, ax.current);
        return <circle key={ax.id} cx={p.x} cy={p.y} r="4" fill="#0071e3" stroke="#fff" strokeWidth="1.5" />;
      })}
    </svg>
  );
}

export default function MistakeAndMasteryHub({
  userId,
  onOpenCalendar,
}: {
  userId?: string | null;
  onOpenCalendar?: () => void;
}) {
  const [subTab, setSubTab] = useState<SubTab>('mistakes');
  const mistakes = useMistakeLedger(userId);
  const progressState = useProgress();

  // Mistake filters & manual add form
  const [queueFilter, setQueueFilter] = useState<'due' | 'open' | 'mastered'>('open');
  const [causeFilter, setCauseFilter] = useState<'ALL' | MistakeRootCause>('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSymptom, setDraftSymptom] = useState('');
  const [draftCause, setDraftCause] = useState<MistakeRootCause>('Conceptual Gap');
  const [draftRule, setDraftRule] = useState('');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editingRuleText, setEditingRuleText] = useState('');
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  const today = todayLocalYmd();

  const dueMistakes = useMemo(
    () => mistakes.filter((m) => !m.mastered && m.nextReviewDate <= today),
    [mistakes, today],
  );
  const openMistakes = useMemo(() => mistakes.filter((m) => !m.mastered), [mistakes]);
  const masteredMistakes = useMemo(() => mistakes.filter((m) => m.mastered), [mistakes]);

  const masteryPct =
    mistakes.length > 0 ? Math.round((masteredMistakes.length / mistakes.length) * 100) : 0;

  const visibleMistakes = useMemo(() => {
    const base =
      queueFilter === 'due'
        ? dueMistakes
        : queueFilter === 'mastered'
          ? masteredMistakes
          : openMistakes;
    if (causeFilter === 'ALL') return base;
    return base.filter((m) => m.rootCauseTag === causeFilter);
  }, [queueFilter, causeFilter, dueMistakes, openMistakes, masteredMistakes]);

  // Skill Radar & Pattern Matrix computed cleanly
  const radar = useMemo(
    () =>
      computeSkillRadar({
        progressState,
        interviewState: loadInterviewPrepState(userId),
        sportState: loadLearningSportState(userId),
        plannerProfile: loadPlannerProfile(userId),
      }),
    [progressState, userId],
  );

  const matrix = useMemo(
    () => computePatternMasteryMatrix(progressState.solved, mistakes),
    [progressState.solved, mistakes],
  );

  const showFlash = (msg: string) => {
    setFlashMessage(msg);
    window.setTimeout(() => setFlashMessage(null), 2600);
  };

  const handleLogManualMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    recordMistake(
      {
        source: 'manual',
        title: draftTitle.trim(),
        symptom: draftSymptom.trim() || 'Manual bug / post-mortem logged',
        rootCauseTag: draftCause,
        preventionRule: draftRule.trim(),
      },
      userId,
    );
    setDraftTitle('');
    setDraftSymptom('');
    setDraftRule('');
    setAddOpen(false);
    setQueueFilter('open');
    showFlash('Logged to Mistake Ledger — scheduled for 1d review.');
  };

  const handleSendToFlashcard = (m: MistakeEntry) => {
    addCustomFlashcard(
      {
        id: `mistake-card-${m.id}`,
        deck: 'Mistake Ledger',
        front: `Bug / Trap on "${m.title}" (${m.rootCauseTag}): ${m.symptom}`,
        back: m.preventionRule,
        hint: `Root cause: ${m.rootCauseTag}`,
      },
      userId,
    );
    updateMistakeEntry(m.id, { convertedToFlashcard: true }, userId);
    showFlash('Added to Daily Recall (SM-2) Flashcards!');
  };

  const handleScheduleFixBlock = (axis: SkillRadarAxis) => {
    const cal = loadLearningCalendar(userId);
    const todayIso = todayIsoDate();
    const freeSlot = findNextFreeSlot(cal.events, todayIso, 45, '09:00');
    const ev: CalendarBlockEvent = {
      id: `cal-radar-${Date.now()}`,
      date: todayIso,
      startTime: freeSlot,
      durationMin: 45,
      category: 'practice',
      eventKind: 'focus',
      color: '#0071e3',
      title: axis.fixTitle,
      notes: `Scheduled from Skill Radar (${axis.label}: ${axis.current}% vs target ${axis.target}%).`,
      done: false,
      blocked: true,
      availability: 'busy',
      linkedUrl: axis.fixRoute,
      createdAt: new Date().toISOString(),
    };
    saveLearningCalendar({ ...cal, events: [...cal.events, ev] }, userId);
    showFlash(`Blocked ${axis.fixTitle} today at ${freeSlot}!`);
  };

  return (
    <div className="space-y-5">
      {/* Clean Segmented Sub-Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-black/[0.07] bg-white p-4 shadow-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'mistakes', label: `Mistake Ledger (${openMistakes.length} Open)`, icon: AlertTriangle },
            { id: 'radar', label: `Skill Radar (${radar.overallReadinessPct}%)`, icon: Radar },
            { id: 'patterns', label: 'Pattern & Sheet Matrix', icon: Layers },
          ] as const).map((t) => {
            const active = subTab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-apple-text text-white shadow-xs'
                    : 'bg-apple-bg/60 text-apple-gray hover:text-apple-text'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#56ccf2]' : ''}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {flashMessage && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-3 py-1 text-xs font-bold text-[#248a3d]">
            <CheckCircle2 className="h-3.5 w-3.5" /> {flashMessage}
          </span>
        )}
      </div>

      {/* SUB-TAB 1: AUTOMATED MISTAKE LEDGER & 1-3-7D REMEDIATION */}
      {subTab === 'mistakes' && (
        <section className="space-y-5 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff7ed] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#c2410c]">
                <AlertTriangle className="h-3.5 w-3.5" /> Bug &amp; Wrong-Answer Post-Mortem Log
              </span>
              <h2 className="mt-2 text-xl font-bold text-apple-text sm:text-2xl">
                Turn Failed Runs &amp; Missed Certs into Permanent Mastery
              </h2>
              <p className="mt-1 text-xs text-apple-gray">
                Failed submits in Practice and missed Certification answers log here automatically with root-cause tags and a 1d → 3d → 7d remediation schedule.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAddOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-bold text-white hover:bg-apple-bluehover"
            >
              <Plus className="h-3.5 w-3.5" /> Log Bug / Post-Mortem
            </button>
          </div>

          {/* Mistake Mastery Progress Bar */}
          <div className="rounded-2xl bg-apple-bg/55 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-apple-text">
                Mistake Mastery Progress: {masteredMistakes.length} / {mistakes.length} cleared ({masteryPct}%)
              </span>
              <span className="font-semibold text-[#c2410c]">
                {dueMistakes.length} due for review today
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/[0.08]">
              <div
                className="h-full rounded-full bg-[#248a3d] transition-all duration-500"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
          </div>

          {addOpen && (
            <form onSubmit={handleLogManualMistake} className="space-y-3 rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Problem / Bug title (e.g., Stale closure in useEffect, LRU Cache edge case)"
                  className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-apple-blue"
                />
                <select
                  value={draftCause}
                  onChange={(e) => setDraftCause(e.target.value as MistakeRootCause)}
                  className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold outline-none"
                >
                  {ROOT_CAUSE_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      Root Cause: {tag}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={draftSymptom}
                onChange={(e) => setDraftSymptom(e.target.value)}
                placeholder="Symptom (what failed? e.g., TLE on n=10^5 nested loop)"
                className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
              <textarea
                rows={2}
                value={draftRule}
                onChange={(e) => setDraftRule(e.target.value)}
                placeholder="1-sentence Prevention Rule so you never repeat it..."
                className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAddOpen(false)} className="px-3 py-1.5 text-xs font-semibold text-apple-gray">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-apple-blue px-4 py-1.5 text-xs font-bold text-white">
                  Save to Ledger
                </button>
              </div>
            </form>
          )}

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {([
                ['due', `Due Today (${dueMistakes.length})`],
                ['open', `All Open (${openMistakes.length})`],
                ['mastered', `Mastered (${masteredMistakes.length})`],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setQueueFilter(id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    queueFilter === id ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-apple-gray" />
              <select
                value={causeFilter}
                onChange={(e) => setCauseFilter(e.target.value as 'ALL' | MistakeRootCause)}
                className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-semibold text-apple-text"
              >
                <option value="ALL">All Root Causes</option>
                {ROOT_CAUSE_TAGS.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Entries List */}
          {visibleMistakes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/15 bg-apple-bg/35 p-8 text-center text-xs text-apple-gray">
              {mistakes.length === 0
                ? 'No mistakes recorded yet! Any failed test submission in Practice, missed Cert Exam question, or manual bug log appears right here.'
                : 'Nothing in this filter view. Switch filters above or log a new post-mortem.'}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleMistakes.map((m) => (
                <div key={m.id} className="rounded-2xl border border-black/[0.07] bg-apple-bg/35 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        <span className={`rounded-full border px-2.5 py-0.5 ${causeBadgeClass(m.rootCauseTag)}`}>
                          {m.rootCauseTag}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 uppercase text-apple-gray ring-1 ring-black/[0.06]">
                          {m.source}
                        </span>
                        {!m.mastered && (
                          <span className="text-apple-gray">
                            Review #{m.reviewCount + 1} · Next: {m.nextReviewDate <= today ? 'Today' : m.nextReviewDate}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1.5 text-sm font-bold text-apple-text">{m.title}</h4>
                      <p className="mt-0.5 text-xs text-[#d91b42]">Symptom: {m.symptom}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {!m.mastered && (
                        <button
                          type="button"
                          onClick={() => {
                            advanceMistakeReview(m.id, userId);
                            showFlash('Reviewed! Re-scheduled along 1d -> 3d -> 7d cadence.');
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#e8f1fd] px-2.5 py-1.5 text-[11px] font-bold text-apple-blue hover:bg-[#dbeafe]"
                        >
                          <RefreshCw className="h-3 w-3" /> Reviewed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSendToFlashcard(m)}
                        disabled={Boolean(m.convertedToFlashcard)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#f3e8ff] px-2.5 py-1.5 text-[11px] font-bold text-[#6d28d9] disabled:opacity-50"
                      >
                        <Brain className="h-3 w-3" /> {m.convertedToFlashcard ? 'In Flashcards' : 'To SM-2 Card'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleMistakeMastered(m.id, userId)}
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                          m.mastered ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-white text-apple-text ring-1 ring-black/[0.08]'
                        }`}
                      >
                        <Check className="h-3 w-3" /> {m.mastered ? 'Mastered' : 'Clear'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMistakeEntry(m.id, userId)}
                        className="rounded-xl p-1.5 text-apple-gray hover:text-[#d91b42]"
                        aria-label="Delete mistake"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Prevention Rule */}
                  <div className="mt-2.5 rounded-xl bg-white p-3 text-xs">
                    {editingRuleId === m.id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editingRuleText}
                          onChange={(e) => setEditingRuleText(e.target.value)}
                          className="flex-1 rounded-lg border border-apple-blue px-2.5 py-1 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateMistakeEntry(m.id, { preventionRule: editingRuleText }, userId);
                            setEditingRuleId(null);
                          }}
                          className="rounded-lg bg-apple-blue px-3 py-1 font-bold text-white"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-apple-text">
                          <strong className="text-[#248a3d]">Prevention Rule:</strong> {m.preventionRule}
                        </p>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRuleId(m.id);
                              setEditingRuleText(m.preventionRule);
                            }}
                            className="font-semibold text-apple-blue hover:underline"
                          >
                            Edit Rule
                          </button>
                          {m.route && (
                            <Link to={m.route} className="font-bold text-apple-text hover:text-apple-blue">
                              Re-solve →
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 2: DEVELOPER SKILL RADAR & COMPANY GAP ANALYZER */}
      {subTab === 'radar' && (
        <section className="rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-7">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="rounded-3xl border border-black/[0.06] bg-apple-bg/45 p-5 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold text-apple-blue">
                  <Compass className="h-3.5 w-3.5" /> {radar.targetRoleLabel}
                </span>
                <span className="text-xs font-extrabold text-[#248a3d]">
                  {radar.overallReadinessPct}% Overall Fit
                </span>
              </div>
              <div className="mt-2">
                <SvgSkillRadar axes={radar.axes} />
              </div>
              <div className="flex items-center justify-center gap-5 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-apple-blue">
                  <span className="h-2.5 w-2.5 rounded-full bg-apple-blue" /> Your Current Level
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#7c3aed]">
                  <span className="h-2.5 w-2.5 rounded-full border border-dashed border-[#7c3aed] bg-[#7c3aed]/20" /> Role Benchmark
                </span>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div>
                <h2 className="text-xl font-bold text-apple-text sm:text-2xl">
                  Role Readiness &amp; Skill Gap Breakdown
                </h2>
                <p className="mt-1 text-xs text-apple-gray">
                  Benchmarked live from your solved coding &amp; SQL problems, HLD/LLD lessons, certifications, mock interviews, and GitHub consistency.
                </p>
              </div>

              {/* Weakest Axis CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#b45309]">
                    Biggest Opportunity (+{radar.weakestAxis.gap}% gap)
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-apple-text">
                    {radar.weakestAxis.label}: {radar.weakestAxis.current}% vs {radar.weakestAxis.target}% benchmark
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleScheduleFixBlock(radar.weakestAxis)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-apple-blue px-3.5 py-2 text-xs font-bold text-white hover:bg-apple-bluehover"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" /> Schedule Fix Today
                  </button>
                  {onOpenCalendar && (
                    <button
                      type="button"
                      onClick={onOpenCalendar}
                      className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-apple-text ring-1 ring-black/[0.08]"
                    >
                      View Calendar
                    </button>
                  )}
                </div>
              </div>

              {/* 7 Axis Bars */}
              <div className="space-y-2.5">
                {radar.axes.map((ax) => (
                  <div key={ax.id} className="rounded-2xl border border-black/[0.06] bg-apple-bg/35 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-apple-text">{ax.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-apple-gray">{ax.detail}</span>
                        <span className="font-mono font-bold text-apple-blue">
                          {ax.current}% <span className="text-apple-gray">/ {ax.target}%</span>
                        </span>
                      </div>
                    </div>
                    <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-black/[0.07]">
                      <div
                        className="h-full rounded-full bg-apple-blue transition-all"
                        style={{ width: `${ax.current}%` }}
                      />
                      <div
                        className="absolute top-0 h-full w-0.5 bg-[#7c3aed]"
                        style={{ left: `${Math.min(99, ax.target)}%` }}
                        title={`Target: ${ax.target}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SUB-TAB 3: PATTERN & STUDY SHEET MASTERY MATRIX */}
      {subTab === 'patterns' && (
        <section className="space-y-6 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7f5] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#008c7a]">
              <Sparkles className="h-3.5 w-3.5" /> Pattern-First Mastery Grid
            </span>
            <h2 className="mt-2 text-xl font-bold text-apple-text sm:text-2xl">
              Study Sheets &amp; 11 Core Coding/SQL Patterns
            </h2>
          </div>

          {/* Curated Sheets Strip */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {matrix.sheets.map((sh) => (
              <Link
                key={sh.id}
                to={`/practice?sheet=${sh.id}`}
                className="rounded-2xl border border-black/[0.07] bg-apple-bg/45 p-3.5 transition hover:border-apple-blue hover:bg-[#f0f7ff]"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-apple-text">{sh.name}</span>
                  <span className="font-mono font-bold text-apple-blue">{sh.pct}%</span>
                </div>
                <p className="mt-1 text-[11px] text-apple-gray">
                  {sh.solved} / {sh.total} solved
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/[0.08]">
                  <div className="h-full rounded-full bg-apple-blue" style={{ width: `${sh.pct}%` }} />
                </div>
              </Link>
            ))}
          </div>

          {/* 11 Patterns Matrix */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matrix.patterns.map((row) => {
              const badgeCls =
                row.status === 'Mastered'
                  ? 'bg-[#dcfce7] text-[#15803d]'
                  : row.status === 'Due Review'
                    ? 'bg-[#ffe8ed] text-[#d91b42]'
                    : row.status === 'In Progress'
                      ? 'bg-[#e8f1fd] text-apple-blue'
                      : 'bg-apple-bg text-apple-gray';
              return (
                <div
                  key={row.pattern}
                  className="flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-white p-4 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeCls}`}>
                        {row.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-apple-text">
                        {row.solved}/{row.total}
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-bold text-apple-text">{row.pattern}</h4>
                    {row.openMistakes > 0 && (
                      <p className="mt-0.5 text-[11px] font-semibold text-[#d91b42]">
                        {row.openMistakes} open mistake{row.openMistakes > 1 ? 's' : ''} to revisit
                      </p>
                    )}
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-apple-bg">
                      <div className="h-full rounded-full bg-[#008c7a]" style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                  {row.sampleProblemId && (
                    <Link
                      to={`/practice/${row.sampleProblemId}`}
                      className="mt-3 inline-flex items-center justify-between rounded-xl bg-apple-bg/70 px-3 py-2 text-xs font-semibold text-apple-text transition hover:bg-apple-blue hover:text-white"
                    >
                      <span>Practice Next Problem</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
