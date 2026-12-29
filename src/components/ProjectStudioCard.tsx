import { useEffect, useState } from 'react';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderGit2,
  GitBranch,
  ListChecks,
  Lock,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import type { LessonProjectSpec } from '../data/sharedPractices';
import { buildCourseManagerBrief, normalizeGitHubRepoUrl } from '../lib/projectWorkspaceHelpers';

interface ProjectStudioCardProps {
  lessonId: string;
  project: LessonProjectSpec;
  canParticipate: boolean;
  onRequireAuth: () => void;
  onJumpToPractice: () => void;
}

const TIER_STYLES: Record<LessonProjectSpec['tier'], string> = {
  'Beginner Project': 'bg-[#e8f5e9] text-[#248a3d]',
  'Intermediate Project': 'bg-[#e8f1fd] text-apple-blue',
  'Advanced Project': 'bg-[#fff3e0] text-[#c93400]',
  'Final Capstone': 'bg-[#ede9fe] text-[#5b21b6]',
};

export default function ProjectStudioCard({
  lessonId,
  project,
  canParticipate,
  onRequireAuth,
  onJumpToPractice,
}: ProjectStudioCardProps) {
  const checkKey = `tj:project-checks:${lessonId}`;
  const ghKey = `tj:project-github:${lessonId}`;
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [githubUrl, setGithubUrl] = useState('');
  const [githubDraft, setGithubDraft] = useState('');
  const [githubErr, setGithubErr] = useState<string | null>(null);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveFileIdx(0);
    setCopied(false);
    try {
      const raw = JSON.parse(localStorage.getItem(checkKey) || '[]');
      setDoneIds(Array.isArray(raw) ? raw.map(String) : []);
      const savedGh = localStorage.getItem(ghKey) || '';
      setGithubUrl(savedGh);
      setGithubDraft(savedGh);
      setGithubErr(null);
    } catch {
      setDoneIds([]);
    }
  }, [checkKey, ghKey]);

  const toggleDeliverable = (id: string) => {
    if (!canParticipate) {
      onRequireAuth();
      return;
    }
    const next = doneIds.includes(id) ? doneIds.filter((x) => x !== id) : [...doneIds, id];
    setDoneIds(next);
    try {
      localStorage.setItem(checkKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const activeFile = project.starterFiles[activeFileIdx] ?? project.starterFiles[0];

  const copyActiveFile = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const downloadBundle = () => {
    const sections = [
      `# Project ${project.projectNumber}: ${project.title}`,
      `${project.tier} — ${project.subtitle}`,
      '',
      '## Problem Statement',
      project.problemStatement,
      '',
      `## Stack: ${project.architectureStack.join(', ')}`,
      '',
      '## Build Deliverables',
      ...project.deliverables.map((d, i) => `${i + 1}. [ ] ${d.title}: ${d.detail}`),
      '',
      '## Starter Files',
      ...project.starterFiles.flatMap((f) => [
        `### ${f.filename}`,
        '```' + f.language,
        f.code,
        '```',
        '',
      ]),
      '## Stretch Extensions',
      ...project.extensionChallenges.map((c) => `- ${c}`),
    ];

    const blob = new Blob([sections.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-engineering-project-${project.projectNumber}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const doneCount = project.deliverables.filter((d) => doneIds.includes(d.id)).length;
  const pct = project.deliverables.length
    ? Math.round((doneCount / project.deliverables.length) * 100)
    : 0;
  const managerBrief = buildCourseManagerBrief({
    title: project.title,
    tier: project.tier,
    subtitle: project.subtitle,
    problemStatement: project.problemStatement,
    architectureStack: project.architectureStack,
    deliverablesCount: project.deliverables.length,
  });

  return (
    <div className="overflow-hidden rounded-3xl border border-[#c4b5fd]/60 bg-white shadow-sm">
      {/* Studio Banner */}
      <div className="border-b border-apple-line/70 bg-gradient-to-r from-[#f5f3ff] via-white to-[#eef5ff] px-6 py-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#5b21b6] text-white">
              <FolderGit2 className="h-4 w-4" />
            </span>
            <span
              className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${TIER_STYLES[project.tier]}`}
            >
              Project {project.projectNumber} · {project.tier}
            </span>
            <span className="text-xs font-medium text-apple-gray">{project.subtitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadBundle}
              className="inline-flex items-center gap-1.5 rounded-full border border-apple-line bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text transition hover:border-apple-blue hover:text-apple-blue"
            >
              <Download className="h-3.5 w-3.5" /> Export Project Spec
            </button>
            <button
              type="button"
              onClick={onJumpToPractice}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5b21b6] px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <Rocket className="h-3.5 w-3.5" /> Test Core Logic Below
            </button>
          </div>
        </div>

        <h3 className="mt-3 text-xl font-semibold text-apple-text sm:text-2xl">{project.title}</h3>
        <div className="mt-3 space-y-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Briefcase className="h-3.5 w-3.5" /> Problem Description &amp; Objective to Solve · {managerBrief.managerRole}
            </span>
            <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-[10px] font-bold text-apple-blue">
              {managerBrief.priorityBadge}
            </span>
          </div>
          <p className="text-xs italic leading-relaxed text-apple-text">{managerBrief.ticketMemo}</p>
          <p className="text-xs leading-relaxed text-apple-gray sm:text-sm">{managerBrief.businessContext}</p>

          <div className="grid gap-2 sm:grid-cols-2">
            {managerBrief.managerExpectations.map((exp) => (
              <div key={exp.title} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5">
                <p className="text-[11px] font-bold text-apple-text">{exp.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-apple-gray">{exp.detail}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[11px] text-[#15803d]">
            <span className="inline-flex items-center gap-1 font-bold">
              <ShieldCheck className="h-3.5 w-3.5" /> PR Review Bar:
            </span>
            <span>{managerBrief.prReviewCriteria[0]}</span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {project.architectureStack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-black/[0.08] bg-white px-3 py-0.5 text-[11px] font-semibold text-apple-text"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Main Split Body */}
      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12">
        {/* Left: Build Milestones Checklist & Portfolio Extensions */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5b21b6]">
              Build Milestones ({doneCount}/{project.deliverables.length})
            </p>
            {!canParticipate && (
              <button
                type="button"
                onClick={onRequireAuth}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#c93400] hover:underline"
              >
                <Lock className="h-3 w-3" /> Sign in to check off
              </button>
            )}
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-apple-bg">
            <div
              className="h-full rounded-full bg-[#5b21b6] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {project.deliverables.map((step, idx) => {
              const checked = doneIds.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => toggleDeliverable(step.id)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                    checked
                      ? 'border-[#248a3d]/35 bg-[#f2fbf5]'
                      : 'border-apple-line/70 bg-apple-bg/40 hover:border-[#5b21b6]/40 hover:bg-white'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#248a3d]" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-apple-gray" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-apple-text">
                      Step {idx + 1}: {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-apple-gray">{step.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-apple-line/70 bg-apple-bg/50 p-4">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-apple-blue">
              <ListChecks className="h-3.5 w-3.5" /> What to Expect &amp; Portfolio Extensions
            </p>
            <p className="mt-1.5 text-xs text-apple-gray">
              Expected outcome: complete all {project.deliverables.length} build deliverables using {project.architectureStack.slice(0, 3).join(', ')}, verify edge-case behavior below, and attach your GitHub repository.
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-apple-gray">
              {project.extensionChallenges.map((ext) => (
                <li key={ext} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-apple-blue" />
                  <span>{ext}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Solved GitHub Link Share Card */}
          <div
            className={`rounded-2xl border p-4 ${
              doneCount >= project.deliverables.length
                ? 'border-[#86efac] bg-[#f0fdf4]'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
              <GitBranch className="h-3.5 w-3.5" />{' '}
              {doneCount >= project.deliverables.length
                ? 'Solved! Share GitHub Repository Link'
                : `Complete ${project.deliverables.length} Steps to Unlock GitHub Share`}
            </p>
            {doneCount >= project.deliverables.length ? (
              <div className="mt-2.5 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={githubDraft}
                    onChange={(e) => {
                      setGithubDraft(e.target.value);
                      setGithubErr(null);
                    }}
                    placeholder="https://github.com/you/project-repo"
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-apple-text outline-none focus:border-apple-blue"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const valid = normalizeGitHubRepoUrl(githubDraft);
                      if (!valid) {
                        setGithubErr('Enter a valid https://github.com/... repo URL');
                        return;
                      }
                      setGithubUrl(valid);
                      try {
                        localStorage.setItem(ghKey, valid);
                      } catch {
                        // ignore
                      }
                    }}
                    className="rounded-xl bg-[#15803d] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
                  >
                    Save Link
                  </button>
                </div>
                {githubErr && <p className="text-[11px] font-semibold text-[#d91b42]">{githubErr}</p>}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-apple-blue hover:underline"
                  >
                    {githubUrl} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <a
                  href={`https://github.com/search?q=${encodeURIComponent(`${project.title} ${project.architectureStack[0] || ''}`)}&type=repositories`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#166534] hover:underline"
                >
                  Browse Reference Implementations on GitHub <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-apple-gray">
                Check off every deliverable milestone above once built to unlock your GitHub link submission and reference solutions.
              </p>
            )}
          </div>
        </div>

        {/* Right: Multi-File Starter Code Explorer */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-black/15 bg-[#141417] text-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#1c1c21] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {project.starterFiles.map((file, idx) => (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => {
                    setActiveFileIdx(idx);
                    setCopied(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                    activeFileIdx === idx
                      ? 'bg-[#5b21b6] text-white'
                      : 'bg-white/[0.06] text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <FileCode2 className="h-3 w-3" />
                  {file.filename}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={copyActiveFile}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
            >
              {copied ? <Check className="h-3 w-3 text-[#30d158]" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy file'}
            </button>
          </div>

          {activeFile && (
            <pre className="max-h-[430px] flex-1 overflow-auto p-5 font-mono text-xs leading-6 text-white/90">
              {activeFile.code}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
