import { randomUUID } from "crypto";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { createSupabaseServerClient } from "@/utils/supabase/server";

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
];
const difficulties = ["Easy", "Medium", "Hard"];
const questionCounts = [5, 10, 15, 20];
const questionTypes = ["mcq", "true-false", "mixed"];

interface GeneratedQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  type: "mcq" | "true-false";
}

interface QuizSessionFallback {
  userId: string;
  answers: unknown[];
  review: unknown[];
  expiresAt: number;
}

const quizSessionFallbackStore = (
  globalThis as typeof globalThis & {
    __studymateQuizSessions?: Map<string, QuizSessionFallback>;
  }
).__studymateQuizSessions ??= new Map<string, QuizSessionFallback>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readCookie(request: Request, name: string) {
  const cookie = request.headers.get("cookie") || "";
  return cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${name}=`)
    )
    ?.slice(name.length + 1);
}

function parseJsonModelText(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return JSON.parse(fenced ? fenced[1] : trimmed) as unknown;
}

function normalizeMathText(value: string) {
  let normalized = value
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$\n]+)\$/g, "$1")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\sqrt\s*\(([^)]+)\)/g, "√($1)")
    .replace(/\^\\?\{([^{}]+)\}/g, "^($1)")
    .replace(/\\pi\b/g, "π")
    .replace(/\\times\b/g, "×")
    .replace(/\\div\b/g, "÷")
    .replace(/\\pm\b/g, "±")
    .replace(/\\le\b/g, "≤")
    .replace(/\\ge\b/g, "≥")
    .replace(/\\neq\b/g, "≠")
    .replace(/\\cdot\b/g, "·")
    .replace(/\\\\/g, "")
    .replace(/\\([a-zA-Z]+)/g, "$1");
  normalized = normalized
    .replace(/\{\}/g, "")
    .replace(/\{([^{}]+)\}/g, "$1");
  return normalized.trim();
}

function validateGeneratedQuestions(value: unknown, expectedCount: number) {
  if (!isRecord(value) || !Array.isArray(value.questions)) return null;
  if (value.questions.length !== expectedCount) return null;

  const questions: GeneratedQuestion[] = [];
  const prompts = new Set<string>();

  for (const [index, raw] of value.questions.entries()) {
    if (!isRecord(raw)) return null;
    const prompt = typeof raw.prompt === "string" ? raw.prompt.trim() : "";
    const explanation =
      typeof raw.explanation === "string" ? raw.explanation.trim() : "";
    const type = raw.type;
    const options = raw.options;
    const correctAnswerIndex = raw.correctAnswerIndex;
    if (
      prompt.length < 8 ||
      prompts.has(prompt.toLowerCase()) ||
      explanation.length < 8 ||
      (type !== "mcq" && type !== "true-false") ||
      !Array.isArray(options) ||
      typeof correctAnswerIndex !== "number" ||
      !Number.isInteger(correctAnswerIndex)
    ) {
      return null;
    }

    if (
      type === "mcq" &&
      (options.length !== 4 ||
        !options.every((option) => typeof option === "string" && option.trim()) ||
        new Set(options.map((option) => String(option).trim().toLowerCase())).size !== 4)
    ) {
      return null;
    }
    if (
      type === "true-false" &&
      (options.length !== 2 ||
        options[0]?.toString().toLowerCase() !== "true" ||
        options[1]?.toString().toLowerCase() !== "false")
    ) {
      return null;
    }
    if (
      correctAnswerIndex < 0 ||
      correctAnswerIndex >= options.length
    ) {
      return null;
    }

    prompts.add(prompt.toLowerCase());
    questions.push({
      id: `q-${index + 1}`,
      prompt,
      options:
        type === "true-false"
          ? ["True", "False"]
          : options.map((option) => String(option).trim()),
      correctAnswerIndex,
      explanation,
      type,
    });
  }

  return questions;
}

export async function POST(request: Request) {
  const supabaseUser = await requireAuthenticatedUser();

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.action === "submit") {
    const answers = body.answers;
    const sessionId = readCookie(request, "studymate_quiz_key");
    if (!sessionId) {
      return NextResponse.json(
        { error: "This quiz session is invalid or has expired." },
        { status: 400 },
      );
    }
    const supabase = await createSupabaseServerClient();
    const { data: session, error: sessionError } = await supabase
      .from("quiz_sessions")
      .select("answers, review, expires_at")
      .eq("id", sessionId)
      .eq("user_id", supabaseUser.id)
      .maybeSingle();
    const fallbackSession = quizSessionFallbackStore.get(sessionId);
    const usableFallback =
      fallbackSession &&
      fallbackSession.userId === supabaseUser.id &&
      fallbackSession.expiresAt > Date.now()
        ? fallbackSession
        : null;
    const storedAnswers =
      session && Array.isArray(session.answers)
        ? session.answers
        : usableFallback
          ? usableFallback.answers
          : null;
    const storedReview =
      session && Array.isArray(session.review)
        ? session.review
        : usableFallback
          ? usableFallback.review
          : null;
    const storedExpiresAt =
      session && typeof session.expires_at === "string"
        ? new Date(session.expires_at).getTime()
        : usableFallback?.expiresAt ?? 0;
    if (
      (!session && !usableFallback) ||
      storedExpiresAt <= Date.now() ||
      !Array.isArray(answers) ||
      !storedAnswers ||
      !storedReview ||
      answers.length !== storedAnswers.length ||
      storedReview.length !== storedAnswers.length ||
      !storedAnswers.every(
        (answer) =>
          typeof answer === "number" &&
          Number.isInteger(answer) &&
          answer >= 0,
      )
    ) {
      return NextResponse.json(
        { error: "This quiz session is invalid or has expired." },
        { status: 400 },
      );
    }

    const review: Array<Record<string, unknown>> = [];
    for (const [index, raw] of storedReview.entries()) {
      if (!isRecord(raw) || !Array.isArray(raw.options)) {
        return NextResponse.json(
          { error: "This quiz session is invalid or has expired." },
          { status: 400 },
        );
      }
      const correctIndex = storedAnswers[index];
      const selectedIndex = answers[index];
      if (
        typeof correctIndex !== "number" ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= raw.options.length ||
        (typeof selectedIndex !== "number" &&
          selectedIndex !== null) ||
        (typeof selectedIndex === "number" &&
          (!Number.isInteger(selectedIndex) ||
            selectedIndex < 0 ||
            selectedIndex >= raw.options.length))
      ) {
        return NextResponse.json(
          { error: "This quiz session is invalid or has expired." },
          { status: 400 },
        );
      }
      review.push({
        id: raw.id,
        prompt: raw.prompt,
        options: raw.options,
        type: raw.type,
        selectedIndex,
        correctIndex,
        isCorrect: selectedIndex === correctIndex,
        explanation: raw.explanation,
      });
    }
    if (review.length === 0) {
      return NextResponse.json(
        { error: "This quiz session is invalid or has expired." },
        { status: 400 },
      );
    }
    if (!sessionError && session) {
      await supabase
        .from("quiz_sessions")
        .delete()
        .eq("id", sessionId)
        .eq("user_id", supabaseUser.id);
    } else {
      quizSessionFallbackStore.delete(sessionId);
    }
    const correctCount = review.filter((item) => item.isCorrect).length;
    const percentage = Math.round((correctCount / review.length) * 100);
    return NextResponse.json({
      score: correctCount,
      total: review.length,
      percentage,
      review,
    });
  }

  if (body.action !== "generate") {
    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  }

  const classLevel = body.classLevel;
  const subject = body.subject;
  const chapter = typeof body.chapter === "string" ? body.chapter.trim() : "";
  const difficulty = body.difficulty;
  const questionCount = body.questionCount;
  const questionType = body.questionType;

  if (
    typeof classLevel !== "number" ||
    !classes.includes(classLevel) ||
    typeof subject !== "string" ||
    !subjects.includes(subject) ||
    chapter.length < 2 ||
    chapter.length > 120 ||
    typeof difficulty !== "string" ||
    !difficulties.includes(difficulty) ||
    typeof questionCount !== "number" ||
    !questionCounts.includes(questionCount) ||
    typeof questionType !== "string" ||
    !questionTypes.includes(questionType)
  ) {
    return NextResponse.json(
      { error: "One or more quiz settings are invalid." },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The AI quiz service is not configured." },
      { status: 503 },
    );
  }

  const prompt = `Create exactly ${questionCount} original, accurate educational quiz questions.
Audience: Class ${classLevel}.
Subject: ${subject}.
Chapter/topic: ${chapter}.
Difficulty: ${difficulty}.
Question format: ${questionType}.

For Mathematics (and for any question containing formulas), use readable plain text/Unicode.
Prefer symbols such as √, π, ×, ÷, ≤, ≥, fractions like 3/4, and superscripts such as x².
Do not use LaTeX commands such as \\sqrt, \\frac, \\pi or dollar delimiters.
Do not output escaped notation or raw JSON backslashes. Write expressions clearly for a beginner.

For "mcq", use exactly 4 options and type "mcq".
For "true-false", use exactly options ["True","False"] and type "true-false".
For "mixed", choose mcq or true-false for each question appropriately.
Return only valid JSON with this shape:
{"questions":[{"prompt":"...","options":["..."],"correctAnswerIndex":0,"explanation":"...","type":"mcq"}]}
Correct answer indices are zero-based. Explanations must be concise and educational. Do not include markdown, code fences, or text outside JSON.`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const configuredModel =
      process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
    const models = [
      configuredModel,
      "gemini-flash-lite-latest",
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3-flash-preview",
    ].filter((model, index, all) => all.indexOf(model) === index);
    let lastError: unknown;
    const batchSize = 5;
    const batchCount = Math.ceil(questionCount / batchSize);
    const questions: GeneratedQuestion[] = [];

    for (let batchIndex = 0; batchIndex < batchCount; batchIndex += 1) {
      const currentBatchSize =
        batchIndex === batchCount - 1
          ? questionCount - batchIndex * batchSize
          : batchSize;
      const batchPrompt = prompt
        .replace(
          `Create exactly ${questionCount} original`,
          `Create exactly ${currentBatchSize} original`,
        )
        .replace(
          "Explanations must be concise and educational.",
          "Explanations must be concise and educational. Do not repeat any question from earlier batches.",
        );
      let batchQuestions: GeneratedQuestion[] | null = null;

      for (const model of models) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const response = await ai.models.generateContent({
              model,
              contents: batchPrompt,
              config: {
                temperature: 0.2,
                responseMimeType: "application/json",
              },
            });
            const parsed = validateGeneratedQuestions(
              parseJsonModelText(response.text || ""),
              currentBatchSize,
            );
            if (parsed) {
              const existingPrompts = new Set(
                questions.map((question) =>
                  normalizeMathText(question.prompt).toLowerCase(),
                ),
              );
              const hasDuplicate = parsed.some((question) =>
                existingPrompts.has(
                  normalizeMathText(question.prompt).toLowerCase(),
                ),
              );
              if (!hasDuplicate) {
                batchQuestions = parsed;
                break;
              }
              lastError = new Error("Duplicate questions in AI response");
            } else {
              lastError = new Error("Invalid structured quiz response");
            }
          } catch (error) {
            lastError = error;
            const status = isRecord(error)
              ? typeof error.status === "number"
                ? error.status
                : typeof error.code === "number"
                  ? error.code
                  : undefined
              : undefined;
            if (status === 503 || status === 429) {
              await new Promise((resolve) =>
                setTimeout(resolve, attempt === 0 ? 700 : 1400),
              );
              continue;
            }
          }
        }
        if (batchQuestions) break;
      }

      if (!batchQuestions) {
        const status = isRecord(lastError)
          ? typeof lastError.status === "number"
            ? lastError.status
            : typeof lastError.code === "number"
              ? lastError.code
              : undefined
          : undefined;
        return NextResponse.json(
          {
            error:
              status === 503
                ? "The AI provider is temporarily overloaded across available models. Please try again shortly."
                : "The quiz service could not generate the requested questions safely. Please try again.",
          },
          { status: status === 503 ? 503 : 502 },
        );
      }
      questions.push(...batchQuestions);
    }

    if (questions.length !== questionCount) {
      throw new Error("Invalid quiz batch count");
    }

    const normalizedQuestions = questions.map((question, index) => ({
      ...question,
      id: `q-${index + 1}`,
      prompt: normalizeMathText(question.prompt),
      options: question.options.map(normalizeMathText),
      explanation: normalizeMathText(question.explanation),
    }));
    const publicQuestions = normalizedQuestions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options,
      type: question.type,
    }));
    const supabase = await createSupabaseServerClient();
    const sessionId = randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 2 * 1000).toISOString();
    const { error: sessionError } = await supabase
      .from("quiz_sessions")
      .insert({
        id: sessionId,
        user_id: supabaseUser.id,
        answers: normalizedQuestions.map(
          (question) => question.correctAnswerIndex,
        ),
        review: normalizedQuestions,
        expires_at: expiresAt,
      });
    if (sessionError) {
      console.error("Quiz session creation failed", sessionError);
      quizSessionFallbackStore.set(sessionId, {
        userId: supabaseUser.id,
        answers: normalizedQuestions.map(
          (question) => question.correctAnswerIndex,
        ),
        review: normalizedQuestions,
        expiresAt: Date.now() + 60 * 60 * 2 * 1000,
      });
    }
    const next = NextResponse.json({ questions: publicQuestions });
    const forwardedProto = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    const isHttps =
      forwardedProto === "https" || new URL(request.url).protocol === "https:";
    next.cookies.set("studymate_quiz_key", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 2,
    });
    return next;
  } catch (error) {
    console.error("Quiz generation failed", error);
    return NextResponse.json(
      {
        error:
          "The quiz could not be generated safely. Please try again or adjust the chapter/topic.",
      },
      { status: 502 },
    );
  }
}
