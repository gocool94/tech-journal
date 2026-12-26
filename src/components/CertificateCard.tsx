import { Award, CheckCircle2, Printer, ShieldCheck, X } from 'lucide-react';

export function buildVerificationCode(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `TJ-${(h >>> 0).toString(36).toUpperCase().padStart(7, '0')}`;
}

export default function CertificateCardModal({
  open,
  onClose,
  candidateName,
  title,
  subtitle,
  scoreText,
  integrityLabel,
  issuedDate,
}: {
  open: boolean;
  onClose: () => void;
  candidateName: string;
  title: string;
  subtitle: string;
  scoreText: string;
  integrityLabel: string;
  issuedDate: string;
}) {
  if (!open) return null;
  const code = buildVerificationCode(`${candidateName}|${title}|${scoreText}|${issuedDate}`);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-2xl"
      >
        <div className="no-print flex items-center justify-between border-b border-black/[0.06] px-6 py-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#248a3d]">
            <ShieldCheck className="h-4 w-4" /> Verified Tech Journal Credential
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white hover:bg-apple-bluehover"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Artwork */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0b0d14] via-[#121728] to-[#0b1020] p-8 text-white sm:p-11">
          <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-apple-blue/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#30d158]/20 blur-3xl" />

          <div className="relative rounded-3xl border border-white/15 bg-white/[0.04] p-7 backdrop-blur sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Award className="h-6 w-6 text-[#56ccf2]" />
                <span className="text-sm font-bold tracking-wider text-white">TECH JOURNAL</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158]/20 px-3 py-1 text-[11px] font-bold text-[#7ee787]">
                <CheckCircle2 className="h-3.5 w-3.5" /> {integrityLabel}
              </span>
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-widest text-[#56ccf2]">
              Certificate of Mastery
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{candidateName}</h2>
            <p className="mt-3 text-sm text-white/75">has successfully completed &amp; passed</p>
            <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">{title}</h3>
            <p className="mt-1 text-xs text-white/65">{subtitle}</p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-xs">
              <div>
                <p className="text-white/55">Verified Score</p>
                <p className="mt-0.5 font-mono font-bold text-[#7ee787]">{scoreText}</p>
              </div>
              <div>
                <p className="text-white/55">Issued On</p>
                <p className="mt-0.5 font-semibold text-white">{issuedDate}</p>
              </div>
              <div>
                <p className="text-white/55">Credential ID</p>
                <p className="mt-0.5 font-mono font-bold text-[#56ccf2]">{code}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
