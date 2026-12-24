import {
  Atom,
  BrainCircuit,
  FileQuestion,
  FolderOpen,
  GraduationCap,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const featureItems = [
  {
    id: "ai-study-assistant",
    title: "AI Study Assistant",
    description:
      "Get clear, step-by-step explanations whenever a lesson gets challenging.",
    icon: BrainCircuit,
  },
  {
    id: "study-materials",
    title: "Study Materials",
    description:
      "Explore focused notes and guides to help you understand the essentials.",
    icon: FolderOpen,
  },
  {
    id: "past-papers",
    title: "Past Papers",
    description:
      "Build exam confidence by practicing with questions from past papers.",
    icon: GraduationCap,
  },
  {
    id: "ai-quiz-generator",
    title: "AI Quiz Generator",
    description:
      "Reinforce what you have learned with practice questions on your topics.",
    icon: FileQuestion,
  },
] satisfies FeatureItem[];

interface LearningStep {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const learningSteps: LearningStep[] = [
  {
    title: "Create your account",
    description:
      "Set up your learning space and choose what you want to work toward.",
    icon: GraduationCap,
  },
  {
    title: "Choose your class and subject",
    description:
      "Focus your study sessions on the classes and subjects that matter to you.",
    icon: Atom,
  },
  {
    title: "Learn with AI and practice",
    description:
      "Review materials, get help with tricky topics, and prepare through practice.",
    icon: Sparkles,
  },
];

interface BenefitItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const benefitItems: BenefitItem[] = [
  {
    title: "Personalized learning",
    description:
      "Study at your pace with support shaped around your learning goals.",
    icon: Target,
  },
  {
    title: "Easy access to materials",
    description:
      "Keep useful study resources close by when it is time to focus.",
    icon: FolderOpen,
  },
  {
    title: "Confident exam preparation",
    description:
      "Use past-paper practice to get comfortable with exam-style questions.",
    icon: GraduationCap,
  },
  {
    title: "AI-powered assistance",
    description:
      "Get a helpful starting point when you need a concept explained clearly.",
    icon: BrainCircuit,
  },
];
