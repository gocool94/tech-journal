import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Code2,
  HelpCircle,
  MessageSquare,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  MOCK_TRACK_META,
  buildMockInterviewDeck,
  evaluateMockAnswer,
  type MockAnswerFeedback,
  type MockInterviewSessionRecord,
  type MockInterviewTrack,
  type MockQuestionItem,
} from '../data/interviewSchedule';
import type { ResumeData } from '../data/resumeBuilder';

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

interface CompletedAnswerEntry {
  question: MockQuestionItem;
  answer: string;
  codeNotes: string;
  elapsedSec: number;
  feedback: MockAnswerFeedback;
}

export default function LiveMockInterview({
  resume,
  companyName = 'Top Tech',
  pastSessions = [],
  onCompleteSession,
}: {
  resume: ResumeData;
  companyName?: string;
  pastSessions?: MockInterviewSessionRecord[];
  onCompleteSession: (record: MockInterviewSessionRecord) => void;
}) {
  const [phase, setPhase] = useState<'lobby' | 'active' | 'debrief'>('lobby');
  const [track, setTrack] = useState<MockInterviewTrack>('mixed');
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  // Active room state
  const [deck, setDeck] = useState<MockQuestionItem[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [codeNotes, setCodeNotes] = useState('');
  const [showCodePad, setShowCodePad] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [qElapsed, setQElapsed] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [currentFeedback, setCurrentFeedback] = useState<MockAnswerFeedback | null>(null);
  const [transcript, setTranscript] = useState<CompletedAnswerEntry[]>([]);

  // Voice Dictation state
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const [listening, setListening] = useState(false);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);

  const currentQ = deck[qIdx];
  const meta = MOCK_TRACK_META[track];

  // Stop speech/mic cleanly on unmount or exit
  const stopAudioAndMic = () => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recRef.current) {
        recRef.current.stop();
        recRef.current = null;
      }
    } catch {
      // ignore cleanup errors
    }
    setListening(false);
  };

  useEffect(() => () => stopAudioAndMic(), []);

  // Active timers
  useEffect(() => {
    if (phase !== 'active' || currentFeedback) return;
    const id = window.setInterval(() => {
      setQElapsed((s) => s + 1);
      setTotalElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, currentFeedback]);

  const speakPrompt = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore TTS errors
    }
  };

  const startMockSession = (chosenTrack: MockInterviewTrack = track) => {
    stopAudioAndMic();
    const generated = buildMockInterviewDeck(chosenTrack, resume, companyName);
    setTrack(chosenTrack);
    setDeck(generated);
    setQIdx(0);
    setAnswerText('');
    setCodeNotes('');
    setShowCodePad(Boolean(generated[0]?.allowCodePad));
    setShowHint(false);
    setQElapsed(0);
    setTotalElapsed(0);
    setCurrentFeedback(null);
    setTranscript([]);
    setPhase('active');
    if (generated[0]) speakPrompt(generated[0].prompt);
  };

  const toggleDictation = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (ev) => {
        const lastIdx = ev.results.length - 1;
        const piece = ev.results[lastIdx]?.[0]?.transcript?.trim();
        if (piece) {
          setAnswerText((prev) => (prev ? `${prev} ${piece}` : piece));
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const handleEvaluateAnswer = () => {
    if (!currentQ) return;
    stopAudioAndMic();
    const combinedForEval = [answerText.trim(), codeNotes.trim()].filter(Boolean).join('\n');
    const fb = evaluateMockAnswer(currentQ, combinedForEval, qElapsed);
    setCurrentFeedback(fb);
    speakPrompt(fb.interviewerFollowUp);
  };

  const handleAdvanceQuestion = () => {
    if (!currentQ) return;
    const fb =
      currentFeedback ??
      evaluateMockAnswer(currentQ, [answerText.trim(), codeNotes.trim()].filter(Boolean).join('\n'), qElapsed);

    const updatedTranscript = [
      ...transcript,
      {
        question: currentQ,
        answer: answerText.trim() || '(Skipped / brief response)',
        codeNotes: codeNotes.trim(),
        elapsedSec: qElapsed,
        feedback: fb,
      },
    ];
    setTranscript(updatedTranscript);

    if (qIdx + 1 < deck.length) {
      const nextIdx = qIdx + 1;
      const nextQ = deck[nextIdx];
      setQIdx(nextIdx);
      setAnswerText('');
      setCodeNotes('');
      setShowCodePad(Boolean(nextQ?.allowCodePad));
      setShowHint(false);
      setQElapsed(0);
      setCurrentFeedback(null);
      if (nextQ) speakPrompt(nextQ.prompt);
    } else {
      stopAudioAndMic();
      const avgScore = Math.round(
        updatedTranscript.reduce((sum, item) => sum + item.feedback.overall, 0) /
          Math.max(1, updatedTranscript.length),
      );
      onCompleteSession({
        id: `mock-${Date.now().toString(36)}`,
        track,
        companyName,
        overallScore: avgScore,
        questionCount: updatedTranscript.length,
        durationSec: totalElapsed,
        completedAt: new Date().toISOString(),
      });
      setPhase('debrief');
    }
  };

  const insertStarterTag = (tag: string) => {
    setAnswerText((prev) => `${prev ? `${prev}\n` : ''}${tag} `);
  };

  /* ========================================================================
   * VIEW 1: MOCK INTERVIEW LOBBY
   * ======================================================================== */
  if (phase === 'lobby') {
    return (
      <div className="space-y-5 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed] to-apple-blue text-white shadow-sm">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#6d28d9]">
                  Simulated Interview Room
                </span>
                <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[10.5px] font-bold text-[#248a3d]">
                  Timed · Dynamic Follow-Ups · Instant Rubric
                </span>
              </div>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                Practice a Realistic {companyName} Mock Interview
              </h3>
              <p className="mt-0.5 text-xs text-apple-gray">
                Answer timed prompts by typing or voice dictation, receive live STAR/metric scoring &amp; realistic interviewer follow-ups, and raise your Confidence Score.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              voiceEnabled
                ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue'
                : 'border-black/10 bg-apple-bg/50 text-apple-gray hover:text-apple-text'
            }`}
          >
            {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {voiceEnabled ? 'Interviewer Voice On' : 'Interviewer Voice Muted'}
          </button>
        </div>

        {/* 4 Track Selector Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(MOCK_TRACK_META) as MockInterviewTrack[]).map((tKey) => {
            const tm = MOCK_TRACK_META[tKey];
            const active = track === tKey;
            return (
              <button
                key={tKey}
                type="button"
                onClick={() => setTrack(tKey)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                    : 'border-black/[0.08] bg-apple-bg/35 hover:bg-apple-bg/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-apple-blue">~{tm.estMinutes}m Round</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-apple-gray shadow-2xs">
                      {tm.interviewerName.split(' ')[0]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-apple-text">{tm.title}</p>
                  <p className="mt-1 text-[11px] leading-snug text-apple-gray">{tm.subtitle}</p>
                </div>
                <p className="mt-3 text-[10.5px] font-semibold text-apple-gray">{tm.interviewerRole}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-4">
          <div className="text-xs text-apple-gray">
            <strong>Interviewer:</strong> {meta.interviewerName} ({meta.interviewerRole}) · Tailored to{' '}
            <strong>{resume.basics.fullName || 'Your Resume'}</strong>
          </div>
          <button
            type="button"
            onClick={() => startMockSession(track)}
            className="btn btn-primary !py-2.5 text-xs shadow-sm"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Start Live Mock Interview
          </button>
        </div>

        {/* Past Mock Sessions Strip */}
        {pastSessions.length > 0 && (
          <div className="rounded-2xl bg-apple-bg/50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
              Recent Mock Interview Scores ({pastSessions.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {pastSessions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white px-3 py-1.5 text-xs shadow-2xs"
                >
                  <Award className="h-3.5 w-3.5 text-[#248a3d]" />
                  <span className="font-semibold text-apple-text">{MOCK_TRACK_META[s.track]?.title.split(' ')[0] ?? s.track}</span>
                  <span className="font-mono font-bold text-apple-blue">{s.overallScore}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ========================================================================
   * VIEW 2: END-OF-SESSION DEBRIEF SCORECARD
   * ======================================================================== */
  if (phase === 'debrief') {
    const avgOverall = Math.round(
      transcript.reduce((sum, x) => sum + x.feedback.overall, 0) / Math.max(1, transcript.length),
    );
    const avgClarity = Math.round(
      transcript.reduce((sum, x) => sum + x.feedback.clarityScore, 0) / Math.max(1, transcript.length),
    );
    const avgMetrics = Math.round(
      transcript.reduce((sum, x) => sum + x.feedback.metricsScore, 0) / Math.max(1, transcript.length),
    );
    const avgDepth = Math.round(
      transcript.reduce((sum, x) => sum + x.feedback.depthScore, 0) / Math.max(1, transcript.length),
    );

    return (
      <div className="space-y-5 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm sm:p-8">
        <div className="holo-dark-panel rounded-3xl p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158]/20 px-3 py-1 text-[11px] font-bold text-[#7ee787]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Mock Interview Completed · Saved to Profile
              </span>
              <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">
                {meta.title} Debrief ({companyName})
              </h3>
              <p className="mt-1 text-xs text-white/75">
                {transcript.length} rounds answered in {Math.floor(totalElapsed / 60)}m {totalElapsed % 60}s.
              </p>
            </div>
            <div className="rounded-3xl bg-white/10 px-6 py-4 text-center backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/65">Mock Score</p>
              <p className="mt-1 text-4xl font-bold text-[#7ee787]">{avgOverall}%</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/15 pt-4 text-xs">
            <div>
              <p className="text-white/60">Structure &amp; Clarity</p>
              <p className="mt-0.5 font-mono text-lg font-bold">{avgClarity}%</p>
            </div>
            <div>
              <p className="text-white/60">Quantified Metrics</p>
              <p className="mt-0.5 font-mono text-lg font-bold">{avgMetrics}%</p>
            </div>
            <div>
              <p className="text-white/60">Technical Depth</p>
              <p className="mt-0.5 font-mono text-lg font-bold">{avgDepth}%</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {transcript.map((item, i) => (
            <div key={item.question.id} className="rounded-2xl border border-black/[0.08] bg-apple-bg/35 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-apple-blue">
                  Q{i + 1}: {item.question.roundLabel}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-apple-text">
                  Score: {item.feedback.overall}% · {item.elapsedSec}s
                </span>
              </div>
              <p className="text-sm font-semibold text-apple-text">{item.question.prompt}</p>
              <p className="rounded-xl bg-white p-3 text-xs text-apple-gray">
                <strong>Your Answer:</strong> {item.answer}
              </p>
              <p className="text-xs text-[#248a3d]">
                <strong>Follow-up / Note:</strong> {item.feedback.interviewerFollowUp}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPhase('lobby')}
            className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
          >
            Back to Mock Lobby
          </button>
          <button
            type="button"
            onClick={() => startMockSession(track)}
            className="btn btn-primary !py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retry Round
          </button>
        </div>
      </div>
    );
  }

  /* ========================================================================
   * VIEW 3: ACTIVE INTERVIEW ROOM
   * ======================================================================== */
  const timeLeft = Math.max(0, (currentQ?.targetSeconds ?? 180) - qElapsed);
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5 rounded-[2rem] border border-apple-blue/25 bg-white p-5 shadow-md sm:p-7">
      {/* Room Header HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#141724] text-xs font-bold text-[#56ccf2]">
            {meta.interviewerName
              .split(' ')
              .map((w) => w[0])
              .join('')}
          </div>
          <div>
            <p className="text-xs font-bold text-apple-blue">{currentQ?.roundLabel}</p>
            <p className="text-xs text-apple-gray">
              {meta.interviewerName} · {meta.interviewerRole} ({companyName})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className="rounded-full bg-apple-bg p-2 text-apple-text hover:bg-[#e5e5ea]"
            title={voiceEnabled ? 'Mute voice' : 'Speak questions aloud'}
          >
            {voiceEnabled ? <Volume2 className="h-3.5 w-3.5 text-apple-blue" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
              timeLeft <= 30 ? 'bg-[#ffe8ed] text-[#d91b42]' : 'bg-apple-bg text-apple-text'
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> {mm}:{ss} target
          </span>
          <button
            type="button"
            onClick={() => {
              stopAudioAndMic();
              setPhase('lobby');
            }}
            className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold text-apple-gray hover:text-[#d70015]"
          >
            Exit Room
          </button>
        </div>
      </div>

      {/* Interviewer Question Card */}
      {currentQ && (
        <div className="rounded-3xl bg-[#0e121e] p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
              <Sparkles className="h-3.5 w-3.5" /> Interviewer Question {qIdx + 1} of {deck.length}
            </span>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85 hover:bg-white/20"
            >
              <HelpCircle className="h-3 w-3 text-[#ffd60a]" />
              {showHint ? 'Hide Coach Hint' : 'Coach Hint'}
            </button>
          </div>
          <p className="mt-3 text-base font-semibold leading-relaxed text-white sm:text-lg">
            “{currentQ.prompt}”
          </p>
          {showHint && (
            <div className="mt-3 rounded-2xl border border-[#ffd60a]/30 bg-[#ffd60a]/10 p-3 text-xs text-[#fef3c7]">
              <strong>What interviewer is listening for:</strong> {currentQ.contextHint}
            </div>
          )}
        </div>
      )}

      {/* Candidate Workspace (Voice + Text + Optional Code/Design Scratchpad) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-apple-gray">Quick STAR tags:</span>
            {['Situation:', 'Task:', 'Action:', 'Result:'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => insertStarterTag(tag)}
                className="rounded-full bg-apple-bg px-2.5 py-1 text-[11px] font-semibold text-apple-text hover:bg-[#e5e5ea]"
              >
                + {tag.replace(':', '')}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {currentQ?.allowCodePad && (
              <button
                type="button"
                onClick={() => setShowCodePad((s) => !s)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  showCodePad ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-text'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                {showCodePad ? 'Hide Code Pad' : 'Code / Diagram Pad'}
              </button>
            )}
            {speechSupported && (
              <button
                type="button"
                onClick={toggleDictation}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  listening
                    ? 'bg-[#ffe8ed] text-[#d91b42]'
                    : 'bg-[#e8f1fd] text-apple-blue hover:bg-[#d8e8fc]'
                }`}
              >
                {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {listening ? 'Stop Mic' : 'Speak Answer'}
              </button>
            )}
          </div>
        </div>

        <div className={`grid gap-3 ${showCodePad ? 'lg:grid-cols-12' : ''}`}>
          <div className={showCodePad ? 'lg:col-span-7' : ''}>
            <textarea
              rows={5}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Explain your answer aloud or type cleanly (cover Context, Architecture/Action, Trade-offs & Measurable Numbers)..."
              className="w-full rounded-2xl border border-black/10 bg-apple-bg/35 p-4 text-xs leading-relaxed text-apple-text outline-none focus:border-apple-blue focus:bg-white sm:text-sm"
            />
          </div>
          {showCodePad && (
            <div className="lg:col-span-5">
              <textarea
                rows={5}
                value={codeNotes}
                onChange={(e) => setCodeNotes(e.target.value)}
                placeholder={'// Pseudocode, SQL, Complexity or HLD ASCII flow...\n// Time: O(N), Space: O(N)'}
                className="h-full w-full rounded-2xl border border-black/15 bg-[#0f1320] p-4 font-mono text-xs text-[#e2e8f0] outline-none focus:border-apple-blue"
              />
            </div>
          )}
        </div>
      </div>

      {/* Live Rubric Evaluation + Dynamic Interviewer Follow-Up */}
      {currentFeedback && (
        <div className="space-y-4 rounded-3xl border border-[#86efac] bg-[#f0fdf4] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                Live Answer Scorecard
              </span>
              <p className="text-lg font-bold text-[#14532d]">Score: {currentFeedback.overall} / 100</p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-mono font-semibold">
              <span className="rounded-full bg-white px-2.5 py-1 text-apple-text">Clarity {currentFeedback.clarityScore}%</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-apple-text">Metrics {currentFeedback.metricsScore}%</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-apple-text">Depth {currentFeedback.depthScore}%</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-apple-text">Pacing {currentFeedback.pacingScore}%</span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-2xl bg-white p-3.5">
              <p className="font-bold text-[#248a3d]">What Landed Well</p>
              <ul className="mt-1 space-y-1 text-apple-text">
                {currentFeedback.strengths.length > 0 ? (
                  currentFeedback.strengths.map((s, idx) => <li key={idx}>✓ {s}</li>)
                ) : (
                  <li>✓ Willingness to tackle the prompt cleanly</li>
                )}
              </ul>
            </div>
            <div className="rounded-2xl bg-white p-3.5">
              <p className="font-bold text-[#b45309]">Level Up Before Moving On</p>
              <ul className="mt-1 space-y-1 text-apple-text">
                {currentFeedback.improvements.length > 0 ? (
                  currentFeedback.improvements.map((im, idx) => <li key={idx}>• {im}</li>)
                ) : (
                  <li>✓ Nailed structure, depth, and quantitative impact!</li>
                )}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-apple-blue/25 bg-[#f0f7ff] p-3.5 text-xs">
            <p className="font-bold text-apple-blue">
              {meta.interviewerName}&apos;s Follow-Up Question:
            </p>
            <p className="mt-1 text-sm font-medium text-apple-text">
              “{currentFeedback.interviewerFollowUp}”
            </p>
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-4">
        <span className="text-xs text-apple-gray">
          {answerText.trim() ? answerText.trim().split(/\s+/).length : 0} words drafted
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleEvaluateAnswer}
            className="rounded-full border border-apple-blue bg-[#f0f7ff] px-4 py-2 text-xs font-semibold text-apple-blue hover:bg-[#e1effe]"
          >
            {currentFeedback ? 'Re-Score Edited Answer' : 'Evaluate My Answer'}
          </button>
          <button
            type="button"
            onClick={handleAdvanceQuestion}
            className="btn btn-primary !py-2 text-xs"
          >
            {qIdx + 1 < deck.length ? 'Next Question' : 'Finish & View Debrief'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
