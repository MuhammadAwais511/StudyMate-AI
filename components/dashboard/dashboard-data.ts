import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Library,
  Settings,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface DashboardNavigationItem {
  label: string;
  href?: string;
  icon: LucideIcon;
}

export const primaryNavigation: DashboardNavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "AI Study Assistant",
    href: "/dashboard/ai-assistant",
    icon: BrainCircuit,
  },
  {
    label: "Study Materials",
    href: "/dashboard/study-materials",
    icon: BookOpen,
  },
  {
    label: "Past Papers",
    href: "/dashboard/past-papers",
    icon: FileText,
  },
  {
    label: "AI Quiz Generator",
    href: "/dashboard/quiz-generator",
    icon: ClipboardCheck,
  },
  {
    label: "Study Planner",
    href: "/dashboard/study-planner",
    icon: CalendarDays,
  },
];

export const accountNavigation: DashboardNavigationItem[] = [
  { label: "My Library", href: "/dashboard/my-library", icon: Library },
  { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export const dashboardStats = [
  {
    title: "Study materials available",
    value: "24",
    description: "Sample catalog count",
    icon: BookOpen,
    iconColor: "text-violet-300",
    iconBackground: "bg-primary/15",
  },
  {
    title: "Past papers available",
    value: "18",
    description: "Sample catalog count",
    icon: FileText,
    iconColor: "text-blue-300",
    iconBackground: "bg-accent/15",
  },
  {
    title: "Quizzes completed",
    value: "06",
    description: "Sample completion count",
    icon: ClipboardCheck,
    iconColor: "text-emerald-300",
    iconBackground: "bg-success/10",
  },
  {
    title: "Study progress",
    value: "68%",
    description: "Sample weekly goal progress",
    icon: BarChart3,
    iconColor: "text-amber-200",
    iconBackground: "bg-warning/10",
    progress: 68,
  },
];

export const quickActions = [
  {
    title: "Ask AI Tutor",
    description: "Get help with a topic or question.",
    icon: BrainCircuit,
    iconColor: "text-violet-300",
    iconBackground: "bg-primary/15",
    href: "/dashboard/ai-assistant",
  },
  {
    title: "Explore Study Materials",
    description: "Browse notes and learning resources.",
    icon: BookOpen,
    iconColor: "text-blue-300",
    iconBackground: "bg-accent/15",
    href: "/dashboard/study-materials",
  },
  {
    title: "Practice Past Papers",
    description: "Prepare with exam-style questions.",
    icon: FileText,
    iconColor: "text-emerald-300",
    iconBackground: "bg-success/10",
    href: "/dashboard/past-papers",
  },
  {
    title: "Generate AI Quiz",
    description: "Build a practice quiz for a subject.",
    icon: ClipboardCheck,
    iconColor: "text-amber-200",
    iconBackground: "bg-warning/10",
    href: "/dashboard/quiz-generator",
  },
];

export const recentActivities = [
  {
    title: "Reviewed cell structure notes",
    category: "Study materials",
    dateTime: "2026-12-22T09:40",
    dateLabel: "Today · 9:40 AM",
    icon: BookOpen,
    iconColor: "text-violet-300",
    iconBackground: "bg-primary/15",
  },
  {
    title: "Opened Algebra practice paper",
    category: "Past papers",
    dateTime: "2026-12-21T16:15",
    dateLabel: "Yesterday · 4:15 PM",
    icon: FileText,
    iconColor: "text-blue-300",
    iconBackground: "bg-accent/15",
  },
  {
    title: "Completed a sample Biology quiz",
    category: "Quiz practice",
    dateTime: "2026-12-20T11:05",
    dateLabel: "Dec 20 · 11:05 AM",
    icon: ClipboardCheck,
    iconColor: "text-emerald-300",
    iconBackground: "bg-success/10",
  },
];

export const upcomingExams = [
  {
    subject: "Biology",
    examDate: "January 8, 2027",
    countdown: "17 days left",
    preparation: 62,
    color: "bg-primary",
  },
  {
    subject: "Mathematics",
    examDate: "January 15, 2027",
    countdown: "24 days left",
    preparation: 45,
    color: "bg-accent",
  },
];
