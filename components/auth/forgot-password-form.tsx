"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button, Input } from "@/components/ui";
import { FormMessage } from "./form-message";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const isEmailValid = emailPattern.test(email.trim());
  const emailError =
    submitted || touched
      ? !email.trim()
        ? "Enter your email address."
        : !isEmailValid
          ? "Enter a valid email address."
          : undefined
      : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setNotice(null);

    if (!isEmailValid) {
      return;
    }

    setNotice("Password reset is not connected yet. No email was sent.");
  }

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit}>
      {notice ? <FormMessage message={notice} variant="info" /> : null}
      <Input
        autoComplete="email"
        error={emailError}
        helperText="Enter the email address you use for your account."
        label="Email address"
        name="email"
        onBlur={() => setTouched(true)}
        onChange={(event) => {
          setEmail(event.target.value);
          setNotice(null);
        }}
        placeholder="you@example.com"
        required
        type="email"
        value={email}
      />
      <Button className="w-full" disabled={!isEmailValid} size="lg" type="submit">
        Reset password
      </Button>
      <p className="text-center text-sm">
        <Link
          className="font-medium text-primary transition-colors hover:text-violet-300"
          href="/login"
        >
          Back to login
        </Link>
      </p>
    </form>
  );
}
