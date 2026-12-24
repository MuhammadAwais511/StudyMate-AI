import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJson(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return JSON.parse(fenced ? fenced[1] : trimmed) as unknown;
}

export async function POST(request: Request) {
  await requireAuthenticatedUser();
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const classLevel = body.classLevel;
  const selectedSubjects = body.subjects;
  const hoursPerDay = Number(body.hoursPerDay);
  const preferredTime = body.preferredTime;
  const examDate = typeof body.examDate === "string" ? body.examDate : "";
  const weakSubjects =
    typeof body.weakSubjects === "string" ? body.weakSubjects.trim() : "";
  const availableDays = body.availableDays;

  if (
    typeof classLevel !== "number" ||
    ![9, 10, 11, 12].includes(classLevel) ||
    !Array.isArray(selectedSubjects) ||
    selectedSubjects.length < 1 ||
    selectedSubjects.length > 8 ||
    !selectedSubjects.every(
      (subject) => typeof subject === "string" && subjects.includes(subject),
    ) ||
    !Number.isFinite(hoursPerDay) ||
    hoursPerDay < 0.5 ||
    hoursPerDay > 12 ||
    (preferredTime !== "Morning" &&
      preferredTime !== "Afternoon" &&
      preferredTime !== "Evening") ||
    !Array.isArray(availableDays) ||
    availableDays.length < 1 ||
    !availableDays.every(
      (day) =>
        typeof day === "string" &&
        ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].includes(day),
    )
  ) {
    return NextResponse.json(
      { error: "Please check all required study-plan fields." },
      { status: 400 },
    );
  }

  if (examDate) {
    const parsed = new Date(`${examDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime()) || parsed < new Date()) {
      return NextResponse.json(
        { error: "Exam date must be a valid future date." },
        { status: 400 },
      );
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The AI planner service is not configured." },
      { status: 503 },
    );
  }

  const prompt = `Create a realistic ${availableDays.length}-day personalized study plan for Class ${classLevel}.
Subjects: ${selectedSubjects.join(", ")}.
Available: ${hoursPerDay} hours per day, preferred ${preferredTime}.
Available days: ${availableDays.join(", ")}.
Exam date: ${examDate || "not provided"}.
Weak subjects/difficult chapters: ${weakSubjects || "not provided"}.

Prioritize weak subjects, include short breaks, revision sessions, and avoid unrealistic workloads.
Return only valid JSON in this shape:
{"summary":"...","sessions":[{"date":"YYYY-MM-DD","startTime":"HH:mm","endTime":"HH:mm","subject":"...","topic":"...","kind":"Study|Revision|Break","breakMinutes":0}],"goals":[{"subject":"...","hours":2}]}
Use only the provided subjects for subject fields. Include at least one study/revision session dated today (${new Date().toISOString().slice(0, 10)}) if it is practical and in the student's available days; otherwise include today as the first available date. Other dates should be within the next ${availableDays.length} available days. Session workloads must fit each day's hours. Break entries are optional but when included kind Break and subject "Break".`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const models = [
      process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
      "gemini-flash-lite-latest",
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ].filter((model, index, all) => all.indexOf(model) === index);

    let text = "";
    let lastError: unknown;
    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        });
        text = response.text || "";
        if (text) break;
      } catch (error) {
        lastError = error;
      }
    }
    if (!text) {
      console.error("AI study plan generation failed", lastError);
      return NextResponse.json(
        { error: "The AI provider could not generate a plan. Please try again." },
        { status: 503 },
      );
    }

    const parsed = parseJson(text);
    if (!isRecord(parsed) || typeof parsed.summary !== "string" || !Array.isArray(parsed.sessions)) {
      throw new Error("Invalid AI plan shape");
    }
    const sessions = parsed.sessions;
    if (sessions.length < 1 || sessions.length > 60) {
      throw new Error("Invalid AI plan session count");
    }
    for (const raw of sessions) {
      if (
        !isRecord(raw) ||
        typeof raw.date !== "string" ||
        typeof raw.startTime !== "string" ||
        typeof raw.endTime !== "string" ||
        typeof raw.subject !== "string" ||
        typeof raw.topic !== "string" ||
        typeof raw.kind !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(raw.date) ||
        !/^\d{2}:\d{2}$/.test(raw.startTime) ||
        !/^\d{2}:\d{2}$/.test(raw.endTime)
      ) {
        throw new Error("Invalid AI plan session");
      }
      if (raw.subject !== "Break" && !selectedSubjects.includes(raw.subject)) {
        throw new Error("AI plan used an unknown subject");
      }
    }
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("AI study plan parsing failed", error);
    return NextResponse.json(
      { error: "A safe structured plan could not be created. Please try again." },
      { status: 502 },
    );
  }
}
