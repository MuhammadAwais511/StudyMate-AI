"use client";

import {
  Bell,
  Brush,
  ChevronRight,
  GraduationCap,
  LockKeyhole,
  Palette,
  Settings2,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { FormMessage } from "@/components/auth/form-message";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

type Category =
  | "profile"
  | "academic"
  | "appearance"
  | "notifications"
  | "security"
  | "general"
  | "account";

interface PreferenceRow {
  preferred_class: number | null;
  preferred_board: string;
  preferred_subjects: string[];
  academic_preferences: string;
  theme: "dark" | "light" | "system";
  language: string;
  timezone: string;
  date_format: string;
  study_reminders_enabled: boolean;
  task_reminders_enabled: boolean;
  exam_reminders_enabled: boolean;
  goal_reminders_enabled: boolean;
}

interface SettingsWorkspaceProps {
  avatarUrl: string | null;
  email: string;
  isPasswordAccount: boolean;
  preferences: PreferenceRow | null;
  profile: {
    fullName: string;
    username: string;
    classLevel: string;
  };
  userId: string;
}

const defaults: PreferenceRow = {
  preferred_class: null,
  preferred_board: "",
  preferred_subjects: [],
  academic_preferences: "",
  theme: "system",
  language: "English",
  timezone: "UTC",
  date_format: "DD/MM/YYYY",
  study_reminders_enabled: true,
  task_reminders_enabled: true,
  exam_reminders_enabled: true,
  goal_reminders_enabled: true,
};

const categories: {
  id: Category;
  label: string;
  description: string;
  icon: typeof UserRound;
}[] = [
  { id: "profile", label: "Profile", description: "Personal information", icon: UserRound },
  { id: "academic", label: "Academic Preferences", description: "Class and subjects", icon: GraduationCap },
  { id: "appearance", label: "Appearance", description: "Theme and display", icon: Palette },
  { id: "notifications", label: "Notifications", description: "Reminder preferences", icon: Bell },
  { id: "security", label: "Security", description: "Password and sessions", icon: LockKeyhole },
  { id: "general", label: "General Preferences", description: "Language and region", icon: Settings2 },
  { id: "account", label: "Account Management", description: "Sign out and deletion", icon: ShieldAlert },
];

const selectStyles =
  "w-full rounded-md border border-border bg-background-secondary px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25";

export function SettingsWorkspace({
  avatarUrl,
  email,
  isPasswordAccount,
  preferences,
  profile,
  userId,
}: SettingsWorkspaceProps) {
  const [active, setActive] = useState<Category>("profile");
  const [notice, setNotice] = useState<{ message: string; variant: "success" | "error" } | null>(null);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState(profile.fullName);
  const [profileClass, setProfileClass] = useState(profile.classLevel);
  const [prefs, setPrefs] = useState<PreferenceRow>({
    ...defaults,
    ...preferences,
    preferred_class: preferences?.preferred_class ?? (profile.classLevel ? Number(profile.classLevel) : null),
  });
  const [subjects, setSubjects] = useState((preferences?.preferred_subjects ?? []).join(", "));
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const router = useRouter();
  const { signOut } = useAuth();

  function notify(message: string, variant: "success" | "error" = "success") {
    setNotice({ message, variant });
  }

  async function savePreferences(updates: Partial<PreferenceRow>, message: string) {
    setSaving(true);
    setNotice(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const next = { ...prefs, ...updates };
      const { error } = await supabase.from("user_preferences").upsert(
        { user_id: userId, ...next },
        { onConflict: "user_id" },
      );
      if (error) throw error;
      setPrefs(next);
      notify(message);
    } catch {
      notify("We couldn't save those settings. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!fullName.trim() || fullName.trim().length > 100) {
      notify("Enter a full name of 100 characters or fewer.", "error");
      return;
    }
    if (!["9", "10", "11", "12"].includes(profileClass)) {
      notify("Choose a valid class.", "error");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("Missing session");
      const { error: authError } = await supabase.auth.updateUser({
        data: { ...data.user.user_metadata, full_name: fullName.trim(), class: profileClass },
      });
      if (authError) throw authError;
      const { error: profileError } = await supabase.from("profiles").update({
        full_name: fullName.trim(),
        class_level: profileClass,
        updated_at: new Date().toISOString(),
      }).eq("id", userId);
      if (profileError) throw profileError;
      notify("Profile updated.");
      router.refresh();
    } catch {
      notify("We couldn't update your profile. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveAcademic(event: FormEvent) {
    event.preventDefault();
    const parsedSubjects = subjects
      .split(",")
      .map((subject) => subject.trim())
      .filter(Boolean)
      .slice(0, 20);
    await savePreferences(
      { preferred_subjects: parsedSubjects },
      "Academic preferences saved.",
    );
  }

  async function updatePassword(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      notify("Use at least 8 characters for your new password.", "error");
      return;
    }
    if (password !== confirmPassword) {
      notify("Your passwords do not match.", "error");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const { error } = await createSupabaseBrowserClient().auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirmPassword("");
      notify("Password updated.");
    } catch {
      notify("We couldn't update your password. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function requestAccountDeletion() {
    if (deleteConfirmation !== "DELETE") {
      notify('Type DELETE to confirm an account deletion request.', "error");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const { error } = await createSupabaseBrowserClient()
        .from("account_deletion_requests")
        .insert({ user_id: userId });
      if (error) throw error;
      setDeleteConfirmation("");
      notify("Deletion request submitted. An administrator will review it.");
    } catch {
      notify("We couldn't submit the deletion request.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSaving(true);
    const error = await signOut();
    setSaving(false);
    if (error) {
      notify("We couldn't sign you out. Please try again.", "error");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  function applyTheme(theme: "dark" | "light" | "system") {
    localStorage.setItem("studymate-theme", theme);
    const resolved =
      theme === "system"
        ? window.matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark"
        : theme;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Account</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-secondary">Manage your account, preferences, and security.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Card className="overflow-hidden p-2 lg:sticky lg:top-24">
          <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1" aria-label="Settings">
            {categories.map(({ id, label, description, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setActive(id); setNotice(null); }}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  active === id ? "bg-primary/15 text-violet-200" : "text-secondary hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{label}</span>
                  <span className="hidden text-xs text-secondary lg:block">{description}</span>
                </span>
                <ChevronRight className="hidden size-4 lg:block" aria-hidden="true" />
              </button>
            ))}
          </nav>
        </Card>

        <Card className="min-w-0 p-5 sm:p-7">
          {notice ? <div className="mb-5"><FormMessage message={notice.message} variant={notice.variant} /></div> : null}

          {active === "profile" ? (
            <form onSubmit={saveProfile} className="space-y-5">
              <SectionHeading icon={UserRound} title="Profile" description="Update the information shown across your account." />
              <div className="flex items-center gap-4">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="" className="size-16 rounded-full object-cover" src={avatarUrl} />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-full bg-primary/20 text-xl font-semibold">{fullName.slice(0, 2).toUpperCase()}</span>
                )}
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{fullName || "Student"}</p>
                  <p className="truncate text-sm text-secondary">{email}</p>
                  {avatarUrl ? null : <p className="mt-1 text-xs text-secondary">Profile picture uploads are not configured.</p>}
                </div>
              </div>
              <Input label="Full name" value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={100} required />
              <Input label="Email address" value={email} readOnly helperText="Email changes require a secure Supabase account flow." />
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="settings-profile-class">Class</label>
                <select id="settings-profile-class" className={selectStyles} value={profileClass} onChange={(event) => setProfileClass(event.target.value)}>
                  <option value="">Select class</option>{[9,10,11,12].map((value) => <option key={value} value={value}>Class {value}</option>)}
                </select>
              </div>
              <ActionButtons saving={saving} onCancel={() => { setFullName(profile.fullName); setProfileClass(profile.classLevel); }} />
            </form>
          ) : null}

          {active === "academic" ? (
            <form onSubmit={saveAcademic} className="space-y-5">
              <SectionHeading icon={GraduationCap} title="Academic Preferences" description="These preferences will be available to learning features." />
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="preferred-class">Class</label>
                <select id="preferred-class" className={selectStyles} value={prefs.preferred_class ?? ""} onChange={(event) => setPrefs({ ...prefs, preferred_class: event.target.value ? Number(event.target.value) : null })}>
                  <option value="">Not set</option>{[9,10,11,12].map((value) => <option key={value} value={value}>Class {value}</option>)}
                </select>
              </div>
              <Input label="Educational board" value={prefs.preferred_board} onChange={(event) => setPrefs({ ...prefs, preferred_board: event.target.value })} placeholder="e.g. Cambridge, Federal Board" />
              <Input label="Preferred subjects" value={subjects} onChange={(event) => setSubjects(event.target.value)} helperText="Separate subjects with commas." placeholder="Mathematics, Biology" />
              <Textarea label="Academic preferences" value={prefs.academic_preferences} onChange={(event) => setPrefs({ ...prefs, academic_preferences: event.target.value })} helperText="Goals, study level, or areas you want to prioritize." />
              <ActionButtons saving={saving} onCancel={() => { setPrefs((current) => ({ ...current, preferred_class: preferences?.preferred_class ?? null, preferred_board: preferences?.preferred_board ?? "", academic_preferences: preferences?.academic_preferences ?? "" })); setSubjects((preferences?.preferred_subjects ?? []).join(", ")); }} />
            </form>
          ) : null}

          {active === "appearance" ? (
            <div className="space-y-5">
              <SectionHeading icon={Brush} title="Appearance" description="Choose how StudyMate AI appears across the dashboard." />
              <div className="grid gap-3 sm:grid-cols-3">
                {(["dark", "light", "system"] as const).map((theme) => (
                  <button key={theme} type="button" onClick={() => setPrefs({ ...prefs, theme })} className={`rounded-xl border p-4 text-left ${prefs.theme === theme ? "border-primary bg-primary/10" : "border-border bg-background-secondary"}`}>
                    <span className="block text-sm font-medium capitalize">{theme === "system" ? "System default" : `${theme} mode`}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Button disabled={saving} type="button" onClick={async () => { applyTheme(prefs.theme); await savePreferences({ theme: prefs.theme }, "Appearance preference saved."); }}>Save changes</Button>
              </div>
            </div>
          ) : null}

          {active === "notifications" ? (
            <div className="space-y-5">
              <SectionHeading icon={Bell} title="Notifications" description="Preferences are stored. Notification delivery is only available if the project has a notification service." />
              {([
                ["study_reminders_enabled", "Study session reminders"],
                ["task_reminders_enabled", "Task deadline reminders"],
                ["exam_reminders_enabled", "Upcoming exam reminders"],
                ["goal_reminders_enabled", "Study goal reminders"],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                  <span className="text-sm font-medium">{label}</span>
                  <input type="checkbox" checked={prefs[key]} onChange={(event) => setPrefs({ ...prefs, [key]: event.target.checked })} className="size-5 accent-primary" />
                </label>
              ))}
              <ActionButtons saving={saving} onSave={() => savePreferences(prefs, "Notification preferences saved.")} />
            </div>
          ) : null}

          {active === "security" ? (
            isPasswordAccount ? (
              <form onSubmit={updatePassword} className="space-y-5">
                <SectionHeading icon={LockKeyhole} title="Security" description="Change your password securely through Supabase Auth." />
                <Input label="New password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                <Input label="Confirm new password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
                <ActionButtons saving={saving} onCancel={() => { setPassword(""); setConfirmPassword(""); }} />
              </form>
            ) : (
              <div className="space-y-4">
                <SectionHeading icon={LockKeyhole} title="Security" description="Password management for this account may be handled by Google." />
                <p className="rounded-lg border border-border bg-background-secondary p-4 text-sm leading-6 text-secondary">This account is associated with Google OAuth. StudyMate AI does not store or manage a separate password for it.</p>
              </div>
            )
          ) : null}

          {active === "general" ? (
            <div className="space-y-5">
              <SectionHeading icon={Settings2} title="General Preferences" description="Regional preferences are stored and do not claim app-wide translation support." />
              <div className="space-y-1.5"><label className="text-sm font-medium" htmlFor="language">Preferred language</label><select id="language" className={selectStyles} value={prefs.language} onChange={(event) => setPrefs({ ...prefs, language: event.target.value })}><option>English</option></select><p className="text-xs text-secondary">Only the stored preference is supported; application translation is not enabled.</p></div>
              <Input label="Timezone" value={prefs.timezone} onChange={(event) => setPrefs({ ...prefs, timezone: event.target.value })} />
              <div className="space-y-1.5"><label className="text-sm font-medium" htmlFor="date-format">Date format</label><select id="date-format" className={selectStyles} value={prefs.date_format} onChange={(event) => setPrefs({ ...prefs, date_format: event.target.value })}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></div>
              <ActionButtons saving={saving} onSave={() => savePreferences(prefs, "General preferences saved.")} />
            </div>
          ) : null}

          {active === "account" ? (
            <div className="space-y-6">
              <SectionHeading icon={ShieldAlert} title="Account Management" description="Review account actions carefully." />
              <div className="rounded-lg border border-border p-4"><p className="text-xs uppercase tracking-wide text-secondary">Signed in as</p><p className="mt-1 break-all text-sm font-medium">{email}</p></div>
              <Button disabled={saving} variant="outline" type="button" onClick={handleSignOut}>Sign out</Button>
              <div className="border-t border-border pt-6">
                <h3 className="font-semibold text-danger">Delete account</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">This app does not perform browser-side deletion. Submit a request for secure server-side review instead.</p>
                <Input className="mt-4" label='Type DELETE to confirm' value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} />
                <Button className="mt-4" disabled={saving} variant="secondary" type="button" onClick={requestAccountDeletion}>Request account deletion</Button>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description }: { icon: typeof UserRound; title: string; description: string }) {
  return (
    <div className="border-b border-border pb-5">
      <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/15 text-violet-300"><Icon className="size-5" aria-hidden="true" /></span><h2 className="text-lg font-semibold">{title}</h2></div>
      <p className="mt-3 text-sm leading-6 text-secondary">{description}</p>
    </div>
  );
}

function ActionButtons({ saving, onCancel, onSave }: { saving: boolean; onCancel?: () => void; onSave?: () => void }) {
  return (
    <div className="flex flex-wrap gap-3 border-t border-border pt-5">
      {onCancel ? <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>Cancel</Button> : null}
      {onSave ? <Button type="button" disabled={saving} onClick={onSave}>{saving ? "Saving..." : "Save changes"}</Button> : <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>}
    </div>
  );
}
