"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/utils/cn";

const classes = [9, 10, 11, 12];
const subjects = [
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "English",
  "Computer Science",
  "Urdu",
  "Pakistan Studies",
] as const;
const counts = [5, 10, 15, 20];

function normalizeMathText(value: string) {
  return value
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$\n]+)\$/g, "$1")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\sqrt\s*\(([^)]+)\)/g, "√($1)")
    .replace(/\^\{([^{}]+)\}/g, "^($1)")
    .replace(/\\pi\b/g, "π")
    .replace(/\\times\b/g, "×")
    .replace(/\\div\b/g, "÷")
    .replace(/\\pm\b/g, "±")
    .replace(/\\le\b/g, "≤")
    .replace(/\\ge\b/g, "≥")
    .replace(/\\neq\b/g, "≠")
    .replace(/\\cdot\b/g, "·")
    .replace(/\\\\/g, "")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/\{([^{}]+)\}/g, "$1")
    .trim();
}

interface PublicQuestion {
  id: string;
  prompt: string;
  options: string[];
  explanation?: string;
  type: "mcq" | "true-false";
}

interface ReviewItem extends PublicQuestion {
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
}

interface Result {
  score: number;
  total: number;
  percentage: number;
  review: ReviewItem[];
}

export function QuizGenerator({ userId }: { userId: string }) {
  const [classLevel, setClassLevel] = useState(10);
  const [subject, setSubject] = useState<(typeof subjects)[number]>("Physics");
  const [chapter, setChapter] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(10);
  const [questionType, setQuestionType] = useState("mixed");
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const submitRef = useRef(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!timerEnabled || questions.length === 0 || result) return;
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [questions.length, result, secondsLeft, timerEnabled]);

  useEffect(() => {
    if (questions.length === 0 || result) return;
    function preventLoss(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", preventLoss);
    return () => window.removeEventListener("beforeunload", preventLoss);
  }, [questions.length, result]);

  async function generateQuiz() {
    if (chapter.trim().length < 2) {
      setError("Please enter a chapter or topic.");
      return;
    }

    setIsGenerating(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/quiz-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          classLevel,
          subject,
          chapter: chapter.trim(),
          difficulty,
          questionCount,
          questionType,
        }),
      });
      const data = (await response.json()) as {
        questions?: PublicQuestion[];
        error?: string;
      };
      if (!response.ok || !data.questions) {
        throw new Error(data.error || "The quiz could not be generated.");
      }
      setQuestions(
        data.questions.map((question) => ({
          ...question,
          prompt: normalizeMathText(question.prompt),
          options: question.options.map(normalizeMathText),
          explanation:
            typeof question.explanation === "string"
              ? normalizeMathText(question.explanation)
              : "",
        })),
      );
      setAnswers(Array.from({ length: data.questions.length }, () => null));
      setCurrentIndex(0);
      submitRef.current = false;
      setSecondsLeft(data.questions.length * 90);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The quiz could not be generated.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  const submitQuiz = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    submitRef.current = true;
    setIsSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/quiz-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: "submit", answers }),
      });
      const data = (await response.json()) as Result & { error?: string };
      if (!response.ok) throw new Error(data.error || "Quiz submission failed.");
      setResult(data);
      try {
        const storageKey = `studymate-quiz-completions:${userId}`;
        const existingValue = window.localStorage.getItem(storageKey);
        const existing = existingValue
          ? (JSON.parse(existingValue) as Array<Record<string, unknown>>)
          : [];
        window.localStorage.setItem(
          storageKey,
          JSON.stringify([
            ...existing,
            {
              completedAt: new Date().toISOString(),
              percentage: data.percentage,
              score: data.score,
              total: data.total,
            },
          ].slice(-100)),
        );
        window.dispatchEvent(new Event("storage"));
      } catch {
        // Quiz completion can still be shown even if local persistence is unavailable.
      }
      setQuestions((current) =>
        current.map((question, index) => ({
          ...question,
          explanation: data.review[index]?.explanation || question.explanation,
        })),
      );
    } catch (caught) {
      submitRef.current = false;
      setError(
        caught instanceof Error ? caught.message : "Quiz submission failed.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [answers, userId]);

  useEffect(() => {
    if (
      timerEnabled &&
      questions.length > 0 &&
      secondsLeft === 0 &&
      !result &&
      !submitRef.current
    ) {
      submitRef.current = true;
      void submitQuiz();
    }
  }, [questions.length, result, secondsLeft, submitQuiz, timerEnabled]);

  function requestSubmit() {
    if (
      !window.confirm(
        "Submit this quiz now? You will not be able to change your answers.",
      )
    ) {
      return;
    }
    submitRef.current = false;
    void submitQuiz();
  }

  function retakeQuiz() {
    setAnswers(Array.from({ length: questions.length }, () => null));
    setCurrentIndex(0);
    setResult(null);
    submitRef.current = false;
    setSecondsLeft(questions.length * 90);
  }

  function resetToGenerator() {
    setQuestions([]);
    setAnswers([]);
    setResult(null);
    setError("");
  }

  const answeredCount = answers.filter((answer) => answer !== null).length;

  if (result) {
    return (
      <Results
        onGenerateAnother={resetToGenerator}
        onRetake={retakeQuiz}
        result={result}
      />
    );
  }

  if (questions.length > 0) {
    const question = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    return (
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            className="text-sm text-secondary transition hover:text-white"
            onClick={() => {
              if (
                window.confirm(
                  "Leave this quiz? Your current progress will be lost.",
                )
              )
                resetToGenerator();
            }}
            type="button"
          >
            ← Back to generator
          </button>
          {timerEnabled ? (
            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/4 px-3 py-2 text-sm">
              <Timer className="size-4 text-violet-300" />
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
          ) : null}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/8 bg-[#0d1224]/95">
          <div className="h-1.5 bg-white/5">
            <div
              className="h-full rounded-r-full bg-linear-to-r from-violet-500 to-blue-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="grid gap-0 lg:grid-cols-[170px_1fr]">
            <aside className="border-b border-white/8 p-4 lg:border-b-0 lg:border-r">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Questions
              </p>
              <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-4">
                {questions.map((item, index) => (
                  <button
                    aria-label={`Go to question ${index + 1}${answers[index] !== null ? ", answered" : ""}`}
                    className={cn(
                      "grid aspect-square min-h-9 place-items-center rounded-lg border text-xs transition",
                      currentIndex === index
                        ? "border-violet-400 bg-violet-500 text-white"
                        : answers[index] !== null
                          ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                          : "border-white/8 text-secondary hover:bg-white/5",
                    )}
                    key={item.id}
                    onClick={() => setCurrentIndex(index)}
                    type="button"
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </aside>

            <div className="min-w-0 p-5 sm:p-8">
              <p className="text-sm font-medium text-violet-300">
                Question {currentIndex + 1} of {questions.length}
              </p>
              <h2 className="mt-3 text-xl font-semibold leading-8 text-foreground sm:text-2xl">
                {question.prompt}
              </h2>
              <div className="mt-7 space-y-3">
                {question.options.map((option, optionIndex) => {
                  const selected = answers[currentIndex] === optionIndex;
                  return (
                    <button
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition",
                        selected
                          ? "border-violet-400 bg-violet-500/15 text-white"
                          : "border-white/9 bg-white/2.5 text-secondary hover:border-violet-400/30 hover:bg-white/5",
                      )}
                      key={option}
                      onClick={() =>
                        setAnswers((current) =>
                          current.map((answer, index) =>
                            index === currentIndex ? optionIndex : answer,
                          ),
                        )
                      }
                      type="button"
                    >
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-lg border text-xs",
                          selected
                            ? "border-violet-400 bg-violet-500"
                            : "border-white/[0.14]",
                        )}
                      >
                        {selected ? <Check className="size-4" /> : String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between gap-3">
                <button
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm disabled:opacity-40"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((index) => index - 1)}
                  type="button"
                >
                  <ArrowLeft className="size-4" /> Previous
                </button>
                {currentIndex < questions.length - 1 ? (
                  <button
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-medium"
                    onClick={() => setCurrentIndex((index) => index + 1)}
                    type="button"
                  >
                    Next <ArrowRight className="size-4" />
                  </button>
                ) : (
                  <button
                    className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                    disabled={isSubmitting}
                    onClick={requestSubmit}
                    type="button"
                  >
                    {isSubmitting ? "Submitting…" : "Submit Quiz"}
                  </button>
                )}
              </div>
              {currentIndex === questions.length - 1 ? (
                <p className="mt-4 text-right text-xs text-secondary">
                  {answeredCount} of {questions.length} answered
                </p>
              ) : null}
              {error ? (
                <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/8 p-3 text-sm text-red-200">
                  {error}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-violet-300">Personalized practice</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          AI Quiz Generator
        </h1>
        <p className="mt-2 text-sm leading-6 text-secondary">
          Create personalized quizzes and test your knowledge with AI.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-white/8 bg-[#0d1224]/95 p-5 sm:p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField label="Class" value={String(classLevel)} onChange={(value) => setClassLevel(Number(value))}>
              {classes.map((item) => (
                <option key={item} value={item}>Class {item}</option>
              ))}
            </SelectField>
            <SelectField
              label="Subject"
              value={subject}
              onChange={(value) =>
                setSubject(value as (typeof subjects)[number])
              }
            >
              {subjects.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </SelectField>
            <label className="sm:col-span-2">
              <span className="mb-2 block text-sm font-medium">Chapter name</span>
              <input
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.035] px-3 text-sm outline-none transition placeholder:text-secondary/60 focus:border-violet-400/50"
                onChange={(event) => setChapter(event.target.value)}
                placeholder="e.g. Newton's Laws of Motion"
                value={chapter}
              />
            </label>
            <SelectField label="Difficulty" value={difficulty} onChange={setDifficulty}>
              {["Easy", "Medium", "Hard"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </SelectField>
            <SelectField
              label="Number of questions"
              value={String(questionCount)}
              onChange={(value) => setQuestionCount(Number(value))}
            >
              {counts.map((item) => (
                <option key={item} value={item}>{item} questions</option>
              ))}
            </SelectField>
          </div>

          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-medium">Question type</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                ["mcq", "Multiple Choice"],
                ["true-false", "True / False"],
                ["mixed", "Mixed Questions"],
              ].map(([value, label]) => (
                <label
                  className={cn(
                    "cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition",
                    questionType === value
                      ? "border-violet-400 bg-violet-500/15 text-violet-100"
                      : "border-white/9 text-secondary hover:bg-white/4",
                  )}
                  key={value}
                >
                  <input
                    checked={questionType === value}
                    className="sr-only"
                    name="question-type"
                    onChange={() => setQuestionType(value)}
                    type="radio"
                    value={value}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-5 flex items-center justify-between rounded-xl border border-white/8 px-4 py-3">
            <span>
              <span className="block text-sm font-medium">Timed quiz</span>
              <span className="block text-xs text-secondary">90 seconds per question</span>
            </span>
            <input
              checked={timerEnabled}
              className="size-5 accent-violet-500"
              onChange={(event) => setTimerEnabled(event.target.checked)}
              type="checkbox"
            />
          </label>

          {error ? (
            <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/8 p-3 text-sm text-red-200">
              {error}
            </p>
          ) : null}

          <button
            className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-500 to-blue-500 text-sm font-semibold shadow-lg shadow-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isGenerating}
            onClick={() => void generateQuiz()}
            type="button"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="size-4 animate-spin" /> Generating your quiz…
              </>
            ) : (
              <>
                <Sparkles className="size-4" /> Generate Quiz
              </>
            )}
          </button>
        </div>

        <aside className="rounded-2xl border border-dashed border-violet-300/20 bg-violet-500/4.5 p-6">
          <div className="grid size-12 place-items-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Sparkles className="size-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">Ready when you are</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Choose your study topic and StudyMate AI will create an original,
            structured quiz for you.
          </p>
          <div className="mt-5 flex items-center gap-2 text-xs text-secondary">
            <Clock3 className="size-4" />
            Usually takes a few seconds
          </div>
        </aside>
      </div>
    </section>
  );
}

function SelectField({
  children,
  label,
  onChange,
  value,
}: {
  children: React.ReactNode;
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label>
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <select
        className="h-11 w-full rounded-xl border border-white/10 bg-[#12172a] px-3 text-sm outline-none focus:border-violet-400/50"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {children}
      </select>
    </label>
  );
}

function Results({
  onGenerateAnother,
  onRetake,
  result,
}: {
  onGenerateAnother: () => void;
  onRetake: () => void;
  result: Result;
}) {
  const incorrect = result.total - result.score;
  const status =
    result.percentage >= 80
      ? "Excellent"
      : result.percentage >= 60
        ? "Good progress"
        : "Keep practicing";

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-white/8 bg-[#0d1224]/95 p-5 sm:p-7">
        <div className="grid items-center gap-6 md:grid-cols-[220px_1fr]">
          <div
            className="mx-auto grid size-44 place-items-center rounded-full"
            style={{
              background: `conic-gradient(#8b5cf6 ${result.percentage * 3.6}deg, rgba(255,255,255,.07) 0deg)`,
            }}
          >
            <div className="grid size-32 place-items-center rounded-full bg-[#0d1224] text-center">
              <div>
                <p className="text-3xl font-bold">{result.percentage}%</p>
                <p className="mt-1 text-xs text-secondary">Score</p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-violet-300">{status}</p>
            <h1 className="mt-1 text-2xl font-semibold">Quiz complete</h1>
            <div className="mt-5 grid grid-cols-3 gap-3">
              <Stat label="Correct" value={String(result.score)} tone="text-emerald-300" />
              <Stat label="Incorrect" value={String(incorrect)} tone="text-red-300" />
              <Stat label="Total" value={String(result.total)} tone="text-blue-300" />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm"
                onClick={onRetake}
                type="button"
              >
                <RotateCcw className="size-4" /> Retake Quiz
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-medium"
                onClick={onGenerateAnother}
                type="button"
              >
                <Sparkles className="size-4" /> Generate Another
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Answer review</h2>
        {result.review.map((item, index) => (
          <div
            className="rounded-2xl border border-white/8 bg-[#0d1224]/95 p-4 sm:p-5"
            key={item.id}
          >
            <div className="flex items-start gap-3">
              {item.isCorrect ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-300" />
              ) : (
                <XCircle className="mt-0.5 size-5 shrink-0 text-red-300" />
              )}
              <div className="min-w-0">
                <p className="font-medium">
                  {index + 1}. {item.prompt}
                </p>
                <p className="mt-2 text-sm text-secondary">
                  Your answer: {item.selectedIndex === null ? "Not answered" : item.options[item.selectedIndex]}
                </p>
                <p className="mt-1 text-sm text-emerald-300">
                  Correct answer: {item.options[item.correctIndex]}
                </p>
                <p className="mt-3 text-sm leading-6 text-secondary">{item.explanation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stat({
  label,
  tone,
  value,
}: {
  label: string;
  tone: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/2.5 p-3 text-center">
      <p className={cn("text-xl font-semibold", tone)}>{value}</p>
      <p className="mt-1 text-xs text-secondary">{label}</p>
    </div>
  );
}
