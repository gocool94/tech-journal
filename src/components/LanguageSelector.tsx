import { Code2, Database } from 'lucide-react';

export type CodeLang = 'py' | 'js' | 'rs' | 'java';
export type AnyIdeLang = CodeLang | 'sql';

export const LANG_LABELS: Record<AnyIdeLang, string> = {
  py: 'Python 3',
  js: 'JavaScript',
  rs: 'Rust',
  java: 'Java',
  sql: 'DuckDB SQL',
};

interface LanguageSelectorProps {
  value: AnyIdeLang;
  options: readonly AnyIdeLang[];
  onChange: (lang: CodeLang) => void;
  compact?: boolean;
}

/**
 * Shared dropdown selector displaying only the languages supported by the current problem/lesson.
 */
export default function LanguageSelector({
  value,
  options,
  onChange,
  compact = false,
}: LanguageSelectorProps) {
  if (options.length === 1 && options[0] === 'sql') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#e6f7f5] px-2.5 py-1 text-xs font-semibold text-[#008c7a]">
        <Database className="h-3.5 w-3.5" />
        DuckDB SQL
      </span>
    );
  }

  return (
    <label className="inline-flex items-center gap-1.5">
      <Code2 className="h-3.5 w-3.5 text-[#2cbb5d]" />
      <select
        aria-label="Programming language"
        value={value}
        onChange={(e) => onChange(e.target.value as CodeLang)}
        className={`rounded-xl border border-black/[0.08] bg-white font-semibold text-apple-text shadow-xs transition hover:border-apple-blue/40 focus:border-apple-blue focus:outline-none ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {LANG_LABELS[opt]}
          </option>
        ))}
      </select>
    </label>
  );
}
