import {
  BookOpen,
  BrainCircuit,
  CalendarDays,
  ClipboardCheck,
  FileText,
} from "lucide-react";

export const navigationLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
] as const;

export const studyToolLinks = [
  {
    label: "AI Assistant",
    href: "/dashboard/ai-assistant",
    icon: BrainCircuit,
  },
  {
    label: "Study Materials",
    href: "/dashboard/study-materials",
    icon: BookOpen,
  },
  { label: "Past Papers", href: "/dashboard/past-papers", icon: FileText },
  {
    label: "AI Quiz Generator",
    href: "/dashboard/quiz-generator",
    icon: ClipboardCheck,
  },
  { label: "Study Planner", href: "/dashboard/study-planner", icon: CalendarDays },
] as const;
