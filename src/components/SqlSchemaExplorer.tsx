import { useMemo, useState } from 'react';
import { Database, KeyRound, Link2 } from 'lucide-react';
import type { SqlTable } from '../lib/sqlRunner';

interface InferredJoin {
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
}

export default function SqlSchemaExplorer({ tables }: { tables: SqlTable[] }) {
  const [selectedTable, setSelectedTable] = useState<string>(tables[0]?.name ?? '');

  const joins = useMemo<InferredJoin[]>(() => {
    const out: InferredJoin[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < tables.length; i++) {
      for (let j = i + 1; j < tables.length; j++) {
        const a = tables[i];
        const b = tables[j];
        for (const ca of a.columns) {
          for (const cb of b.columns) {
            const matchName =
              ca.name.toLowerCase() === cb.name.toLowerCase() &&
              (ca.name.toLowerCase().includes('id') || ca.name.toLowerCase().includes('key'));
            if (matchName) {
              const key = `${a.name}.${ca.name}->${b.name}.${cb.name}`;
              if (!seen.has(key)) {
                seen.add(key);
                out.push({
                  fromTable: a.name,
                  fromCol: ca.name,
                  toTable: b.name,
                  toCol: cb.name,
                });
              }
            }
          }
        }
      }
    }
    return out;
  }, [tables]);

  if (!tables || tables.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[#008c7a]/25 bg-gradient-to-br from-[#ecfdf5]/60 via-white to-[#f0f9ff]/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#008c7a]">
          <Database className="h-3.5 w-3.5" /> Interactive ER Schema Explorer ({tables.length} Tables)
        </span>
        {joins.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-apple-blue shadow-2xs">
            <Link2 className="h-3 w-3" /> {joins.length} Join Key(s) Detected
          </span>
        )}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {tables.map((t) => {
          const isSelected = selectedTable === t.name;
          return (
            <div
              key={t.name}
              onClick={() => setSelectedTable(t.name)}
              className={`cursor-pointer overflow-hidden rounded-xl border transition ${
                isSelected
                  ? 'border-[#008c7a] bg-white shadow-sm ring-2 ring-[#008c7a]/15'
                  : 'border-black/[0.08] bg-white/85 hover:border-[#008c7a]/50'
              }`}
            >
              <div className="flex items-center justify-between bg-[#141724] px-3 py-2 text-xs text-white">
                <span className="font-mono font-bold text-[#7ee787]">{t.name}</span>
                <span className="text-[10px] text-white/60">{t.rows.length} sample rows</span>
              </div>
              <div className="divide-y divide-black/[0.04] px-3 py-1.5 text-[11px]">
                {t.columns.map((col, idx) => {
                  const isPk = idx === 0 && /id|key/i.test(col.name);
                  const isFk =
                    !isPk &&
                    joins.some(
                      (j) =>
                        (j.fromTable === t.name && j.fromCol === col.name) ||
                        (j.toTable === t.name && j.toCol === col.name),
                    );
                  return (
                    <div key={col.name} className="flex items-center justify-between py-1">
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-apple-text">
                        {isPk && <KeyRound className="h-2.5 w-2.5 text-[#d97706]" />}
                        {isFk && <Link2 className="h-2.5 w-2.5 text-apple-blue" />}
                        {col.name}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-apple-gray">{col.type}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {joins.length > 0 && (
        <div className="mt-3 rounded-xl bg-white px-3 py-2 text-[11px] text-apple-gray shadow-2xs">
          <strong className="text-apple-text">Suggested JOIN Path: </strong>
          {joins.map((j, idx) => (
            <span key={idx} className="mr-2 font-mono text-apple-blue">
              {j.fromTable}.{j.fromCol} = {j.toTable}.{j.toCol}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
