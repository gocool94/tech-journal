import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Gauge,
  GraduationCap,
  Layers,
  LayoutTemplate,
  Palette,
  Plus,
  Printer,
  Scale,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { lessonKey, useProgress } from '../lib/progress';
import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';
import { useCourses } from '../lib/videosCsv';
import { CERTIFICATIONS } from '../data/certifications';
import { loadCertStats } from '../pages/CertExam';
import { buildCurated2027Plan, loadPlannerProfile } from '../data/planner2027';
import {
  ACCENT_SWATCHES,
  ACTION_VERB_BANK,
  RESUME_PLATFORM_COMPARISON,
  RESUME_TEMPLATES,
  SECTION_LABELS,
  SUMMARY_TEMPLATES,
  analyzeBulletStrength,
  buildPresetResume,
  computeAtsAudit,
  createBlankResume,
  exportResumeToLatex,
  exportResumeToMarkdown,
  loadResumesWorkspace,
  saveResumesWorkspace,
  upgradeWeakBullet,
  type PresetKey,
  type ResumeData,
  type ResumeDensityId,
  type ResumeFontId,
  type ResumePaperSize,
  type ResumeSectionKey,
  type ResumeTemplateId,
  type ResumesWorkspaceState,
} from '../data/resumeBuilder';

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ==========================================================================
 * VECTOR-CLEAN PRINTABLE PAPER COMPONENT (Supports all 6 Templates)
 * ========================================================================== */
function ResumePaper({ resume }: { resume: ResumeData }) {
  const b = resume.basics;
  const tpl = resume.templateId;
  const accent = resume.accentColor || '#0071e3';
  const visibleSections = resume.sectionOrder.filter((s) => !resume.hiddenSections.includes(s));

  const densityStyles: Record<
    ResumeDensityId,
    { pad: string; sectionGap: string; textSize: string; bulletLead: string }
  > = {
    compact: { pad: '0.45in 0.5in', sectionGap: '10px', textSize: '9.5pt', bulletLead: '1.32' },
    balanced: { pad: '0.58in 0.62in', sectionGap: '13px', textSize: '10pt', bulletLead: '1.42' },
    spacious: { pad: '0.7in 0.72in', sectionGap: '16px', textSize: '10.4pt', bulletLead: '1.5' },
  };
  const dens = densityStyles[resume.density] ?? densityStyles.balanced;

  const fontStack: Record<ResumeFontId, string> = {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "'Georgia', 'Times New Roman', Cambria, serif",
    'mono-tech': "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  };
  const headingFont =
    resume.fontFamily === 'mono-tech'
      ? "'SFMono-Regular', Menlo, Monaco, Consolas, monospace"
      : tpl === 'academic'
        ? "'Georgia', 'Times New Roman', serif"
        : fontStack[resume.fontFamily];

  const contacts = [b.email, b.phone, b.location, b.linkedin, b.github, b.website].filter((x) =>
    Boolean(x && x.trim()),
  );

  const sectionHeadingStyle = (title: string) => {
    if (tpl === 'jakes' || tpl === 'academic') {
      return (
        <div
          style={{
            borderBottom: `1.25px solid ${tpl === 'jakes' ? '#111827' : accent}`,
            paddingBottom: '2px',
            marginBottom: '6px',
            fontFamily: headingFont,
            fontSize: '10.5pt',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: tpl === 'jakes' ? '#111827' : accent,
          }}
        >
          {title}
        </div>
      );
    }
    if (tpl === 'flow-minimal') {
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '6px',
            fontFamily: headingFont,
            fontSize: '10pt',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: accent,
          }}
        >
          <span style={{ width: '16px', height: '2.5px', backgroundColor: accent, display: 'inline-block' }} />
          <span>{title}</span>
        </div>
      );
    }
    if (tpl === 'enhancv-hero') {
      return (
        <div
          style={{
            borderBottom: `2px solid ${accent}`,
            paddingBottom: '3px',
            marginBottom: '7px',
            fontFamily: headingFont,
            fontSize: '10.5pt',
            fontWeight: 800,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            color: '#0f172a',
          }}
        >
          {title}
        </div>
      );
    }
    // split-modern & teal-ats
    return (
      <div
        style={{
          borderBottom: `1.5px solid #e2e8f0`,
          paddingBottom: '3px',
          marginBottom: '6px',
          fontFamily: headingFont,
          fontSize: '10pt',
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: accent,
        }}
      >
        {title}
      </div>
    );
  };

  const renderSectionContent = (sec: ResumeSectionKey) => {
    if (sec === 'summary') {
      if (!resume.summary.trim()) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap, breakInside: 'avoid' }}>
          {sectionHeadingStyle(SECTION_LABELS.summary)}
          <p style={{ margin: 0, color: '#1f2937', lineHeight: dens.bulletLead }}>{resume.summary.trim()}</p>
        </section>
      );
    }

    if (sec === 'experience') {
      const items = resume.experience.filter((e) => e.company.trim() || e.role.trim());
      if (items.length === 0) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap }}>
          {sectionHeadingStyle(SECTION_LABELS.experience)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {items.map((exp) => {
              const dateRange = [exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ');
              return (
                <div key={exp.id} style={{ breakInside: 'avoid' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>
                      {exp.role || 'Role'}
                      {exp.company ? (
                        <span style={{ fontWeight: 500, color: '#334155' }}> · {exp.company}</span>
                      ) : null}
                    </div>
                    {dateRange && (
                      <div style={{ fontSize: '9pt', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>
                        {dateRange}
                      </div>
                    )}
                  </div>
                  {exp.location && (
                    <div style={{ fontSize: '8.8pt', fontStyle: 'italic', color: '#64748b', marginTop: '1px' }}>
                      {exp.location}
                    </div>
                  )}
                  {exp.bullets.some((bl) => bl.trim()) && (
                    <ul style={{ margin: '3px 0 0 0', paddingLeft: '16px', listStyleType: 'disc' }}>
                      {exp.bullets
                        .filter((bl) => bl.trim())
                        .map((bl, idx) => (
                          <li key={idx} style={{ marginBottom: '2px', color: '#1f2937', lineHeight: dens.bulletLead }}>
                            {bl}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (sec === 'projects') {
      const items = resume.projects.filter((p) => p.name.trim());
      if (items.length === 0) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap }}>
          {sectionHeadingStyle(SECTION_LABELS.projects)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            {items.map((proj) => (
              <div key={proj.id} style={{ breakInside: 'avoid' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <div style={{ color: '#0f172a' }}>
                    <span style={{ fontWeight: 700 }}>{proj.name}</span>
                    {proj.stack && (
                      <span style={{ fontSize: '9pt', color: accent, fontWeight: 600 }}> | {proj.stack}</span>
                    )}
                  </div>
                  <div style={{ fontSize: '9pt', color: '#475569', whiteSpace: 'nowrap' }}>
                    {[proj.dates, proj.link].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {proj.bullets.some((bl) => bl.trim()) && (
                  <ul style={{ margin: '3px 0 0 0', paddingLeft: '16px', listStyleType: 'disc' }}>
                    {proj.bullets
                      .filter((bl) => bl.trim())
                      .map((bl, idx) => (
                        <li key={idx} style={{ marginBottom: '2px', color: '#1f2937', lineHeight: dens.bulletLead }}>
                          {bl}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (sec === 'education') {
      const items = resume.education.filter((e) => e.school.trim() || e.degree.trim());
      if (items.length === 0) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap }}>
          {sectionHeadingStyle(SECTION_LABELS.education)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {items.map((edu) => (
              <div key={edu.id} style={{ breakInside: 'avoid' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>
                    {edu.school}
                    {edu.location ? <span style={{ fontWeight: 400, color: '#64748b' }}> — {edu.location}</span> : null}
                  </div>
                  {edu.dates && (
                    <div style={{ fontSize: '9pt', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>
                      {edu.dates}
                    </div>
                  )}
                </div>
                <div style={{ color: '#334155', fontSize: '9.3pt' }}>
                  {edu.degree}
                  {edu.gpa ? <span style={{ fontWeight: 600, color: '#0f172a' }}> · GPA: {edu.gpa}</span> : null}
                </div>
                {edu.coursework.trim() && (
                  <div style={{ fontSize: '8.8pt', color: '#475569', marginTop: '1px' }}>
                    <strong>Coursework:</strong> {edu.coursework}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (sec === 'skills') {
      const groups = resume.skillGroups.filter((g) => g.items.length > 0);
      if (groups.length === 0) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap, breakInside: 'avoid' }}>
          {sectionHeadingStyle(SECTION_LABELS.skills)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {groups.map((g) => (
              <div key={g.id} style={{ lineHeight: dens.bulletLead, color: '#1f2937' }}>
                <strong style={{ color: '#0f172a' }}>{g.category}: </strong>
                <span>{g.items.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (sec === 'certifications') {
      if (resume.certifications.length === 0) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap, breakInside: 'avoid' }}>
          {sectionHeadingStyle(SECTION_LABELS.certifications)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {resume.certifications.map((c) => (
              <div
                key={c.id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}
              >
                <span style={{ color: '#1f2937' }}>
                  <strong style={{ color: '#0f172a' }}>{c.name}</strong>
                  {c.issuer ? ` — ${c.issuer}` : ''}
                  {c.credentialId ? (
                    <span style={{ fontSize: '8.5pt', color: '#64748b' }}> ({c.credentialId})</span>
                  ) : null}
                </span>
                {c.date && <span style={{ fontSize: '9pt', color: '#475569', whiteSpace: 'nowrap' }}>{c.date}</span>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (sec === 'custom') {
      if (resume.customSection.entries.length === 0) return null;
      return (
        <section key={sec} style={{ marginBottom: dens.sectionGap }}>
          {sectionHeadingStyle(resume.customSection.title || SECTION_LABELS.custom)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {resume.customSection.entries.map((ce) => (
              <div key={ce.id} style={{ breakInside: 'avoid' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>
                    {ce.title}
                    {ce.subtitle ? <span style={{ fontWeight: 500, color: '#475569' }}> · {ce.subtitle}</span> : null}
                  </span>
                  {ce.dates && <span style={{ fontSize: '9pt', color: '#475569' }}>{ce.dates}</span>}
                </div>
                {ce.description && (
                  <p style={{ margin: '1px 0 0 0', color: '#1f2937', lineHeight: dens.bulletLead }}>{ce.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }
    return null;
  };

  /* SPECIAL LAYOUT 1: Split Modern 2-Column Sidebar */
  if (tpl === 'split-modern') {
    const railSections: ResumeSectionKey[] = ['skills', 'education', 'certifications'];
    const mainSections = visibleSections.filter((s) => !railSections.includes(s));
    const shownRailSections = visibleSections.filter((s) => railSections.includes(s));

    return (
      <div
        className="tj-resume-paper bg-white text-[#111827]"
        style={{
          fontFamily: fontStack[resume.fontFamily],
          fontSize: dens.textSize,
          width: resume.paperSize === 'a4' ? '210mm' : '8.5in',
          minHeight: resume.paperSize === 'a4' ? '297mm' : '11in',
          display: 'grid',
          gridTemplateColumns: '32% 68%',
          boxSizing: 'border-box',
        }}
      >
        {/* Left Sidebar */}
        <aside
          style={{
            backgroundColor: '#f8fafc',
            borderRight: `2px solid ${accent}25`,
            padding: dens.pad,
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ borderLeft: `4px solid ${accent}`, paddingLeft: '10px' }}>
            <div style={{ fontFamily: headingFont, fontSize: '18pt', fontWeight: 800, lineHeight: 1.15, color: '#0f172a' }}>
              {b.fullName || 'Your Name'}
            </div>
            {b.headline && (
              <div style={{ marginTop: '4px', fontSize: '9.3pt', fontWeight: 600, color: accent }}>{b.headline}</div>
            )}
          </div>

          <div style={{ fontSize: '8.8pt', color: '#334155', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: accent, marginBottom: '2px' }}>
              Contact
            </div>
            {contacts.map((c, idx) => (
              <div key={idx} style={{ wordBreak: 'break-word' }}>
                {c}
              </div>
            ))}
            {b.portfolioBadge && (
              <div style={{ marginTop: '4px', fontSize: '8pt', fontWeight: 700, color: '#047857' }}>
                ✓ {b.portfolioBadge}
              </div>
            )}
          </div>

          {shownRailSections.map((sec) => {
            if (sec === 'skills') {
              const groups = resume.skillGroups.filter((g) => g.items.length > 0);
              if (groups.length === 0) return null;
              return (
                <div key={sec}>
                  <div style={{ fontWeight: 700, fontSize: '9.5pt', textTransform: 'uppercase', letterSpacing: '0.07em', color: accent, marginBottom: '5px' }}>
                    Skills
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {groups.map((g) => (
                      <div key={g.id}>
                        <div style={{ fontSize: '8.5pt', fontWeight: 700, color: '#0f172a' }}>{g.category}</div>
                        <div style={{ fontSize: '8.6pt', color: '#334155', lineHeight: 1.38 }}>{g.items.join(' · ')}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            if (sec === 'education') {
              const eds = resume.education.filter((e) => e.school.trim() || e.degree.trim());
              if (eds.length === 0) return null;
              return (
                <div key={sec}>
                  <div style={{ fontWeight: 700, fontSize: '9.5pt', textTransform: 'uppercase', letterSpacing: '0.07em', color: accent, marginBottom: '5px' }}>
                    Education
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    {eds.map((edu) => (
                      <div key={edu.id}>
                        <div style={{ fontWeight: 700, fontSize: '9pt', color: '#0f172a' }}>{edu.school}</div>
                        <div style={{ fontSize: '8.6pt', color: '#334155' }}>{edu.degree}</div>
                        <div style={{ fontSize: '8.2pt', color: '#64748b' }}>
                          {edu.dates}
                          {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            if (sec === 'certifications' && resume.certifications.length > 0) {
              return (
                <div key={sec}>
                  <div style={{ fontWeight: 700, fontSize: '9.5pt', textTransform: 'uppercase', letterSpacing: '0.07em', color: accent, marginBottom: '5px' }}>
                    Certifications
                  </div>
                  {resume.certifications.map((c) => (
                    <div key={c.id} style={{ fontSize: '8.5pt', marginBottom: '4px', color: '#1f2937' }}>
                      <strong>{c.name}</strong> ({c.date})
                    </div>
                  ))}
                </div>
              );
            }
            return null;
          })}
        </aside>

        {/* Main Right Column */}
        <main style={{ padding: dens.pad }}>
          {mainSections.map((s) => renderSectionContent(s))}
        </main>
      </div>
    );
  }

  /* SPECIAL LAYOUT 2: Enhancv Dark Header Banner */
  if (tpl === 'enhancv-hero') {
    return (
      <div
        className="tj-resume-paper bg-white text-[#111827]"
        style={{
          fontFamily: fontStack[resume.fontFamily],
          fontSize: dens.textSize,
          width: resume.paperSize === 'a4' ? '210mm' : '8.5in',
          minHeight: resume.paperSize === 'a4' ? '297mm' : '11in',
          boxSizing: 'border-box',
        }}
      >
        <header
          style={{
            background: `linear-gradient(135deg, #0b0d14 0%, #161d2e 70%, ${accent} 140%)`,
            color: '#ffffff',
            padding: '0.45in 0.6in',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <h1 style={{ margin: 0, fontFamily: headingFont, fontSize: '21pt', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
                {b.fullName || 'Your Name'}
              </h1>
              {b.headline && (
                <div style={{ marginTop: '3px', fontSize: '10.5pt', fontWeight: 600, color: '#93c5fd' }}>
                  {b.headline}
                </div>
              )}
            </div>
            {b.portfolioBadge && (
              <span
                style={{
                  backgroundColor: 'rgba(48, 209, 88, 0.2)',
                  border: '1px solid rgba(126, 231, 135, 0.4)',
                  color: '#86efac',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  fontSize: '8pt',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                ✓ {b.portfolioBadge}
              </span>
            )}
          </div>
          {contacts.length > 0 && (
            <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: '8.7pt', color: 'rgba(255,255,255,0.85)' }}>
              {contacts.map((c, idx) => (
                <span key={idx}>{c}</span>
              ))}
            </div>
          )}
        </header>

        <div style={{ padding: dens.pad }}>
          {visibleSections.map((s) => renderSectionContent(s))}
        </div>
      </div>
    );
  }

  /* SINGLE-COLUMN CLASSIC LAYOUTS (Jake's, Flow Minimal, Teal ATS, Academic Serif) */
  return (
    <div
      className="tj-resume-paper bg-white text-[#111827]"
      style={{
        fontFamily: fontStack[resume.fontFamily],
        fontSize: dens.textSize,
        width: resume.paperSize === 'a4' ? '210mm' : '8.5in',
        minHeight: resume.paperSize === 'a4' ? '297mm' : '11in',
        padding: dens.pad,
        boxSizing: 'border-box',
      }}
    >
      <header
        style={{
          marginBottom: dens.sectionGap,
          textAlign: tpl === 'jakes' || tpl === 'academic' ? 'center' : 'left',
          borderLeft: tpl === 'flow-minimal' ? `4px solid ${accent}` : 'none',
          borderBottom: tpl === 'teal-ats' ? `2px solid ${accent}` : 'none',
          paddingLeft: tpl === 'flow-minimal' ? '12px' : '0',
          paddingBottom: tpl === 'teal-ats' ? '10px' : '0',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: headingFont,
            fontSize: tpl === 'jakes' ? '20pt' : '21pt',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: '#0f172a',
          }}
        >
          {b.fullName || 'Your Name'}
        </h1>
        {b.headline && (
          <div style={{ marginTop: '2px', fontSize: '10pt', fontWeight: 600, color: accent }}>
            {b.headline}
          </div>
        )}
        {contacts.length > 0 && (
          <div
            style={{
              marginTop: '5px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: tpl === 'jakes' || tpl === 'academic' ? 'center' : 'flex-start',
              gap: '3px 10px',
              fontSize: '8.8pt',
              color: '#334155',
            }}
          >
            {contacts.map((c, idx) => (
              <span key={idx}>
                {idx > 0 ? <span style={{ color: '#94a3b8', marginRight: '8px' }}>|</span> : null}
                {c}
              </span>
            ))}
          </div>
        )}
      </header>

      <div>{visibleSections.map((s) => renderSectionContent(s))}</div>
    </div>
  );
}

/* ==========================================================================
 * MAIN RESUME STUDIO WORKSPACE
 * ========================================================================== */
export type ResumeStudioMode = 'content' | 'design' | 'ats' | 'proof';

interface CapstoneProofProject {
  id: string;
  name: string;
  stack: string;
  repoUrl: string;
  problemSolved: string;
  metricResult: string;
  architectureMethod: string;
  checks: {
    readme: boolean;
    diagram: boolean;
    benchmarks: boolean;
    tests: boolean;
  };
}

function loadCapstones(userId?: string | null): CapstoneProofProject[] {
  if (typeof window === 'undefined') return [];
  try {
    const key = userId ? `tj:capstone-projects:v1:${userId}` : 'tj:capstone-projects:v1';
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as CapstoneProofProject[]) : [];
  } catch {
    return [];
  }
}

function saveCapstones(items: CapstoneProofProject[], userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = userId ? `tj:capstone-projects:v1:${userId}` : 'tj:capstone-projects:v1';
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore
  }
  saveCloudWorkspaceSlice('capstoneProjects', items);
}

export default function ResumeBuilder({
  initialMode = 'content',
  onOpenInterviewPrep,
}: {
  initialMode?: ResumeStudioMode;
  onOpenInterviewPrep?: () => void;
}) {
  const user = useAuth();
  const p = useProgress();
  const { topics } = useCourses();

  const [workspace, setWorkspace] = useState<ResumesWorkspaceState>(() =>
    loadResumesWorkspace(user?.id),
  );
  const [studioTab, setStudioTab] = useState<ResumeStudioMode>(initialMode);
  const [postExportBanner, setPostExportBanner] = useState(false);
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [openAccordion, setOpenAccordion] = useState<string>('basics');
  const [zoom, setZoom] = useState<number>(0.68);
  const [jobDesc, setJobDesc] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [renameMode, setRenameMode] = useState(false);
  const [renameVal, setRenameVal] = useState('');
  const [newSkillText, setNewSkillText] = useState<Record<string, string>>({});
  const [capstones, setCapstones] = useState<CapstoneProofProject[]>(() => loadCapstones(user?.id));
  const [capName, setCapName] = useState('');
  const [capStack, setCapStack] = useState('');
  const [capRepo, setCapRepo] = useState('');
  const [capProblem, setCapProblem] = useState('');
  const [capMetric, setCapMetric] = useState('');
  const [capMethod, setCapMethod] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setStudioTab(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const syncListener = () => {
      setWorkspace(loadResumesWorkspace(user?.id));
      setCapstones(loadCapstones(user?.id));
    };
    window.addEventListener('tj:workspace-synced', syncListener);
    return () => window.removeEventListener('tj:workspace-synced', syncListener);
  }, [user?.id]);

  const addCapstoneProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capName.trim()) return;
    const item: CapstoneProofProject = {
      id: `cap-${uid()}`,
      name: capName.trim(),
      stack: capStack.trim() || 'Python, React, PostgreSQL',
      repoUrl: capRepo.trim(),
      problemSolved: capProblem.trim() || 'scalable workflow bottleneck',
      metricResult: capMetric.trim() || '42% faster p99 latency under 1,200 req/s',
      architectureMethod: capMethod.trim() || 'Redis write-through caching + indexed SQL partitioning',
      checks: { readme: true, diagram: false, benchmarks: Boolean(capMetric.trim()), tests: false },
    };
    const next = [item, ...capstones];
    setCapstones(next);
    saveCapstones(next, user?.id);
    setCapName('');
    setCapStack('');
    setCapRepo('');
    setCapProblem('');
    setCapMetric('');
    setCapMethod('');
  };

  const toggleCapstoneCheck = (id: string, key: keyof CapstoneProofProject['checks']) => {
    const next = capstones.map((c) =>
      c.id === id ? { ...c, checks: { ...c.checks, [key]: !c.checks[key] } } : c,
    );
    setCapstones(next);
    saveCapstones(next, user?.id);
  };

  const pushCapstoneToResume = (cap: CapstoneProofProject) => {
    const xyzBullet = `Engineered ${cap.name} solving ${cap.problemSolved}, achieving ${cap.metricResult} by implementing ${cap.architectureMethod}.`;
    const proofBullet = `Verified reliability via automated test suite, system architecture documentation, and reproducible benchmarks (${cap.stack}).`;
    updateActive((cur) => ({
      ...cur,
      hiddenSections: cur.hiddenSections.filter((s) => s !== 'projects'),
      projects: [
        {
          id: `proj-${uid()}`,
          name: cap.name,
          stack: cap.stack,
          link: cap.repoUrl,
          dates: '2026',
          bullets: [xyzBullet, proofBullet],
        },
        ...cur.projects.filter((p) => p.name !== cap.name),
      ],
    }));
    showToast(`Pushed "${cap.name}" with Google XYZ bullet into your live Resume!`);
  };

  const activeResume = useMemo(
    () =>
      workspace.resumes.find((r) => r.id === workspace.activeResumeId) ??
      workspace.resumes[0],
    [workspace],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const commitWorkspace = (next: ResumesWorkspaceState) => {
    setWorkspace(next);
    saveResumesWorkspace(next, user?.id);
  };

  const updateActive = (updater: (cur: ResumeData) => ResumeData) => {
    const updatedResumes = workspace.resumes.map((r) =>
      r.id === activeResume.id ? { ...updater(r), updatedAt: new Date().toISOString() } : r,
    );
    commitWorkspace({ ...workspace, resumes: updatedResumes });
  };

  const audit = useMemo(() => computeAtsAudit(activeResume, jobDesc), [activeResume, jobDesc]);

  /* ---------------- Actions ---------------- */
  const handlePrintPdf = () => {
    const safeName = (activeResume.basics.fullName || 'TechJournal_Resume')
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_|_$/g, '');
    const prevTitle = document.title;
    const styleId = 'tj-resume-print-page';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@page { size: ${activeResume.paperSize === 'a4' ? 'A4' : 'letter'} portrait; margin: 0; }`;

    document.body.classList.add('tj-printing-resume');
    document.title = `${safeName}_Resume`;

    const cleanup = () => {
      document.body.classList.remove('tj-printing-resume');
      document.title = prevTitle;
      setPostExportBanner(true);
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);

    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1200);
    }, 60);
  };

  const handleLoadPreset = (preset: PresetKey | 'blank') => {
    const fresh =
      preset === 'blank'
        ? createBlankResume('Blank Resume')
        : buildPresetResume(preset, user?.name || activeResume.basics.fullName || undefined);
    fresh.id = activeResume.id;
    updateActive(() => fresh);
    showToast(`Loaded "${fresh.versionName}" layout & sample details.`);
  };

  const handleSyncTechJournalProfile = () => {
    const planner = loadPlannerProfile(user?.id);
    const plan = planner ? buildCurated2027Plan(planner, topics) : null;
    const solvedTotal = p.solved.length;
    const doneCourses = topics.filter((t) =>
      t.lessons.some((l) => p.lessons.includes(lessonKey(t.slug, l.id))),
    );

    const earnedCerts = CERTIFICATIONS.map((c) => {
      const st = loadCertStats(c);
      const pcts = Object.values(st.setsCompleted).map((s) => s.pct);
      const best = pcts.length ? Math.max(...pcts) : 0;
      return { cert: c, best };
    }).filter((x) => x.best > 0);

    updateActive((cur) => {
      const next = { ...cur };
      next.basics = {
        ...cur.basics,
        fullName: user?.name || cur.basics.fullName,
        email: user?.email || cur.basics.email,
        headline: cur.basics.headline || plan?.headline || 'Software & Data Engineer',
        website: cur.basics.website || 'techjournal.in/portfolio',
        portfolioBadge:
          solvedTotal > 0 || earnedCerts.length > 0
            ? `Tech Journal · ${solvedTotal} Problems Solved`
            : cur.basics.portfolioBadge || 'Tech Journal Verified',
      };

      const techChips = new Set<string>(cur.skillGroups[0]?.items ?? []);
      if (doneCourses.some((c) => c.slug.includes('python'))) techChips.add('Python 3');
      if (doneCourses.some((c) => c.slug.includes('rust'))) techChips.add('Rust');
      if (doneCourses.some((c) => c.slug.includes('sql') || c.slug.includes('snowflake'))) {
        techChips.add('SQL (DuckDB / Snowflake)');
      }
      if (doneCourses.some((c) => c.slug.includes('dsa'))) techChips.add('Data Structures & Algorithms');
      if (doneCourses.some((c) => c.slug.includes('system-design'))) techChips.add('System Design (HLD/LLD)');

      const mergedSkillGroups =
        cur.skillGroups.length > 0
          ? [{ ...cur.skillGroups[0], items: Array.from(techChips) }, ...cur.skillGroups.slice(1)]
          : [{ id: `sk-${uid()}`, category: 'Core Engineering', items: Array.from(techChips) }];

      const existingCertNames = new Set(cur.certifications.map((c) => c.name.toLowerCase()));
      const extraCerts = earnedCerts
        .filter((x) => !existingCertNames.has(x.cert.shortTitle.toLowerCase()))
        .map((x) => ({
          id: `ct-${uid()}`,
          name: `${x.cert.shortTitle} Mock Mastery (${x.best}%)`,
          issuer: 'Tech Journal Exam Prep',
          date: String(new Date().getFullYear()),
          credentialId: x.cert.examCode,
        }));

      next.skillGroups = mergedSkillGroups;
      next.certifications = [...cur.certifications, ...extraCerts];
      return next;
    });

    showToast(
      `Synced ${user?.name ? `${user.name}'s profile, ` : ''}${solvedTotal} solved problem(s), and ${earnedCerts.length} cert score(s)!`,
    );
  };

  const handleCreateNewVersion = (duplicate = true) => {
    const base = duplicate
      ? JSON.parse(JSON.stringify(activeResume)) as ResumeData
      : createBlankResume(`Resume v${workspace.resumes.length + 1}`);
    base.id = `res-${uid()}`;
    base.versionName = duplicate
      ? `${activeResume.versionName} (Copy)`
      : `Resume v${workspace.resumes.length + 1}`;
    base.updatedAt = new Date().toISOString();
    commitWorkspace({
      activeResumeId: base.id,
      resumes: [base, ...workspace.resumes],
    });
    showToast(`Created "${base.versionName}"`);
  };

  const handleDeleteVersion = (id: string) => {
    if (workspace.resumes.length <= 1) {
      showToast('Keep at least 1 resume version.');
      return;
    }
    const remaining = workspace.resumes.filter((r) => r.id !== id);
    commitWorkspace({
      activeResumeId: remaining[0].id,
      resumes: remaining,
    });
    showToast('Deleted resume version.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as ResumeData;
        if (!parsed.basics || !parsed.sectionOrder) {
          showToast('Invalid Tech Journal resume JSON file.');
          return;
        }
        const imported: ResumeData = {
          ...parsed,
          id: `res-${uid()}`,
          versionName: parsed.versionName || file.name.replace(/\.json$/i, ''),
          updatedAt: new Date().toISOString(),
        };
        commitWorkspace({
          activeResumeId: imported.id,
          resumes: [imported, ...workspace.resumes],
        });
        showToast(`Imported "${imported.versionName}"`);
      } catch {
        showToast('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moveSectionOrder = (sec: ResumeSectionKey, dir: -1 | 1) => {
    const idx = activeResume.sectionOrder.indexOf(sec);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= activeResume.sectionOrder.length) return;
    const copy = [...activeResume.sectionOrder];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updateActive((cur) => ({ ...cur, sectionOrder: copy }));
  };

  const toggleSectionVisibility = (sec: ResumeSectionKey) => {
    updateActive((cur) => {
      const hidden = new Set(cur.hiddenSections);
      if (hidden.has(sec)) hidden.delete(sec);
      else hidden.add(sec);
      return { ...cur, hiddenSections: Array.from(hidden) };
    });
  };

  const addMissingKeywordToSkills = (kw: string) => {
    updateActive((cur) => {
      if (cur.skillGroups.length === 0) {
        return {
          ...cur,
          skillGroups: [{ id: `sk-${uid()}`, category: 'Target Role Skills', items: [kw] }],
        };
      }
      const first = cur.skillGroups[0];
      if (first.items.some((i) => i.toLowerCase() === kw.toLowerCase())) return cur;
      return {
        ...cur,
        skillGroups: [{ ...first, items: [...first.items, kw] }, ...cur.skillGroups.slice(1)],
      };
    });
    showToast(`Added "${kw}" to ${activeResume.skillGroups[0]?.category || 'Skills'}`);
  };

  const paperPxWidth = activeResume.paperSize === 'a4' ? 794 : 816;
  const paperPxMinHeight = activeResume.paperSize === 'a4' ? 1123 : 1056;

  return (
    <section className="space-y-6">
      {/* Hidden clean portal exclusively used during PDF printing */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="tj-print-portal">
            <ResumePaper resume={activeResume} />
          </div>,
          document.body,
        )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImportJson}
      />

      {/* Platform Comparison Modal */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
          onClick={() => setCompareOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-[2rem] border border-black/10 bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                  <Scale className="h-3.5 w-3.5" /> Industry Comparison Matrix
                </span>
                <h3 className="mt-2 text-2xl font-semibold text-apple-text">
                  Tech Journal Studio vs. Major Resume Platforms
                </h3>
                <p className="mt-1 text-xs text-apple-gray">
                  We combined the strongest features from Overleaf/Jake’s, FlowCV, Reactive Resume, Teal, Enhancv, and Kickresume — zero paywalls or watermarks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.08] text-[11px] uppercase tracking-wider text-apple-gray">
                    <th className="py-3 pr-4">Platform</th>
                    <th className="py-3 pr-4">Style &amp; Templates</th>
                    <th className="py-3 pr-4">PDF Freedom</th>
                    <th className="py-3 pr-4">ATS &amp; Matching</th>
                    <th className="py-3">Unique Edge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {RESUME_PLATFORM_COMPARISON.map((row) => (
                    <tr
                      key={row.platform}
                      className={row.highlight ? 'bg-[#f0f7ff] font-medium' : 'bg-white'}
                    >
                      <td className="py-3.5 pr-4 font-bold text-apple-text">
                        {row.platform}
                        {row.highlight && (
                          <span className="ml-2 rounded-full bg-apple-blue px-2 py-0.5 text-[10px] text-white">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-apple-text">{row.vibe}</td>
                      <td className="py-3.5 pr-4 text-[#248a3d]">{row.freePdf}</td>
                      <td className="py-3.5 pr-4 text-apple-text">{row.atsPower}</td>
                      <td className="py-3.5 text-apple-gray">{row.bestFeature}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TOP STUDIO HEADER & CONTROLS */}
      <div className="rounded-[2rem] border border-black/[0.07] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] pb-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                <FileText className="h-3.5 w-3.5" /> Interactive Resume Studio
              </span>
              <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#248a3d]">
                100% Free Vector PDF · Zero Watermarks
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
              Craft &amp; Tailor Your ATS-Ready Resume
            </h2>
            <p className="mt-1 text-xs text-apple-gray sm:text-sm">
              6 industry templates, real-time Google XYZ bullet coaching, JD keyword matcher, and instant LaTeX/PDF downloads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncTechJournalProfile}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-4 py-2 text-xs font-semibold text-[#6d28d9] transition hover:bg-[#e9d5ff]"
            >
              <ArrowUpRight className="h-3.5 w-3.5" /> Import My Tech Journal Stats
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-apple-bg/70 px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              <Scale className="h-3.5 w-3.5 text-apple-blue" /> Compare Builders
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="btn btn-primary !py-2.5 text-xs shadow-sm"
            >
              <Printer className="h-4 w-4" /> Download PDF
            </button>
          </div>
        </div>

        {/* Version Bar + Presets + Exports */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Versions:</span>
            {workspace.resumes.map((r) => {
              const active = r.id === activeResume.id;
              return (
                <div key={r.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => commitWorkspace({ ...workspace, activeResumeId: r.id })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-apple-text text-white'
                        : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                    }`}
                  >
                    {r.versionName}
                  </button>
                </div>
              );
            })}
            {renameMode ? (
              <div className="inline-flex items-center gap-1">
                <input
                  value={renameVal}
                  onChange={(e) => setRenameVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && renameVal.trim()) {
                      updateActive((cur) => ({ ...cur, versionName: renameVal.trim() }));
                      setRenameMode(false);
                    }
                  }}
                  placeholder="Version name"
                  className="w-36 rounded-full border border-apple-blue px-3 py-1 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (renameVal.trim()) updateActive((cur) => ({ ...cur, versionName: renameVal.trim() }));
                    setRenameMode(false);
                  }}
                  className="rounded-full bg-apple-blue px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setRenameVal(activeResume.versionName);
                  setRenameMode(true);
                }}
                className="rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-medium text-apple-gray hover:text-apple-text"
              >
                Rename
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCreateNewVersion(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-semibold text-apple-blue hover:bg-[#d8e8fc]"
            >
              <Copy className="h-3 w-3" /> Duplicate
            </button>
            {workspace.resumes.length > 1 && (
              <button
                type="button"
                onClick={() => handleDeleteVersion(activeResume.id)}
                className="rounded-full p-1 text-apple-gray hover:text-[#d70015]"
                title="Delete version"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${(activeResume.basics.fullName || 'resume').replace(/\s+/g, '_')}.tex`,
                  exportResumeToLatex(activeResume),
                )
              }
              className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1.5 font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <FileCode2 className="h-3 w-3 text-[#008c7a]" /> .tex (Overleaf)
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${(activeResume.basics.fullName || 'resume').replace(/\s+/g, '_')}.md`,
                  exportResumeToMarkdown(activeResume),
                )
              }
              className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1.5 font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <Download className="h-3 w-3 text-apple-blue" /> .md
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${(activeResume.basics.fullName || 'resume').replace(/\s+/g, '_')}.json`,
                  JSON.stringify(activeResume, null, 2),
                  'application/json',
                )
              }
              className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1.5 font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <FileSpreadsheet className="h-3 w-3" /> Backup JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 px-3 py-1.5 font-semibold text-apple-gray hover:text-apple-text"
            >
              <Upload className="h-3 w-3" /> Import JSON
            </button>
          </div>
        </div>

        {/* Starter Presets Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/[0.05] pt-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Quick Presets:</span>
          {([
            ['swe-intern', "SWE / Jake's Classic"],
            ['data-cloud', 'Data & Snowflake'],
            ['fullstack', 'Full-Stack Product'],
            ['fresher-all', 'Student / Grad'],
            ['blank', 'Start Blank'],
          ] as Array<[PresetKey | 'blank', string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleLoadPreset(id)}
              className="rounded-full border border-black/[0.08] bg-apple-bg/50 px-3 py-1 text-[11px] font-semibold text-apple-text transition hover:border-apple-blue hover:bg-[#f0f7ff]"
            >
              {label}
            </button>
          ))}
        </div>

        {toast && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#86efac] bg-[#f0fdf4] px-4 py-2 text-xs font-semibold text-[#166534]">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
          </div>
        )}

        {postExportBanner && onOpenInterviewPrep && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-apple-blue/25 bg-[#f0f7ff] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 font-semibold text-apple-text">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#248a3d]" />
              <span>
                Resume exported! Next step: open the dedicated Interview Prep tab to set your interview date &amp; rehearse talking points.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenInterviewPrep}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-1.5 font-semibold text-white hover:bg-apple-bluehover"
            >
              Open Interview Prep <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Edit/Preview Sticky Switcher */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-white p-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView('edit')}
          className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
            mobileView === 'edit' ? 'bg-apple-text text-white' : 'text-apple-gray'
          }`}
        >
          1. Edit Details &amp; Design
        </button>
        <button
          type="button"
          onClick={() => setMobileView('preview')}
          className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
            mobileView === 'preview' ? 'bg-apple-blue text-white' : 'text-apple-gray'
          }`}
        >
          2. Live PDF Preview ({audit.score}/100)
        </button>
      </div>

      {/* MAIN SPLIT WORKBENCH */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: INTERACTIVE STUDIO FORM & COACHES */}
        <div className={`space-y-4 lg:col-span-6 ${mobileView === 'preview' ? 'hidden lg:block' : 'block'}`}>
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.07] bg-white p-1.5 shadow-xs">
            {([
              ['content', 'Edit Sections', FileText],
              ['design', 'Templates & Style', LayoutTemplate],
              ['ats', `ATS & JD Match (${audit.score})`, Gauge],
              ['proof', `Proof Projects (${capstones.length})`, FolderKanban],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStudioTab(key)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  studioTab === key
                    ? 'bg-apple-text text-white shadow-sm'
                    : 'text-apple-gray hover:text-apple-text'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* STUDIO TAB 1: DESIGN & TEMPLATES */}
          {studioTab === 'design' && (
            <div className="space-y-5 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-sm sm:p-6">
              <div>
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="h-4 w-4 text-apple-blue" />
                  <h3 className="text-sm font-semibold text-apple-text">Choose Resume Layout (6 Tested Designs)</h3>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {RESUME_TEMPLATES.map((t) => {
                    const active = activeResume.templateId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => updateActive((cur) => ({ ...cur, templateId: t.id as ResumeTemplateId }))}
                        className={`rounded-2xl border p-3.5 text-left transition ${
                          active
                            ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                            : 'border-black/[0.08] bg-apple-bg/40 hover:bg-apple-bg'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-apple-text">{t.name}</span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-apple-blue shadow-2xs">
                            {t.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-medium text-apple-blue">{t.inspiredBy}</p>
                        <p className="mt-1 text-[11px] leading-snug text-apple-gray">{t.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Swatches */}
              <div className="border-t border-black/[0.06] pt-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-text">
                    <Palette className="h-3.5 w-3.5 text-apple-blue" /> Accent Color
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-apple-gray">
                    Custom:
                    <input
                      type="color"
                      value={activeResume.accentColor}
                      onChange={(e) => updateActive((cur) => ({ ...cur, accentColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer rounded border border-black/15 bg-transparent p-0"
                    />
                  </label>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ACCENT_SWATCHES.map((sw) => {
                    const selected = activeResume.accentColor.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => updateActive((cur) => ({ ...cur, accentColor: sw.hex }))}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                          selected ? 'border-apple-text bg-apple-bg' : 'border-black/10 bg-white'
                        }`}
                      >
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: sw.hex }} />
                        {sw.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Typography, Density, Paper Size */}
              <div className="grid gap-4 border-t border-black/[0.06] pt-4 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Font</label>
                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {([
                      ['sans', 'Modern Sans'],
                      ['serif', 'Editorial Serif'],
                      ['mono-tech', 'Tech Mono Headers'],
                    ] as Array<[ResumeFontId, string]>).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateActive((cur) => ({ ...cur, fontFamily: id }))}
                        className={`rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                          activeResume.fontFamily === id
                            ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue'
                            : 'border-black/10 text-apple-text'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Spacing</label>
                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {([
                      ['compact', 'Compact (1-Page)'],
                      ['balanced', 'Balanced'],
                      ['spacious', 'Spacious'],
                    ] as Array<[ResumeDensityId, string]>).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateActive((cur) => ({ ...cur, density: id }))}
                        className={`rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                          activeResume.density === id
                            ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue'
                            : 'border-black/10 text-apple-text'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Paper Size</label>
                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {([
                      ['letter', 'US Letter (8.5 × 11")'],
                      ['a4', 'A4 (210 × 297mm)'],
                    ] as Array<[ResumePaperSize, string]>).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateActive((cur) => ({ ...cur, paperSize: id }))}
                        className={`rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                          activeResume.paperSize === id
                            ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue'
                            : 'border-black/10 text-apple-text'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Section Order & Visibility */}
              <div className="border-t border-black/[0.06] pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-text">
                  <Layers className="h-3.5 w-3.5 text-apple-blue" /> Reorder or Hide Sections
                </span>
                <p className="mt-0.5 text-[11px] text-apple-gray">
                  Students often place Education &amp; Projects first; experienced engineers place Experience first.
                </p>
                <div className="mt-2.5 space-y-1.5">
                  {activeResume.sectionOrder.map((sec, idx) => {
                    const isHidden = activeResume.hiddenSections.includes(sec);
                    return (
                      <div
                        key={sec}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs ${
                          isHidden
                            ? 'border-black/[0.06] bg-apple-bg/40 text-apple-gray'
                            : 'border-black/[0.08] bg-white font-semibold text-apple-text'
                        }`}
                      >
                        <span>
                          {idx + 1}. {SECTION_LABELS[sec]}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSectionOrder(sec, -1)}
                            disabled={idx === 0}
                            className="rounded p-1 hover:bg-apple-bg disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSectionOrder(sec, 1)}
                            disabled={idx === activeResume.sectionOrder.length - 1}
                            className="rounded p-1 hover:bg-apple-bg disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSectionVisibility(sec)}
                            className="rounded p-1 hover:bg-apple-bg"
                            title={isHidden ? 'Show Section' : 'Hide Section'}
                          >
                            {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-apple-blue" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STUDIO TAB 2: INTERACTIVE CONTENT FORM */}
          {studioTab === 'content' && (
            <div className="space-y-3">
              {/* BASICS ACCORDION */}
              <AccordionCard
                id="basics"
                title="Personal Details & Profile Links"
                subtitle={activeResume.basics.fullName || 'Name, Email, GitHub, LinkedIn'}
                icon={User}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <FieldInput
                    label="Full Name"
                    value={activeResume.basics.fullName}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, fullName: v } }))}
                    placeholder="e.g. Priya Sharma"
                  />
                  <FieldInput
                    label="Target Headline / Title"
                    value={activeResume.basics.headline}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, headline: v } }))}
                    placeholder="e.g. Software Engineer · Python & Distributed Systems"
                  />
                  <FieldInput
                    label="Email"
                    value={activeResume.basics.email}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, email: v } }))}
                    placeholder="priya@domain.com"
                  />
                  <FieldInput
                    label="Phone"
                    value={activeResume.basics.phone}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, phone: v } }))}
                    placeholder="+1 (555) 123-4567"
                  />
                  <FieldInput
                    label="Location"
                    value={activeResume.basics.location}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, location: v } }))}
                    placeholder="San Francisco, CA / Remote"
                  />
                  <FieldInput
                    label="LinkedIn URL"
                    value={activeResume.basics.linkedin}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, linkedin: v } }))}
                    placeholder="linkedin.com/in/yourhandle"
                  />
                  <FieldInput
                    label="GitHub URL"
                    value={activeResume.basics.github}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, github: v } }))}
                    placeholder="github.com/yourhandle"
                  />
                  <FieldInput
                    label="Portfolio / Website"
                    value={activeResume.basics.website}
                    onChange={(v) => updateActive((c) => ({ ...c, basics: { ...c.basics, website: v } }))}
                    placeholder="techjournal.in/portfolio"
                  />
                </div>
              </AccordionCard>

              {/* SUMMARY ACCORDION */}
              <AccordionCard
                id="summary"
                title="Professional Summary"
                subtitle={activeResume.summary ? `${activeResume.summary.split(/\s+/).length} words` : 'Optional 2–3 line pitch'}
                icon={FileText}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {SUMMARY_TEMPLATES.map((st) => (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => updateActive((c) => ({ ...c, summary: st.text }))}
                        className="rounded-full bg-[#e8f1fd] px-2.5 py-1 text-[11px] font-semibold text-apple-blue hover:bg-[#d7e8fc]"
                      >
                        + {st.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={activeResume.summary}
                    onChange={(e) => updateActive((c) => ({ ...c, summary: e.target.value }))}
                    placeholder="Write a crisp 2-3 sentence summary highlighting your core stack and measurable impact..."
                    className="w-full rounded-2xl border border-black/10 bg-apple-bg/40 p-3 text-xs leading-relaxed text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
              </AccordionCard>

              {/* EXPERIENCE ACCORDION */}
              <AccordionCard
                id="experience"
                title={`Work Experience (${activeResume.experience.length})`}
                subtitle="Includes Google XYZ bullet metric & verb coach"
                icon={Briefcase}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="space-y-4">
                  {/* Quick Action Verbs Bar */}
                  <div className="rounded-2xl bg-[#f8fafc] p-3 text-[11px]">
                    <span className="font-bold text-apple-text">Action Verb Inspiration: </span>
                    {Object.entries(ACTION_VERB_BANK).map(([grp, verbs]) => (
                      <span key={grp} className="mr-2 text-apple-gray">
                        <strong className="text-apple-blue">{grp}:</strong> {verbs.slice(0, 4).join(', ')}
                      </span>
                    ))}
                  </div>

                  {activeResume.experience.map((exp, eIdx) => (
                    <div key={exp.id} className="rounded-2xl border border-black/[0.08] bg-apple-bg/30 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-apple-blue">Experience #{eIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateActive((c) => ({
                              ...c,
                              experience: c.experience.filter((x) => x.id !== exp.id),
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d70015] hover:underline"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <FieldInput
                          label="Role / Title"
                          value={exp.role}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              experience: c.experience.map((x) => (x.id === exp.id ? { ...x, role: v } : x)),
                            }))
                          }
                          placeholder="Software Engineer Intern"
                        />
                        <FieldInput
                          label="Company"
                          value={exp.company}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              experience: c.experience.map((x) => (x.id === exp.id ? { ...x, company: v } : x)),
                            }))
                          }
                          placeholder="Google / Acme Corp"
                        />
                        <FieldInput
                          label="Start Date"
                          value={exp.startDate}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              experience: c.experience.map((x) => (x.id === exp.id ? { ...x, startDate: v } : x)),
                            }))
                          }
                          placeholder="Jun 2024"
                        />
                        <div>
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-semibold text-apple-gray">End Date</label>
                            <label className="flex items-center gap-1 text-[11px] text-apple-blue">
                              <input
                                type="checkbox"
                                checked={exp.current}
                                onChange={(e) =>
                                  updateActive((c) => ({
                                    ...c,
                                    experience: c.experience.map((x) =>
                                      x.id === exp.id ? { ...x, current: e.target.checked } : x,
                                    ),
                                  }))
                                }
                              />
                              Current
                            </label>
                          </div>
                          <input
                            value={exp.current ? 'Present' : exp.endDate}
                            disabled={exp.current}
                            onChange={(e) =>
                              updateActive((c) => ({
                                ...c,
                                experience: c.experience.map((x) => (x.id === exp.id ? { ...x, endDate: e.target.value } : x)),
                              }))
                            }
                            placeholder="Sep 2024"
                            className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-apple-blue disabled:bg-apple-bg"
                          />
                        </div>
                        <FieldInput
                          label="Location"
                          value={exp.location}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              experience: c.experience.map((x) => (x.id === exp.id ? { ...x, location: v } : x)),
                            }))
                          }
                          placeholder="Remote / Bengaluru"
                        />
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-apple-text">Impact Bullets</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActive((c) => ({
                                ...c,
                                experience: c.experience.map((x) =>
                                  x.id === exp.id ? { ...x, bullets: [...x.bullets, ''] } : x,
                                ),
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-apple-blue shadow-2xs"
                          >
                            <Plus className="h-3 w-3" /> Add Bullet
                          </button>
                        </div>

                        {exp.bullets.map((bl, bIdx) => {
                          const analysis = analyzeBulletStrength(bl);
                          return (
                            <div key={bIdx} className="space-y-1">
                              <div className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={bl}
                                  onChange={(e) =>
                                    updateActive((c) => ({
                                      ...c,
                                      experience: c.experience.map((x) =>
                                        x.id === exp.id
                                          ? {
                                              ...x,
                                              bullets: x.bullets.map((item, idx) =>
                                                idx === bIdx ? e.target.value : item,
                                              ),
                                            }
                                          : x,
                                      ),
                                    }))
                                  }
                                  placeholder="Engineered [system] using [tech], reducing latency by [X]% across [N] users."
                                  className="w-full rounded-xl border border-black/10 bg-white p-2.5 text-xs outline-none focus:border-apple-blue"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateActive((c) => ({
                                      ...c,
                                      experience: c.experience.map((x) =>
                                        x.id === exp.id
                                          ? { ...x, bullets: x.bullets.filter((_, idx) => idx !== bIdx) }
                                          : x,
                                      ),
                                    }))
                                  }
                                  className="mt-1 rounded p-1 text-apple-gray hover:text-[#d70015]"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              {analysis.status === 'strong' && (
                                <p className="flex items-center gap-1 text-[10px] font-semibold text-[#248a3d]">
                                  <CheckCircle2 className="h-3 w-3" /> Strong XYZ impact framing (metric + action verb)
                                </p>
                              )}
                              {analysis.status === 'improve' && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#fff8eb] px-2.5 py-1 text-[10px] text-[#92400e]">
                                  <span>{analysis.suggestion}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateActive((c) => ({
                                        ...c,
                                        experience: c.experience.map((x) =>
                                          x.id === exp.id
                                            ? {
                                                ...x,
                                                bullets: x.bullets.map((item, idx) =>
                                                  idx === bIdx ? upgradeWeakBullet(item) : item,
                                                ),
                                              }
                                            : x,
                                        ),
                                      }))
                                    }
                                    className="font-bold text-apple-blue hover:underline"
                                  >
                                    Auto-Upgrade
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updateActive((c) => ({
                        ...c,
                        experience: [
                          ...c.experience,
                          {
                            id: `exp-${uid()}`,
                            company: '',
                            role: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            current: false,
                            bullets: [''],
                          },
                        ],
                      }))
                    }
                    className="btn btn-ghost w-full !py-2 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Experience Role
                  </button>
                </div>
              </AccordionCard>

              {/* PROJECTS ACCORDION */}
              <AccordionCard
                id="projects"
                title={`Projects (${activeResume.projects.length})`}
                subtitle="Showcase technical builds & live repos"
                icon={FolderKanban}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="space-y-4">
                  {activeResume.projects.map((proj, pIdx) => (
                    <div key={proj.id} className="space-y-2.5 rounded-2xl border border-black/[0.08] bg-apple-bg/30 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-apple-blue">Project #{pIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateActive((c) => ({
                              ...c,
                              projects: c.projects.filter((x) => x.id !== proj.id),
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d70015]"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <FieldInput
                          label="Project Name"
                          value={proj.name}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              projects: c.projects.map((x) => (x.id === proj.id ? { ...x, name: v } : x)),
                            }))
                          }
                          placeholder="Distributed Cache Engine"
                        />
                        <FieldInput
                          label="Tech Stack"
                          value={proj.stack}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              projects: c.projects.map((x) => (x.id === proj.id ? { ...x, stack: v } : x)),
                            }))
                          }
                          placeholder="Rust, Tokio, gRPC"
                        />
                        <FieldInput
                          label="GitHub / Live URL"
                          value={proj.link}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              projects: c.projects.map((x) => (x.id === proj.id ? { ...x, link: v } : x)),
                            }))
                          }
                          placeholder="github.com/user/repo"
                        />
                        <FieldInput
                          label="Date / Year"
                          value={proj.dates}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              projects: c.projects.map((x) => (x.id === proj.id ? { ...x, dates: v } : x)),
                            }))
                          }
                          placeholder="2025"
                        />
                      </div>

                      {proj.bullets.map((bl, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2">
                          <textarea
                            rows={2}
                            value={bl}
                            onChange={(e) =>
                              updateActive((c) => ({
                                ...c,
                                projects: c.projects.map((x) =>
                                  x.id === proj.id
                                    ? {
                                        ...x,
                                        bullets: x.bullets.map((item, idx) =>
                                          idx === bIdx ? e.target.value : item,
                                        ),
                                      }
                                    : x,
                                ),
                              }))
                            }
                            placeholder="Describe architecture, scale, or benchmark results..."
                            className="w-full rounded-xl border border-black/10 bg-white p-2.5 text-xs outline-none focus:border-apple-blue"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateActive((c) => ({
                                ...c,
                                projects: c.projects.map((x) =>
                                  x.id === proj.id ? { ...x, bullets: x.bullets.filter((_, idx) => idx !== bIdx) } : x,
                                ),
                              }))
                            }
                            className="mt-1 rounded p-1 text-apple-gray hover:text-[#d70015]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          updateActive((c) => ({
                            ...c,
                            projects: c.projects.map((x) =>
                              x.id === proj.id ? { ...x, bullets: [...x.bullets, ''] } : x,
                            ),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-apple-blue hover:underline"
                      >
                        <Plus className="h-3 w-3" /> Add Project Bullet
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateActive((c) => ({
                        ...c,
                        projects: [
                          ...c.projects,
                          { id: `prj-${uid()}`, name: '', stack: '', link: '', dates: '', bullets: [''] },
                        ],
                      }))
                    }
                    className="btn btn-ghost w-full !py-2 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Project
                  </button>
                </div>
              </AccordionCard>

              {/* EDUCATION ACCORDION */}
              <AccordionCard
                id="education"
                title={`Education (${activeResume.education.length})`}
                subtitle={activeResume.education[0]?.school || 'Degrees, GPA, Coursework'}
                icon={GraduationCap}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="space-y-4">
                  {activeResume.education.map((edu, idx) => (
                    <div key={edu.id} className="space-y-2.5 rounded-2xl border border-black/[0.08] bg-apple-bg/30 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-apple-blue">Education #{idx + 1}</span>
                        {activeResume.education.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateActive((c) => ({
                                ...c,
                                education: c.education.filter((x) => x.id !== edu.id),
                              }))
                            }
                            className="text-[11px] font-semibold text-[#d70015]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <FieldInput
                          label="School / University"
                          value={edu.school}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              education: c.education.map((x) => (x.id === edu.id ? { ...x, school: v } : x)),
                            }))
                          }
                          placeholder="MIT / NIT / State University"
                        />
                        <FieldInput
                          label="Degree & Major"
                          value={edu.degree}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              education: c.education.map((x) => (x.id === edu.id ? { ...x, degree: v } : x)),
                            }))
                          }
                          placeholder="B.S. in Computer Science"
                        />
                        <FieldInput
                          label="Dates"
                          value={edu.dates}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              education: c.education.map((x) => (x.id === edu.id ? { ...x, dates: v } : x)),
                            }))
                          }
                          placeholder="2022 – 2026"
                        />
                        <FieldInput
                          label="GPA (Optional)"
                          value={edu.gpa}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              education: c.education.map((x) => (x.id === edu.id ? { ...x, gpa: v } : x)),
                            }))
                          }
                          placeholder="3.9 / 4.0"
                        />
                        <FieldInput
                          label="Location"
                          value={edu.location}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              education: c.education.map((x) => (x.id === edu.id ? { ...x, location: v } : x)),
                            }))
                          }
                          placeholder="Boston, MA"
                        />
                        <FieldInput
                          label="Coursework"
                          value={edu.coursework}
                          onChange={(v) =>
                            updateActive((c) => ({
                              ...c,
                              education: c.education.map((x) => (x.id === edu.id ? { ...x, coursework: v } : x)),
                            }))
                          }
                          placeholder="DSA, OS, DBMS, Distributed Systems"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateActive((c) => ({
                        ...c,
                        education: [
                          ...c.education,
                          { id: `edu-${uid()}`, school: '', degree: '', location: '', dates: '', gpa: '', coursework: '' },
                        ],
                      }))
                    }
                    className="btn btn-ghost w-full !py-2 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Education
                  </button>
                </div>
              </AccordionCard>

              {/* SKILLS ACCORDION */}
              <AccordionCard
                id="skills"
                title={`Skills & Tech Stack (${activeResume.skillGroups.reduce((n, g) => n + g.items.length, 0)})`}
                subtitle="Categorized pills parsed cleanly by ATS"
                icon={Code2}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="space-y-4">
                  {activeResume.skillGroups.map((grp) => (
                    <div key={grp.id} className="space-y-2 rounded-2xl border border-black/[0.08] bg-apple-bg/30 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          value={grp.category}
                          onChange={(e) =>
                            updateActive((c) => ({
                              ...c,
                              skillGroups: c.skillGroups.map((g) =>
                                g.id === grp.id ? { ...g, category: e.target.value } : g,
                              ),
                            }))
                          }
                          className="w-48 rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-bold outline-none focus:border-apple-blue"
                        />
                        {activeResume.skillGroups.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateActive((c) => ({
                                ...c,
                                skillGroups: c.skillGroups.filter((g) => g.id !== grp.id),
                              }))
                            }
                            className="text-[11px] font-semibold text-[#d70015]"
                          >
                            Remove Group
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {grp.items.map((item, sIdx) => (
                          <span
                            key={`${item}-${sIdx}`}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-apple-text shadow-2xs"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() =>
                                updateActive((c) => ({
                                  ...c,
                                  skillGroups: c.skillGroups.map((g) =>
                                    g.id === grp.id
                                      ? { ...g, items: g.items.filter((_, idx) => idx !== sIdx) }
                                      : g,
                                  ),
                                }))
                              }
                              className="text-apple-gray hover:text-[#d70015]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          value={newSkillText[grp.id] ?? ''}
                          onChange={(e) => setNewSkillText((prev) => ({ ...prev, [grp.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const raw = (newSkillText[grp.id] ?? '').trim();
                              if (!raw) return;
                              const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
                              updateActive((c) => ({
                                ...c,
                                skillGroups: c.skillGroups.map((g) =>
                                  g.id === grp.id ? { ...g, items: Array.from(new Set([...g.items, ...parts])) } : g,
                                ),
                              }));
                              setNewSkillText((prev) => ({ ...prev, [grp.id]: '' }));
                            }
                          }}
                          placeholder="Add skills (comma-separated, press Enter)..."
                          className="flex-1 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-apple-blue"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const raw = (newSkillText[grp.id] ?? '').trim();
                            if (!raw) return;
                            const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
                            updateActive((c) => ({
                              ...c,
                              skillGroups: c.skillGroups.map((g) =>
                                g.id === grp.id ? { ...g, items: Array.from(new Set([...g.items, ...parts])) } : g,
                              ),
                            }));
                            setNewSkillText((prev) => ({ ...prev, [grp.id]: '' }));
                          }}
                          className="rounded-xl bg-apple-blue px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateActive((c) => ({
                        ...c,
                        skillGroups: [...c.skillGroups, { id: `sk-${uid()}`, category: 'Cloud & Databases', items: [] }],
                      }))
                    }
                    className="btn btn-ghost w-full !py-2 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Skill Category
                  </button>
                </div>
              </AccordionCard>

              {/* CERTIFICATIONS & CUSTOM ACCORDION */}
              <AccordionCard
                id="certifications"
                title={`Certifications & Extras (${activeResume.certifications.length})`}
                subtitle="Verified certificates, hackathons & honors"
                icon={Award}
                openId={openAccordion}
                setOpenId={setOpenAccordion}
              >
                <div className="space-y-4">
                  {activeResume.certifications.map((cert) => (
                    <div key={cert.id} className="grid gap-2 rounded-2xl border border-black/[0.08] bg-apple-bg/30 p-3.5 sm:grid-cols-2">
                      <FieldInput
                        label="Certificate Name"
                        value={cert.name}
                        onChange={(v) =>
                          updateActive((c) => ({
                            ...c,
                            certifications: c.certifications.map((x) => (x.id === cert.id ? { ...x, name: v } : x)),
                          }))
                        }
                        placeholder="SnowPro Core COF-C03"
                      />
                      <FieldInput
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(v) =>
                          updateActive((c) => ({
                            ...c,
                            certifications: c.certifications.map((x) => (x.id === cert.id ? { ...x, issuer: v } : x)),
                          }))
                        }
                        placeholder="Snowflake / Tech Journal"
                      />
                      <FieldInput
                        label="Date / Year"
                        value={cert.date}
                        onChange={(v) =>
                          updateActive((c) => ({
                            ...c,
                            certifications: c.certifications.map((x) => (x.id === cert.id ? { ...x, date: v } : x)),
                          }))
                        }
                        placeholder="2026"
                      />
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <FieldInput
                            label="Credential ID"
                            value={cert.credentialId}
                            onChange={(v) =>
                              updateActive((c) => ({
                                ...c,
                                certifications: c.certifications.map((x) =>
                                  x.id === cert.id ? { ...x, credentialId: v } : x,
                                ),
                              }))
                            }
                            placeholder="TJ-XXXX"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateActive((c) => ({
                              ...c,
                              certifications: c.certifications.filter((x) => x.id !== cert.id),
                            }))
                          }
                          className="mb-1 rounded-lg p-1.5 text-[#d70015] hover:bg-[#ffe8ed]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateActive((c) => ({
                        ...c,
                        certifications: [
                          ...c.certifications,
                          { id: `ct-${uid()}`, name: '', issuer: '', date: '', credentialId: '' },
                        ],
                      }))
                    }
                    className="btn btn-ghost w-full !py-2 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Certification
                  </button>

                  {/* Custom Section (Hackathons / Open Source / Honors) */}
                  <div className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
                    <FieldInput
                      label="Custom Section Heading (Visible when toggled ON in Design)"
                      value={activeResume.customSection.title}
                      onChange={(v) =>
                        updateActive((c) => ({
                          ...c,
                          customSection: { ...c.customSection, title: v },
                        }))
                      }
                      placeholder="Achievements & Open Source"
                    />
                    {activeResume.customSection.entries.map((ce) => (
                      <div key={ce.id} className="space-y-2 rounded-2xl border border-black/[0.08] bg-apple-bg/30 p-3.5">
                        <div className="grid gap-2 sm:grid-cols-3">
                          <FieldInput
                            label="Title"
                            value={ce.title}
                            onChange={(v) =>
                              updateActive((c) => ({
                                ...c,
                                customSection: {
                                  ...c.customSection,
                                  entries: c.customSection.entries.map((x) =>
                                    x.id === ce.id ? { ...x, title: v } : x,
                                  ),
                                },
                              }))
                            }
                            placeholder="Hackathon Winner"
                          />
                          <FieldInput
                            label="Subtitle"
                            value={ce.subtitle}
                            onChange={(v) =>
                              updateActive((c) => ({
                                ...c,
                                customSection: {
                                  ...c.customSection,
                                  entries: c.customSection.entries.map((x) =>
                                    x.id === ce.id ? { ...x, subtitle: v } : x,
                                  ),
                                },
                              }))
                            }
                            placeholder="Top 5 / 200 teams"
                          />
                          <div className="flex items-end gap-2">
                            <div className="flex-1">
                              <FieldInput
                                label="Year / Date"
                                value={ce.dates}
                                onChange={(v) =>
                                  updateActive((c) => ({
                                    ...c,
                                    customSection: {
                                      ...c.customSection,
                                      entries: c.customSection.entries.map((x) =>
                                        x.id === ce.id ? { ...x, dates: v } : x,
                                      ),
                                    },
                                  }))
                                }
                                placeholder="2026"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateActive((c) => ({
                                  ...c,
                                  customSection: {
                                    ...c.customSection,
                                    entries: c.customSection.entries.filter((x) => x.id !== ce.id),
                                  },
                                }))
                              }
                              className="mb-1 rounded-lg p-1.5 text-[#d70015] hover:bg-[#ffe8ed]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          value={ce.description}
                          onChange={(e) =>
                            updateActive((c) => ({
                              ...c,
                              customSection: {
                                ...c.customSection,
                                entries: c.customSection.entries.map((x) =>
                                  x.id === ce.id ? { ...x, description: e.target.value } : x,
                                ),
                              },
                            }))
                          }
                          placeholder="Short description of award, publication, or open-source PR..."
                          className="w-full rounded-xl border border-black/10 bg-white p-2 text-xs outline-none focus:border-apple-blue"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateActive((c) => ({
                          ...c,
                          hiddenSections: c.hiddenSections.filter((s) => s !== 'custom'),
                          customSection: {
                            ...c.customSection,
                            entries: [
                              ...c.customSection.entries,
                              { id: `cus-${uid()}`, title: '', subtitle: '', dates: '', description: '' },
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-apple-blue hover:underline"
                    >
                      <Plus className="h-3 w-3" /> Add Custom Achievement / Hackathon
                    </button>
                  </div>
                </div>
              </AccordionCard>
            </div>
          )}

          {/* STUDIO TAB 3: ATS SCORE & JOB DESCRIPTION KEYWORD MATCHER */}
          {studioTab === 'ats' && (
            <div className="space-y-5 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0b0d14] to-[#1a2234] p-5 text-white">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
                    Live ATS &amp; Impact Score
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{audit.score}</span>
                    <span className="text-sm text-white/60">/ 100</span>
                  </div>
                  <p className="mt-1 text-xs text-white/75">
                    {audit.words} words · {audit.quantifiedCount}/{audit.totalBullets} quantified bullets
                  </p>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      audit.score >= 82
                        ? 'bg-[#30d158]/20 text-[#7ee787]'
                        : audit.score >= 60
                          ? 'bg-[#ff9500]/20 text-[#ffd60a]'
                          : 'bg-[#ff375f]/20 text-[#ff8fa3]'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {audit.score >= 82 ? 'Interview-Ready' : audit.score >= 60 ? 'Solid Draft' : 'Needs Impact Metrics'}
                  </span>
                </div>
              </div>

              {/* Actionable Wins & Fixes */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#86efac] bg-[#f0fdf4] p-4">
                  <p className="text-xs font-bold text-[#166534]">Passing Checks ({audit.wins.length})</p>
                  <ul className="mt-2 space-y-1.5 text-[11px] text-[#14532d]">
                    {audit.wins.map((w, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#248a3d]" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
                  <p className="text-xs font-bold text-[#92400e]">High-Leverage Improvements ({audit.fixes.length})</p>
                  {audit.fixes.length === 0 ? (
                    <p className="mt-2 text-[11px] text-[#166534]">Zero major ATS gaps detected!</p>
                  ) : (
                    <ul className="mt-2 space-y-2 text-[11px] text-[#78350f]">
                      {audit.fixes.map((f, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d97706]" />
                          <div>
                            <p className="font-semibold">{f.label}</p>
                            <p className="text-[#92400e]/80">{f.actionHint}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Job Description Keyword Matcher */}
              <div className="border-t border-black/[0.06] pt-4">
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-text">
                    <Wrench className="h-3.5 w-3.5 text-apple-blue" /> Job Description Keyword Matcher (Teal-Style, Free)
                  </label>
                  {audit.jdMatch && (
                    <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-xs font-bold text-apple-blue">
                      {audit.jdMatch.pct}% Keyword Match
                    </span>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Paste any job posting here (e.g. Google SWE, Snowflake Data Engineer, React Developer) to extract required keywords and add missing ones in 1 click..."
                  className="mt-2 w-full rounded-2xl border border-black/10 bg-apple-bg/40 p-3 text-xs outline-none focus:border-apple-blue focus:bg-white"
                />

                {audit.jdMatch && (
                  <div className="mt-3 space-y-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#248a3d]">
                        Matched in Resume ({audit.jdMatch.matched.length}):
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {audit.jdMatch.matched.map((k) => (
                          <span key={k} className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-semibold text-[#248a3d]">
                            ✓ {k}
                          </span>
                        ))}
                      </div>
                    </div>
                    {audit.jdMatch.missing.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-[#b45309]">
                          Missing Keywords (Click to add to Skills if relevant):
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {audit.jdMatch.missing.map((k) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => addMissingKeywordToSkills(k)}
                              className="rounded-full border border-[#f59e0b]/40 bg-[#fffbeb] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400e] transition hover:bg-[#fef3c7]"
                            >
                              + {k}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STUDIO TAB 4: CAPSTONE PROOF-OF-WORK BUILDER -> XYZ BULLET SYNC */}
          {studioTab === 'proof' && (
            <div className="space-y-5 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7f5] px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#008c7a]">
                    <FileText className="h-3 w-3" /> Proof-of-Work &amp; XYZ Bullet Generator
                  </span>
                  <h3 className="mt-1.5 text-lg font-bold text-apple-text">
                    Capstone Project Verifier
                  </h3>
                  <p className="text-xs text-apple-gray">
                    Turn shipped projects + benchmark numbers into recruiter-grade Google XYZ bullets and sync directly into your live PDF resume.
                  </p>
                </div>
                <Link
                  to="/projects"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3.5 py-1.5 text-xs font-bold text-apple-blue hover:bg-[#dbeafe]"
                >
                  Browse 10,000 Project Ideas →
                </Link>
              </div>

              <form onSubmit={addCapstoneProject} className="space-y-2.5 rounded-2xl border border-black/[0.08] bg-apple-bg/45 p-4">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <FieldInput label="Project Name" value={capName} onChange={setCapName} placeholder="Distributed Rate Limiter" />
                  <FieldInput label="Tech Stack" value={capStack} onChange={setCapStack} placeholder="Go, Redis, Docker, Prometheus" />
                  <FieldInput label="GitHub / Live Demo URL" value={capRepo} onChange={setCapRepo} placeholder="https://github.com/user/limiter" />
                  <FieldInput label="Problem Solved (X)" value={capProblem} onChange={setCapProblem} placeholder="burst traffic spikes on public APIs" />
                  <FieldInput label="Quantified Benchmark (Y)" value={capMetric} onChange={setCapMetric} placeholder="18k RPS at <3.2ms p99 latency" />
                  <FieldInput label="Engineering Approach (Z)" value={capMethod} onChange={setCapMethod} placeholder="atomic Redis Lua token-bucket scripts" />
                </div>
                <button type="submit" className="btn btn-primary w-full !py-2 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Save Capstone &amp; Track Readiness
                </button>
              </form>

              {capstones.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-black/15 p-6 text-center text-xs text-apple-gray">
                  Add a project above to track README, Architecture Diagram, Benchmarks, and Automated Tests before pushing to your Resume.
                </p>
              ) : (
                <div className="space-y-3">
                  {capstones.map((cap) => {
                    const checkCount = Object.values(cap.checks).filter(Boolean).length;
                    return (
                      <div key={cap.id} className="rounded-2xl border border-black/[0.08] bg-apple-bg/35 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-apple-text">{cap.name}</h4>
                            <p className="text-[11px] font-semibold text-apple-blue">{cap.stack}</p>
                          </div>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#248a3d] ring-1 ring-black/[0.06]">
                            {checkCount}/4 Proof Checks
                          </span>
                        </div>
                        <p className="mt-2 rounded-xl bg-white p-2.5 text-xs text-apple-text">
                          <strong>XYZ Preview:</strong> Engineered {cap.name} solving {cap.problemSolved}, achieving{' '}
                          {cap.metricResult} by implementing {cap.architectureMethod}.
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-3 text-[11px]">
                          {([
                            ['readme', 'README'],
                            ['diagram', 'Architecture Diagram'],
                            ['benchmarks', 'Benchmarks'],
                            ['tests', 'Tests'],
                          ] as const).map(([k, lbl]) => (
                            <label key={k} className="inline-flex cursor-pointer items-center gap-1 font-semibold text-apple-text">
                              <input
                                type="checkbox"
                                checked={cap.checks[k]}
                                onChange={() => toggleCapstoneCheck(cap.id, k)}
                                className="h-3.5 w-3.5 accent-apple-blue"
                              />
                              {lbl}
                            </label>
                          ))}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5">
                          <button
                            type="button"
                            onClick={() => pushCapstoneToResume(cap)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-apple-blue px-3 py-1.5 text-xs font-bold text-white hover:bg-apple-bluehover"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" /> Push to Resume PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = capstones.filter((x) => x.id !== cap.id);
                              setCapstones(next);
                              saveCapstones(next, user?.id);
                            }}
                            className="text-xs font-semibold text-[#d70015] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: LIVE SCALED PAPER PREVIEW */}
        <div className={`space-y-3 lg:sticky lg:top-20 lg:col-span-6 ${mobileView === 'edit' ? 'hidden lg:block' : 'block'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.07] bg-white px-4 py-2.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs">
              <span className="h-2.5 w-2.5 rounded-full bg-[#30d158]" />
              <span className="font-semibold text-apple-text">Live Print Preview</span>
              <span className="rounded-full bg-apple-bg px-2 py-0.5 text-[10px] font-semibold text-apple-gray">
                {activeResume.paperSize.toUpperCase()}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.08).toFixed(2))))}
                className="rounded-lg p-1.5 text-apple-gray hover:bg-apple-bg hover:text-apple-text"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="w-11 text-center font-mono text-[11px] font-semibold text-apple-text">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1, Number((z + 0.08).toFixed(2))))}
                className="rounded-lg p-1.5 text-apple-gray hover:bg-apple-bg hover:text-apple-text"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="ml-2 inline-flex items-center gap-1 rounded-full bg-apple-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-apple-bluehover"
              >
                <Printer className="h-3 w-3" /> Save PDF
              </button>
            </div>
          </div>

          {/* Scaled Paper Viewport */}
          <div className="overflow-auto rounded-3xl border border-black/[0.08] bg-[#e5e7eb]/75 p-4 shadow-inner sm:p-6">
            <div
              className="mx-auto shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)]"
              style={{
                width: `${paperPxWidth * zoom}px`,
                minHeight: `${paperPxMinHeight * zoom}px`,
                overflow: 'hidden',
                backgroundColor: '#ffffff',
                borderRadius: '4px',
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  width: `${paperPxWidth}px`,
                }}
              >
                <ResumePaper resume={activeResume} />
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] text-apple-gray">
            Tip: Click <strong>Save PDF</strong> above and choose <strong>Destination → Save as PDF</strong> (keep <em>Background graphics</em> enabled for colored templates) for selectable, ATS-parseable vector PDF output.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
 * SMALL REUSABLE UI HELPERS
 * ========================================================================== */
function AccordionCard({
  id,
  title,
  subtitle,
  icon: Icon,
  openId,
  setOpenId,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof User;
  openId: string;
  setOpenId: (id: string) => void;
  children: React.ReactNode;
}) {
  const isOpen = openId === id;
  return (
    <div className="overflow-hidden rounded-3xl border border-black/[0.07] bg-white shadow-2xs">
      <button
        type="button"
        onClick={() => setOpenId(isOpen ? '' : id)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-apple-bg/40"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${isOpen ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-blue'}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-apple-text">{title}</p>
            <p className="truncate text-[11px] text-apple-gray">{subtitle}</p>
          </div>
        </div>
        {isOpen ? <ChevronUp className="h-4 w-4 shrink-0 text-apple-gray" /> : <ChevronDown className="h-4 w-4 shrink-0 text-apple-gray" />}
      </button>
      {isOpen && <div className="border-t border-black/[0.05] p-5">{children}</div>}
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-[11px] font-semibold text-apple-gray">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs text-apple-text outline-none focus:border-apple-blue"
      />
    </div>
  );
}
