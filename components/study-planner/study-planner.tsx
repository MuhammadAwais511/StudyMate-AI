"use client";

import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { cn } from "@/utils/cn";

interface Session {
  id: string;
  subject: string;
  topic: string;
  start_time: string;
  end_time: string;
  is_completed: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  subject: string;
  priority: "Low" | "Medium" | "High";
  due_date: string | null;
  is_completed: boolean;
}

interface Goal {
  daily_goal_hours: number;
  weekly_goal_hours: number;
}

interface PlanSession {
  date: string;
  startTime: string;
  endTime: string;
  subject: string;
  topic: string;
  kind: string;
}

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

const subjectColors: Record<string, string> = {
  Physics: "bg-blue-500",
  Chemistry: "bg-emerald-500",
  Biology: "bg-green-500",
  Mathematics: "bg-violet-500",
  English: "bg-pink-500",
  "Computer Science": "bg-cyan-500",
  Urdu: "bg-amber-500",
  "Pakistan Studies": "bg-orange-500",
};

function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const offset = copy.getDay() === 0 ? -6 : 1 - copy.getDay();
  copy.setDate(copy.getDate() + offset);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(date: Date, amount: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + amount);
  return copy;
}

function hoursBetween(start: string, end: string) {
  return (new Date(end).getTime() - new Date(start).getTime()) / 3600000;
}

function timeLabel(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function datetimeLocalValue(value: string) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-80 grid place-items-center bg-[#050713]/80 p-3 backdrop-blur-md">
      <div
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#11162a] shadow-[0_24px_80px_rgba(0,0,0,.55)]"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#11162a]/95 px-5 py-4 backdrop-blur">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button aria-label="Close" className="grid size-9 place-items-center rounded-xl text-secondary hover:bg-white/10" onClick={onClose} type="button">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{label}</span>
      <input
        className="h-11 w-full rounded-xl border border-white/10 bg-white/4 px-3 text-sm outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/20"
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{label}</span>
      <select
        className="h-11 w-full rounded-xl border border-white/10 bg-[#171d35] px-3 text-sm outline-none focus:border-violet-400/60"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

export function StudyPlanner() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [sessionOpen, setSessionOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [sessionDate, setSessionDate] = useState("");
  const [taskFilter, setTaskFilter] = useState("all");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/study-planner", { cache: "no-store" });
      const data = (await response.json()) as {
        sessions?: Session[];
        tasks?: Task[];
        goal?: Goal;
        error?: string;
        migrationRequired?: boolean;
      };
      if (!response.ok) {
        if (data.migrationRequired) {
          setMigrationRequired(true);
          return;
        }
        throw new Error(data.error || "Could not load your planner.");
      }
      setMigrationRequired(false);
      setSessions(data.sessions ?? []);
      setTasks(data.tasks ?? []);
      setGoal(data.goal ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load your planner.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialPlanner() {
      try {
        const response = await fetch("/api/study-planner", { cache: "no-store" });
        const data = (await response.json()) as {
          sessions?: Session[];
          tasks?: Task[];
          goal?: Goal;
          error?: string;
          migrationRequired?: boolean;
        };
        if (cancelled) return;
        if (!response.ok) {
          if (data.migrationRequired) {
            setMigrationRequired(true);
            setLoading(false);
            return;
          }
          throw new Error(data.error || "Could not load your planner.");
        }
        setMigrationRequired(false);
        setSessions(data.sessions ?? []);
        setTasks(data.tasks ?? []);
        setGoal(data.goal ?? null);
        setError("");
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Could not load your planner.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadInitialPlanner();
    return () => {
      cancelled = true;
    };
  }, []);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  async function toggle(resource: "session" | "task", id: string, completed: boolean) {
    await fetch("/api/study-planner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource, id, isCompleted: completed }),
    });
    if (resource === "session") setSessions((items) => items.map((item) => item.id === id ? { ...item, is_completed: completed } : item));
    else setTasks((items) => items.map((item) => item.id === id ? { ...item, is_completed: completed } : item));
  }

  async function remove(resource: "session" | "task", id: string) {
    if (!window.confirm(`Delete this ${resource}? This cannot be undone.`)) return;
    const response = await fetch("/api/study-planner", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource, id }),
    });
    if (!response.ok) return;
    if (resource === "session") setSessions((items) => items.filter((item) => item.id !== id));
    else setTasks((items) => items.filter((item) => item.id !== id));
    notify(`${resource === "session" ? "Session" : "Task"} deleted.`);
  }

  const today = isoDate(new Date());
  const todaySessions = useMemo(() => sessions.filter((item) => isoDate(new Date(item.start_time)) === today).sort((a, b) => a.start_time.localeCompare(b.start_time)), [sessions, today]);
  const todayHours = todaySessions.reduce((sum, item) => sum + hoursBetween(item.start_time, item.end_time), 0);
  const weekEnd = addDays(weekStart, 7);
  const weekSessions = sessions.filter((item) => {
    const date = new Date(item.start_time);
    return date >= weekStart && date < weekEnd;
  });
  const weekHours = weekSessions.reduce((sum, item) => sum + hoursBetween(item.start_time, item.end_time), 0);
  const weeklyGoal = goal?.weekly_goal_hours ?? 0;
  const weeklyProgress = weeklyGoal ? Math.min(100, Math.round((weekHours / weeklyGoal) * 100)) : 0;
  const completedTasks = tasks.filter((item) => item.is_completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);
  const filteredTasks = tasks.filter((item) => taskFilter === "all" || (taskFilter === "completed" ? item.is_completed : !item.is_completed));

  if (loading) return <div className="space-y-4"><div className="h-28 animate-pulse rounded-3xl bg-white/5" /><div className="h-64 animate-pulse rounded-3xl bg-white/5" /><div className="h-48 animate-pulse rounded-3xl bg-white/5" /></div>;

  return (
    <div className="space-y-6">
      {toast ? <div className="fixed left-3 right-3 top-20 z-90 rounded-xl border border-emerald-400/30 bg-[#17372e] px-4 py-3 text-sm text-emerald-100 shadow-2xl sm:left-auto sm:right-5">{toast}</div> : null}

      <section className="overflow-hidden rounded-3xl border border-violet-400/15 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,.20),transparent_38%),linear-gradient(135deg,#151a32,#0d1224)] p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Study workspace</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">My Study Planner</h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">Plan your day in a few simple steps. You do not need to fill everything at once.</p>
          </div>
          <button className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-violet-500 to-blue-500 px-5 text-sm font-semibold shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5" onClick={() => setAiOpen(true)} type="button">
            <Sparkles className="size-4" /> Generate My AI Study Plan
          </button>
        </div>
      </section>

      {migrationRequired ? (
        <div className="rounded-3xl border border-amber-400/25 bg-amber-400/8 p-5">
          <h2 className="font-semibold text-amber-100">One-time Supabase setup is required</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">Run <code>20261223170000_create_study_planner.sql</code> in your Supabase SQL editor, then refresh this page.</p>
        </div>
      ) : null}
      {error ? <div className="rounded-2xl border border-red-400/25 bg-red-400/8 p-4 text-sm text-red-200">{error}</div> : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Today's study", value: `${todayHours.toFixed(1)}h`, detail: goal ? `Daily goal: ${goal.daily_goal_hours}h` : "Set a goal below", icon: Clock3 },
          { title: "Completed", value: String(completedTasks), detail: "Tasks finished", icon: Check },
          { title: "To do", value: String(pendingTasks), detail: "Tasks still pending", icon: CalendarDays },
          { title: "Weekly progress", value: `${weeklyProgress}%`, detail: goal ? `${weekHours.toFixed(1)}h of ${goal.weekly_goal_hours}h` : "Set a weekly goal", icon: Target },
        ].map((card) => (
          <div className="rounded-2xl border border-white/8 bg-[#11172b] p-4" key={card.title}>
            <div className="flex items-center justify-between"><card.icon className="size-5 text-violet-300" /><span className="text-[11px] text-slate-500">Overview</span></div>
            <p className="mt-3 text-2xl font-semibold">{card.value}</p>
            <p className="mt-1 text-sm font-medium">{card.title}</p>
            <p className="mt-1 text-xs text-slate-500">{card.detail}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_.55fr]">
        <section className="rounded-3xl border border-white/8 bg-[#11172b] p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-violet-300">Today</p><h2 className="mt-1 text-xl font-semibold">Today&apos;s schedule</h2></div>
            <button className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-500 px-3 text-sm font-semibold" onClick={() => { setEditingSession(null); setSessionDate(today); setSessionOpen(true); }} type="button"><Plus className="size-4" /> Add session</button>
          </div>
          {todaySessions.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-white/10 p-8 text-center">
              <CalendarDays className="mx-auto size-7 text-slate-500" />
              <p className="mt-3 font-medium">Nothing planned yet</p>
              <p className="mt-1 text-sm text-slate-500">Add one study session to start your day.</p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {todaySessions.map((session) => (
                <div key={session.id} className="grid gap-3 rounded-2xl border border-white/8 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                  <button aria-label="Mark completed" className={cn("grid size-9 place-items-center rounded-xl border", session.is_completed ? "border-emerald-400/40 bg-emerald-400/15" : "border-white/15")} onClick={() => void toggle("session", session.id, !session.is_completed)} type="button">{session.is_completed ? <Check className="size-4 text-emerald-300" /> : null}</button>
                  <div className="min-w-0"><div className="flex items-center gap-2"><span className={cn("size-2 rounded-full", subjectColors[session.subject] ?? "bg-violet-500")} /><p className={cn("font-medium", session.is_completed && "line-through opacity-60")}>{session.subject}</p></div><p className="mt-1 truncate text-sm text-slate-500">{session.topic}</p></div>
                  <div className="flex items-center gap-1 text-sm text-slate-400"><span>{timeLabel(session.start_time)}–{timeLabel(session.end_time)}</span><button aria-label="Edit session" className="grid size-9 place-items-center rounded-lg hover:bg-white/10" onClick={() => { setEditingSession(session); setSessionDate(""); setSessionOpen(true); }} type="button"><Pencil className="size-4" /></button><button aria-label="Delete session" className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-red-400/10 hover:text-red-300" onClick={() => void remove("session", session.id)} type="button"><Trash2 className="size-4" /></button></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <Goals goal={goal} onSaved={(next) => setGoal(next)} notify={notify} />
      </div>

      <Calendar
        sessions={sessions}
        weekStart={weekStart}
        setWeekStart={setWeekStart}
        weekDays={weekDays}
        today={today}
        onAdd={(date) => { setEditingSession(null); setSessionDate(date); setSessionOpen(true); }}
        onEdit={(session) => { setEditingSession(session); setSessionDate(""); setSessionOpen(true); }}
      />

      <Tasks tasks={filteredTasks} filter={taskFilter} setFilter={setTaskFilter} onAdd={() => { setEditingTask(null); setTaskOpen(true); }} onEdit={(task) => { setEditingTask(task); setTaskOpen(true); }} onDelete={(id) => void remove("task", id)} onToggle={(task) => void toggle("task", task.id, !task.is_completed)} />
      <Analytics sessions={sessions} tasks={tasks} goal={goal} />

      {sessionOpen ? <SessionModal initial={editingSession} initialDate={sessionDate} onClose={() => { setSessionOpen(false); setEditingSession(null); setSessionDate(""); }} onSaved={(session) => { setSessions((items) => editingSession ? items.map((item) => item.id === session.id ? session : item) : [...items, session]); setSessionOpen(false); setEditingSession(null); setSessionDate(""); notify("Session saved."); }} /> : null}
      {taskOpen ? <TaskModal initial={editingTask} onClose={() => { setTaskOpen(false); setEditingTask(null); }} onSaved={(task) => { setTasks((items) => editingTask ? items.map((item) => item.id === task.id ? task : item) : [task, ...items]); setTaskOpen(false); setEditingTask(null); notify("Task saved."); }} /> : null}
      {aiOpen ? (
        <AiModal
          onClose={() => setAiOpen(false)}
          onSaved={async (plan, dailyGoalHours, weeklyGoalHours) => {
            let savedSessions = 0;
            let savedTasks = 0;
            const studyItems = plan.filter((session) => session.kind !== "Break");
            const todayDate = isoDate(new Date());
            const hasTodaySession = studyItems.some((session) => session.date === todayDate);

            if (!hasTodaySession) {
              const firstItem = studyItems[0];
              if (firstItem) {
                studyItems.unshift({
                  ...firstItem,
                  date: todayDate,
                  startTime: "18:00",
                  endTime: "19:00",
                  kind: "Study",
                  topic: `${firstItem.topic} — today's quick session`,
                });
              }
            }

            await fetch("/api/study-planner", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                resource: "goal",
                dailyGoalHours,
                weeklyGoalHours,
              }),
            });

            for (const item of studyItems) {
              const isAutomaticTodaySession =
                item.date === todayDate && item.topic.includes("today's quick session");
              const sessionTimes = isAutomaticTodaySession
                ? [
                    ["18:00", "19:00"],
                    ["17:00", "18:00"],
                    ["16:00", "17:00"],
                    ["20:00", "21:00"],
                    ["19:00", "20:00"],
                    ["15:00", "16:00"],
                  ]
                : [[item.startTime, item.endTime]];
              let sessionResponse: Response | null = null;
              for (const [startTime, endTime] of sessionTimes) {
                sessionResponse = await fetch("/api/study-planner", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    resource: "session",
                    subject: item.subject,
                    topic: item.topic,
                    startTime: new Date(`${item.date}T${startTime}:00`).toISOString(),
                    endTime: new Date(`${item.date}T${endTime}:00`).toISOString(),
                  }),
                });
                if (sessionResponse.ok) break;
              }
              if (sessionResponse?.ok) savedSessions += 1;

              const taskResponse = await fetch("/api/study-planner", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  resource: "task",
                  title: `${item.subject}: ${item.topic}`,
                  description: `${item.kind || "Study"} session from ${item.startTime} to ${item.endTime}.`,
                  subject: item.subject,
                  priority: item.kind === "Revision" ? "High" : "Medium",
                  dueDate: item.date,
                }),
              });
              if (taskResponse.ok) savedTasks += 1;
            }

            setAiOpen(false);
            await load();
            notify(`AI plan saved: ${savedSessions} sessions (including Today) and ${savedTasks} to-dos.`);
          }}
        />
      ) : null}
    </div>
  );
}

function Goals({ goal, onSaved, notify }: { goal: Goal | null; onSaved: (goal: Goal) => void; notify: (message: string) => void }) {
  const [daily, setDaily] = useState(goal?.daily_goal_hours ?? 2);
  const [weekly, setWeekly] = useState(goal?.weekly_goal_hours ?? 14);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const response = await fetch("/api/study-planner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource: "goal", dailyGoalHours: daily, weeklyGoalHours: weekly }) });
    setSaving(false);
    if (!response.ok) return;
    const data = (await response.json()) as { goal?: Goal };
    onSaved(data.goal ?? { daily_goal_hours: daily, weekly_goal_hours: weekly });
    notify("Goals saved.");
  }

  return (
    <section className="rounded-3xl border border-white/8 bg-[#11172b] p-5">
      <h2 className="text-xl font-semibold">Study goals</h2>
      <p className="mt-1 text-sm text-slate-500">Start small and stay consistent.</p>
      <div className="mt-5 space-y-4">
        <Field label="Daily goal (hours)" type="number" value={String(daily)} onChange={(value) => setDaily(Number(value))} />
        <Field label="Weekly goal (hours)" type="number" value={String(weekly)} onChange={(value) => setWeekly(Number(value))} />
        <button className="h-11 w-full rounded-xl border border-violet-400/30 bg-violet-500/15 text-sm font-semibold text-violet-200 disabled:opacity-60" disabled={saving} onClick={() => void save()} type="button">{saving ? "Saving…" : "Save goals"}</button>
      </div>
    </section>
  );
}

function Calendar({ sessions, weekStart, setWeekStart, weekDays, today, onAdd, onEdit }: { sessions: Session[]; weekStart: Date; setWeekStart: (date: Date) => void; weekDays: Date[]; today: string; onAdd: (date: string) => void; onEdit: (session: Session) => void }) {
  return (
    <section className="rounded-3xl border border-white/8 bg-[#11172b] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-violet-300">Weekly view</p><h2 className="mt-1 text-xl font-semibold">Your week</h2></div>
        <div className="flex items-center gap-2">
          <button aria-label="Previous week" className="grid size-9 place-items-center rounded-xl border border-white/10" onClick={() => setWeekStart(addDays(weekStart, -7))} type="button"><ChevronLeft className="size-4" /></button>
          <button className="h-9 rounded-xl border border-white/10 px-3 text-xs" onClick={() => setWeekStart(startOfWeek(new Date()))} type="button">This week</button>
          <button aria-label="Next week" className="grid size-9 place-items-center rounded-xl border border-white/10" onClick={() => setWeekStart(addDays(weekStart, 7))} type="button"><ChevronRight className="size-4" /></button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-2 overflow-x-auto pb-2">
        {weekDays.map((day) => {
          const date = isoDate(day);
          const daySessions = sessions.filter((session) => isoDate(new Date(session.start_time)) === date);
          return (
            <div className={cn("min-h-36 min-w-24 rounded-2xl border p-2", date === today ? "border-violet-400/50 bg-violet-500/8" : "border-white/[0.07]")} key={date}>
              <button className="w-full text-left" onClick={() => onAdd(date)} type="button">
                <p className="text-xs text-slate-500">{day.toLocaleDateString([], { weekday: "short" })}</p>
                <p className="mt-1 text-sm font-semibold">{day.getDate()}</p>
                <p className="mt-1 text-[10px] text-violet-300">+ Add</p>
              </button>
              <div className="mt-2 space-y-1">
                {daySessions.slice(0, 3).map((session) => <button className="w-full truncate rounded-lg bg-blue-500/15 px-2 py-1.5 text-left text-[10px] text-blue-200" key={session.id} onClick={() => onEdit(session)} type="button">{timeLabel(session.start_time)} {session.subject}</button>)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Tasks({ tasks, filter, setFilter, onAdd, onEdit, onDelete, onToggle }: { tasks: Task[]; filter: string; setFilter: (filter: string) => void; onAdd: () => void; onEdit: (task: Task) => void; onDelete: (id: string) => void; onToggle: (task: Task) => void }) {
  return (
    <section className="rounded-3xl border border-white/8 bg-[#11172b] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-violet-300">Assignments</p><h2 className="mt-1 text-xl font-semibold">Study tasks</h2></div>
        <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-sm" onClick={onAdd} type="button"><Plus className="size-4" /> Add task</button>
      </div>
      <div className="mt-4 flex gap-2">
        {["all", "pending", "completed"].map((item) => <button className={cn("rounded-lg px-3 py-1.5 text-xs", filter === item ? "bg-violet-500" : "bg-white/4 text-slate-400")} key={item} onClick={() => setFilter(item)} type="button">{item[0].toUpperCase() + item.slice(1)}</button>)}
      </div>
      {tasks.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-white/10 p-7 text-center text-sm text-slate-500">No tasks in this view. Add a task when you have work to do.</div> : (
        <div className="mt-4 space-y-2">
          {tasks.map((task) => (
            <div className="flex items-center gap-3 rounded-2xl border border-white/8 p-3" key={task.id}>
              <button aria-label="Toggle task" className={cn("grid size-9 shrink-0 place-items-center rounded-xl border", task.is_completed && "border-emerald-400/40 bg-emerald-400/15")} onClick={() => onToggle(task)} type="button">{task.is_completed ? <Check className="size-4 text-emerald-300" /> : null}</button>
              <div className="min-w-0 flex-1"><p className={cn("truncate text-sm font-medium", task.is_completed && "line-through opacity-60")}>{task.title}</p><p className="text-xs text-slate-500">{task.subject}{task.due_date ? ` · Due ${task.due_date}` : ""}</p></div>
              <span className="hidden rounded-full bg-white/5 px-2 py-1 text-[10px] sm:block">{task.priority}</span>
              <button aria-label="Edit task" className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10" onClick={() => onEdit(task)} type="button"><Pencil className="size-4" /></button>
              <button aria-label="Delete task" className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-red-400/10 hover:text-red-300" onClick={() => onDelete(task.id)} type="button"><Trash2 className="size-4" /></button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Analytics({ sessions, tasks, goal }: { sessions: Session[]; tasks: Task[]; goal: Goal | null }) {
  const start = startOfWeek(new Date());
  const weekSessions = sessions.filter((session) => new Date(session.start_time) >= start);
  const hours = weekSessions.reduce((sum, session) => sum + hoursBetween(session.start_time, session.end_time), 0);
  const distribution = subjects.map((subject) => ({ subject, hours: weekSessions.filter((session) => session.subject === subject).reduce((sum, session) => sum + hoursBetween(session.start_time, session.end_time), 0) })).filter((item) => item.hours > 0);
  const progress = goal?.weekly_goal_hours ? Math.min(100, Math.round(hours / goal.weekly_goal_hours * 100)) : 0;

  if (sessions.length === 0 && tasks.length === 0) return <section className="rounded-3xl border border-white/8 bg-[#11172b] p-5"><h2 className="text-xl font-semibold">Study analytics</h2><div className="mt-4 rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">Add sessions or tasks to see real progress here.</div></section>;

  return (
    <section className="rounded-3xl border border-white/8 bg-[#11172b] p-5">
      <h2 className="text-xl font-semibold">Study analytics</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/8 p-4"><p className="text-sm text-slate-500">Study time this week</p><p className="mt-2 text-3xl font-semibold">{hours.toFixed(1)}h</p><p className="mt-1 text-xs text-slate-500">{tasks.filter((task) => task.is_completed).length} tasks completed · {progress}% of weekly goal</p><div className="mt-4 h-2 rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-linear-to-r from-violet-500 to-blue-500" style={{ width: `${progress}%` }} /></div></div>
        <div className="rounded-2xl border border-white/8 p-4"><p className="text-sm font-medium">Subject distribution</p>{distribution.length === 0 ? <p className="mt-3 text-xs text-slate-500">No subject hours recorded.</p> : <div className="mt-3 space-y-3">{distribution.map((item) => <div key={item.subject}><div className="flex justify-between text-xs"><span>{item.subject}</span><span className="text-slate-500">{item.hours.toFixed(1)}h</span></div><div className="mt-1 h-1.5 rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-violet-500" style={{ width: `${hours ? item.hours / hours * 100 : 0}%` }} /></div></div>)}</div>}</div>
      </div>
    </section>
  );
}

function SessionModal({ initial, initialDate, onClose, onSaved }: { initial: Session | null; initialDate: string; onClose: () => void; onSaved: (session: Session) => void }) {
  const [subject, setSubject] = useState(initial?.subject ?? "Mathematics");
  const [topic, setTopic] = useState(initial?.topic ?? "");
  const [start, setStart] = useState(initial ? datetimeLocalValue(initial.start_time) : initialDate ? `${initialDate}T09:00` : "");
  const [end, setEnd] = useState(initial ? datetimeLocalValue(initial.end_time) : initialDate ? `${initialDate}T10:00` : "");
  const [error, setError] = useState("");

  async function save() {
    setError("");
    const response = await fetch("/api/study-planner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource: "session", id: initial?.id, subject, topic, startTime: start, endTime: end }) });
    const data = (await response.json()) as { session?: Session; error?: string };
    if (!response.ok || !data.session) { setError(data.error || "Could not save this session."); return; }
    onSaved(data.session);
  }

  return (
    <Modal title={initial ? "Edit study session" : "Add study session"} onClose={onClose}>
      <div className="space-y-4 p-5">
        <Select label="Subject" options={subjects} value={subject} onChange={setSubject} />
        <Field label="Chapter or topic" value={topic} onChange={setTopic} />
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Starts" type="datetime-local" value={start} onChange={setStart} /><Field label="Ends" type="datetime-local" value={end} onChange={setEnd} /></div>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <button className="h-11 w-full rounded-xl bg-violet-500 text-sm font-semibold" onClick={() => void save()} type="button">Save session</button>
      </div>
    </Modal>
  );
}

function TaskModal({ initial, onClose, onSaved }: { initial: Task | null; onClose: () => void; onSaved: (task: Task) => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [subject, setSubject] = useState(initial?.subject ?? "Mathematics");
  const [priority, setPriority] = useState<Task["priority"]>(initial?.priority ?? "Medium");
  const [dueDate, setDueDate] = useState(initial?.due_date ?? "");
  const [error, setError] = useState("");

  async function save() {
    setError("");
    const response = await fetch("/api/study-planner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource: "task", id: initial?.id, title, description, subject, priority, dueDate }) });
    const data = (await response.json()) as { task?: Task; error?: string };
    if (!response.ok || !data.task) { setError(data.error || "Could not save this task."); return; }
    onSaved(data.task);
  }

  return (
    <Modal title={initial ? "Edit study task" : "Add study task"} onClose={onClose}>
      <div className="space-y-4 p-5">
        <Field label="What do you need to do?" value={title} onChange={setTitle} />
        <Field label="Notes (optional)" value={description} onChange={setDescription} />
        <Select label="Subject" options={subjects} value={subject} onChange={setSubject} />
        <Select label="Priority" options={["Low", "Medium", "High"]} value={priority} onChange={(value) => setPriority(value as Task["priority"])} />
        <Field label="Due date (optional)" type="date" value={dueDate} onChange={setDueDate} />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <button className="h-11 w-full rounded-xl bg-violet-500 text-sm font-semibold" onClick={() => void save()} type="button">Save task</button>
      </div>
    </Modal>
  );
}

function AiModal({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (
    sessions: PlanSession[],
    dailyGoalHours: number,
    weeklyGoalHours: number,
  ) => Promise<void>;
}) {
  const [classLevel, setClassLevel] = useState(10);
  const [chosen, setChosen] = useState(["Mathematics"]);
  const [hours, setHours] = useState(3);
  const [preferred, setPreferred] = useState("Evening");
  const [examDate, setExamDate] = useState("");
  const [weak, setWeak] = useState("");
  const [days, setDays] = useState(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
  const [plan, setPlan] = useState<{ summary: string; sessions: PlanSession[] } | null>(null);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const allDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  async function generate() {
    setGenerating(true);
    setError("");
    const response = await fetch("/api/study-planner/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classLevel, subjects: chosen, hoursPerDay: hours, preferredTime: preferred, examDate, weakSubjects: weak, availableDays: days }) });
    const data = (await response.json()) as { summary?: string; sessions?: PlanSession[]; error?: string };
    setGenerating(false);
    if (!response.ok || !data.sessions) { setError(data.error || "Plan could not be generated."); return; }
    setPlan({ summary: data.summary || "Your personalized plan.", sessions: data.sessions });
  }

  return (
    <Modal title="Generate My AI Study Plan" onClose={onClose}>
      {!plan ? (
        <div className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2"><Select label="Class" options={["9", "10", "11", "12"]} value={String(classLevel)} onChange={(value) => setClassLevel(Number(value))} /><Select label="Preferred time" options={["Morning", "Afternoon", "Evening"]} value={preferred} onChange={setPreferred} /></div>
          <fieldset><legend className="mb-2 text-sm font-medium">Subjects</legend><div className="grid grid-cols-2 gap-2">{subjects.map((subject) => <label className={cn("rounded-xl border px-3 py-2 text-xs", chosen.includes(subject) ? "border-violet-400 bg-violet-500/15" : "border-white/10")} key={subject}><input checked={chosen.includes(subject)} className="mr-2" onChange={() => setChosen((items) => items.includes(subject) ? items.filter((item) => item !== subject) : [...items, subject])} type="checkbox" />{subject}</label>)}</div></fieldset>
          <Field label="Available hours per day" type="number" value={String(hours)} onChange={(value) => setHours(Number(value))} />
          <Field label="Exam date (optional)" type="date" value={examDate} onChange={setExamDate} />
          <Field label="Weak subjects or difficult chapters" value={weak} onChange={setWeak} />
          <fieldset><legend className="mb-2 text-sm font-medium">Available days</legend><div className="flex flex-wrap gap-2">{allDays.map((day) => <button className={cn("rounded-lg border px-2 py-1 text-xs", days.includes(day) ? "border-violet-400 bg-violet-500/15" : "border-white/10")} key={day} onClick={() => setDays((items) => items.includes(day) ? items.filter((item) => item !== day) : [...items, day])} type="button">{day.slice(0, 3)}</button>)}</div></fieldset>
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <button className="h-11 w-full rounded-xl bg-linear-to-r from-violet-500 to-blue-500 text-sm font-semibold disabled:opacity-60" disabled={generating || chosen.length === 0} onClick={() => void generate()} type="button">{generating ? "Creating plan…" : "Create my plan"}</button>
        </div>
      ) : (
        <div className="space-y-4 p-5">
          <div className="rounded-2xl border border-violet-400/20 bg-violet-500/8 p-4">
            <p className="text-sm font-semibold text-violet-200">Plan ready — review it before saving</p>
            <p className="mt-1 text-sm leading-6 text-slate-300">{plan.summary}</p>
            <p className="mt-3 text-xs text-slate-400">
              Saving adds every study session to your calendar and one to-do to Tasks.
            </p>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {plan.sessions
              .filter((session) => session.kind !== "Break")
              .map((session, index) => (
                <div className="rounded-xl border border-white/8 p-3" key={`${session.date}-${index}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{session.subject}</p>
                      <p className="mt-1 text-xs text-slate-500">{session.topic}</p>
                    </div>
                    <span className="rounded-full bg-violet-500/15 px-2 py-1 text-[10px] text-violet-200">{session.kind || "Study"}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{session.date} · {session.startTime}–{session.endTime}</p>
                </div>
              ))}
          </div>
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <div className="flex gap-2">
            <button className="h-11 flex-1 rounded-xl border border-white/10 text-sm" disabled={saving} onClick={() => setPlan(null)} type="button">Change inputs</button>
            <button
              className="h-11 flex-1 rounded-xl bg-violet-500 text-sm font-semibold disabled:opacity-60"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                setError("");
                try {
                  await onSaved(plan.sessions, hours, hours * days.length);
                } catch (caught) {
                  setError(caught instanceof Error ? caught.message : "The plan could not be saved.");
                } finally {
                  setSaving(false);
                }
              }}
              type="button"
            >
              {saving ? "Saving plan…" : "Save plan to sessions & to-dos"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

