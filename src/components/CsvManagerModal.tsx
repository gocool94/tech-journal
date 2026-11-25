import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { csvStore, exportTopicsToCsv, useCourses } from '../lib/videosCsv';
import { ease } from './motion';

export const openCsvManager = () => window.dispatchEvent(new Event('tj:open-csv-manager'));

export default function CsvManagerModal() {
  const [open, setOpen] = useState(false);
  const { topics, csvRowCount, hasCustomOverride, rawCsv } = useCourses();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = () => {
      setText(rawCsv);
      setStatus(null);
      setOpen(true);
    };
    window.addEventListener('tj:open-csv-manager', handler);
    return () => window.removeEventListener('tj:open-csv-manager', handler);
  }, [rawCsv]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setText(content);
      const count = csvStore.uploadCsv(content);
      setStatus(`Loaded ${count} video lessons from "${file.name}". All videos are now playable in-page!`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleApplyText = () => {
    const count = csvStore.uploadCsv(text);
    if (count > 0) {
      setStatus(`Applied ${count} video lessons from CSV. Every lesson is playable directly inside the site.`);
    } else {
      setStatus('Could not parse rows. Make sure your CSV has header columns: topic_slug,lesson_number,lesson_title,duration,video_url,summary');
    }
  };

  const handleDownloadCsv = () => {
    const csvContent = text.trim() || exportTopicsToCsv(topics);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'videos.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    csvStore.resetToPublicCsv();
    setStatus('Reset to default public/videos.csv file.');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-apple-line px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-apple-blue/10 text-apple-blue">
                  <FileSpreadsheet className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-apple-text">
                    Videos CSV Manager (`public/videos.csv`)
                  </h2>
                  <p className="text-xs text-apple-gray">
                    Upload a CSV file or paste video links—every video plays embedded directly inside the lesson page.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-apple-gray hover:bg-apple-bg hover:text-apple-text"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-apple-bg p-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-primary !px-4 !py-2 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload .CSV File
                  </button>
                  <button
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-apple-text shadow-sm transition hover:bg-[#ececf0]"
                  >
                    <Download className="h-3.5 w-3.5" /> Download videos.csv
                  </button>
                  {hasCustomOverride && (
                    <button
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-apple-gray shadow-sm transition hover:text-apple-text"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reset to public/videos.csv
                    </button>
                  )}
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#248a3d]">
                  <Video className="h-4 w-4" />
                  {csvRowCount} playable video lessons active
                </span>
              </div>

              {status && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#e8f5e9] px-4 py-3 text-xs font-semibold text-[#248a3d]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{status}</span>
                </div>
              )}

              {/* CSV Format Guide */}
              <div className="rounded-2xl border border-apple-line/70 p-4 text-xs text-apple-gray">
                <p className="font-semibold text-apple-text">Supported CSV Columns &amp; Video Formats:</p>
                <p className="mt-1">
                  Columns: <code className="text-apple-blue">topic_slug,lesson_number,lesson_title,duration,video_url,summary</code>
                </p>
                <p className="mt-1">
                  Supported <code className="text-apple-blue">video_url</code> formats: standard YouTube links (
                  <code>https://www.youtube.com/watch?v=...</code>), short links (<code>https://youtu.be/...</code>),
                  playlists, Google Drive video links, Vimeo, Loom, or direct <code>.mp4</code> URLs. All play inside the lesson page without leaving the website.
                </p>
              </div>

              {/* Live CSV Editor */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                    Edit CSV Directly or Paste Rows
                  </label>
                  <button
                    onClick={handleApplyText}
                    className="rounded-full bg-apple-text px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-apple-blue"
                  >
                    Save &amp; Apply CSV Changes
                  </button>
                </div>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={12}
                  spellCheck={false}
                  className="w-full rounded-2xl border border-apple-line bg-apple-bg/50 p-4 font-mono text-xs leading-5 text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
