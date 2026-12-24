"use client";

import { useActionState } from "react";

import { updateStudentProfile } from "@/app/dashboard/profile/actions";
import { FormMessage } from "@/components/auth/form-message";
import { Button, Input } from "@/components/ui";
import type { StudentProfile } from "@/utils/supabase/profile";

interface ProfileFormProps {
  profile: StudentProfile;
}

const classSelectStyles =
  "w-full rounded-md border border-border bg-background-secondary px-3 py-2 text-sm text-foreground shadow-sm transition-[border-color,box-shadow] duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none";

export function ProfileForm({ profile }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateStudentProfile,
    null,
  );

  return (
    <form
      action={formAction}
      aria-busy={isPending}
      className="space-y-5"
    >
      {state ? (
        <FormMessage message={state.message} variant={state.variant} />
      ) : null}
      <Input
        autoComplete="username"
        defaultValue={profile.username}
        label="Username"
        maxLength={30}
        name="username"
        pattern="[a-zA-Z0-9_.-]{3,30}"
        placeholder="Your username"
        required
      />
      <Input
        autoComplete="name"
        defaultValue={profile.fullNameValue}
        label="Full name"
        maxLength={100}
        name="fullName"
        placeholder="Your full name"
        required
      />
      <div className="space-y-1.5">
        <label
          className="text-sm font-medium text-foreground"
          htmlFor="profile-class"
        >
          Class
        </label>
        <select
          className={classSelectStyles}
          defaultValue={profile.classValue}
          id="profile-class"
          name="class"
          required
        >
          <option className="bg-background-secondary" value="">
            Select your class
          </option>
          <option className="bg-background-secondary" value="9">
            Class 9
          </option>
          <option className="bg-background-secondary" value="10">
            Class 10
          </option>
          <option className="bg-background-secondary" value="11">
            Class 11
          </option>
          <option className="bg-background-secondary" value="12">
            Class 12
          </option>
        </select>
      </div>
      <p className="text-sm leading-6 text-secondary">
        Your email address is managed by Supabase Auth and can’t be changed here.
      </p>
      <Button className="w-full sm:w-auto" disabled={isPending} type="submit">
        {isPending ? "Saving profile..." : "Save changes"}
      </Button>
    </form>
  );
}
