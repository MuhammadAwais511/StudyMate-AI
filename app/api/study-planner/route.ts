import { NextResponse } from "next/server";

import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { createSupabaseServerClient } from "@/utils/supabase/server";

function isMissingPlannerTable(error: { code?: string; message?: string } | null) {
  return (
    error?.code === "42P01" ||
    error?.code === "PGRST205" ||
    error?.message?.toLowerCase().includes("does not exist")
  );
}

export async function GET() {
  const user = await requireAuthenticatedUser();
  const supabase = await createSupabaseServerClient();

  const [sessions, tasks, goals] = await Promise.all([
    supabase
      .from("study_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("start_time", { ascending: true }),
    supabase
      .from("study_tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("study_goals")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const failed = [sessions.error, tasks.error, goals.error].find(Boolean);
  if (failed && isMissingPlannerTable(failed)) {
    return NextResponse.json(
      { error: "Study planner tables are not installed yet.", migrationRequired: true },
      { status: 503 },
    );
  }
  if (failed) {
    console.error("Study planner load failed", failed);
    return NextResponse.json(
      { error: "Study planner data could not be loaded." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    sessions: sessions.data ?? [],
    tasks: tasks.data ?? [],
    goal: goals.data ?? null,
  });
}

export async function POST(request: Request) {
  const user = await requireAuthenticatedUser();
  const supabase = await createSupabaseServerClient();
  const metadataUsername =
    typeof user.user_metadata.username === "string"
      ? user.user_metadata.username.trim()
      : "";
  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();
  const username =
    (typeof profile?.username === "string" && profile.username.trim()) ||
    metadataUsername ||
    user.email?.split("@")[0] ||
    "student";
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const resource = body.resource;
  if (resource === "session") {
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const start = typeof body.startTime === "string" ? new Date(body.startTime) : null;
    const end = typeof body.endTime === "string" ? new Date(body.endTime) : null;
    if (
      subject.length < 1 ||
      topic.length < 1 ||
      !start ||
      Number.isNaN(start.getTime()) ||
      !end ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return NextResponse.json(
        { error: "Enter a valid subject, topic, start time and end time." },
        { status: 400 },
      );
    }

    const existing = await supabase
      .from("study_sessions")
      .select("id,start_time,end_time")
      .eq("user_id", user.id);
    if (existing.error) {
      if (isMissingPlannerTable(existing.error)) {
        return NextResponse.json(
          { error: "Study planner tables are not installed yet.", migrationRequired: true },
          { status: 503 },
        );
      }
      return NextResponse.json({ error: "Could not validate sessions." }, { status: 502 });
    }
    const overlaps = (existing.data ?? []).some((session) => {
      if (body.id && session.id === body.id) return false;
      return start < new Date(session.end_time) && end > new Date(session.start_time);
    });
    if (overlaps) {
      return NextResponse.json(
        { error: "This session overlaps another study session." },
        { status: 409 },
      );
    }

    const values = {
      user_id: user.id,
      username,
      subject,
      topic,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
    };
    const result = body.id
      ? await supabase
          .from("study_sessions")
          .update(values)
          .eq("id", String(body.id))
          .eq("user_id", user.id)
          .select()
          .single()
      : await supabase.from("study_sessions").insert(values).select().single();
    if (result.error) {
      return NextResponse.json({ error: "Session could not be saved." }, { status: 502 });
    }
    return NextResponse.json({ session: result.data });
  }

  if (resource === "task") {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const priority = body.priority;
    let priorityValue: "Low" | "Medium" | "High";
    if (priority === "Low" || priority === "Medium" || priority === "High") {
      priorityValue = priority;
    } else {
      priorityValue = "Medium";
    }
    if (
      title.length < 1 ||
      subject.length < 1 ||
      (priority !== "Low" && priority !== "Medium" && priority !== "High")
    ) {
      return NextResponse.json({ error: "Enter a title, subject and priority." }, { status: 400 });
    }
    const values = {
      user_id: user.id,
      username,
      title,
      description,
      subject,
      priority: priorityValue,
      due_date:
        typeof body.dueDate === "string" && body.dueDate
          ? body.dueDate
          : null,
    };
    const result = body.id
      ? await supabase
          .from("study_tasks")
          .update(values)
          .eq("id", String(body.id))
          .eq("user_id", user.id)
          .select()
          .single()
      : await supabase.from("study_tasks").insert(values).select().single();
    if (result.error) {
      return NextResponse.json({ error: "Task could not be saved." }, { status: 502 });
    }
    return NextResponse.json({ task: result.data });
  }

  if (resource === "goal") {
    const daily = Number(body.dailyGoalHours);
    const weekly = Number(body.weeklyGoalHours);
    if (!Number.isFinite(daily) || !Number.isFinite(weekly) || daily <= 0 || weekly <= 0) {
      return NextResponse.json({ error: "Goals must be greater than zero." }, { status: 400 });
    }
    const values = {
      user_id: user.id,
      username,
      daily_goal_hours: daily,
      weekly_goal_hours: weekly,
    };
    const result = await supabase
      .from("study_goals")
      .upsert(values, { onConflict: "user_id" })
      .select()
      .single();
    if (result.error) {
      return NextResponse.json({ error: "Goals could not be saved." }, { status: 502 });
    }
    return NextResponse.json({ goal: result.data });
  }

  return NextResponse.json({ error: "Unsupported resource." }, { status: 400 });
}

export async function PATCH(request: Request) {
  const user = await requireAuthenticatedUser();
  const supabase = await createSupabaseServerClient();
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "ID is required." }, { status: 400 });

  if (body.resource === "session") {
    const result = await supabase
      .from("study_sessions")
      .update({ is_completed: Boolean(body.isCompleted) })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();
    if (result.error) return NextResponse.json({ error: "Session could not be updated." }, { status: 502 });
    return NextResponse.json({ session: result.data });
  }
  if (body.resource === "task") {
    const result = await supabase
      .from("study_tasks")
      .update({ is_completed: Boolean(body.isCompleted) })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();
    if (result.error) return NextResponse.json({ error: "Task could not be updated." }, { status: 502 });
    return NextResponse.json({ task: result.data });
  }
  return NextResponse.json({ error: "Unsupported resource." }, { status: 400 });
}

export async function DELETE(request: Request) {
  const user = await requireAuthenticatedUser();
  const supabase = await createSupabaseServerClient();
  const body = (await request.json()) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : "";
  if (!id || (body.resource !== "session" && body.resource !== "task")) {
    return NextResponse.json({ error: "Invalid delete request." }, { status: 400 });
  }
  const table = body.resource === "session" ? "study_sessions" : "study_tasks";
  const result = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (result.error) return NextResponse.json({ error: "Item could not be deleted." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
