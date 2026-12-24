import type { User } from "@supabase/supabase-js";

export interface StudentProfile {
  classLabel: string;
  classValue: string;
  createdAt: string;
  email: string;
  fullName: string;
  fullNameValue: string;
  initials: string;
  username: string;
}

const availableClassLevels = new Set(["9", "10", "11", "12"]);

function readClassValue(user: User) {
  const rawClass = user.user_metadata.class ?? user.user_metadata.class_level;
  const value =
    typeof rawClass === "number" ? String(rawClass) : String(rawClass ?? "");
  const match = value.trim().match(/^(?:class\s*)?(9|10|11|12)$/i);

  return match && availableClassLevels.has(match[1]) ? match[1] : "";
}

function createInitials(fullName: string) {
  const words = fullName.trim().split(/\s+/).filter(Boolean);

  if (words.length > 1) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }

  return (words[0]?.slice(0, 2) || "ST").toUpperCase();
}

export function getStudentProfile(user: User): StudentProfile {
  const metadataName =
    typeof user.user_metadata.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const fullName = metadataName || "Student";
  const username =
    typeof user.user_metadata.username === "string"
      ? user.user_metadata.username.trim()
      : "";
  const classValue = readClassValue(user);

  return {
    classLabel: classValue ? `Class ${classValue}` : "Class not set",
    classValue,
    createdAt: user.created_at,
    email: user.email || "Email unavailable",
    fullName,
    fullNameValue: metadataName,
    initials: createInitials(fullName),
    username,
  };
}
