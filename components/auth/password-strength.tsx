interface PasswordStrengthProps {
  password: string;
}

const criteria = [
  (password: string) => password.length >= 8,
  (password: string) => /[a-z]/.test(password) && /[A-Z]/.test(password),
  (password: string) => /\d/.test(password),
  (password: string) => /[^A-Za-z0-9]/.test(password),
];

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const score = criteria.filter((meetsCriterion) =>
    meetsCriterion(password),
  ).length;
  const strength =
    score < 2 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
  const strengthDescription = password
    ? `${strength} password strength`
    : "No password entered";
  const activeColor =
    score < 2 ? "bg-danger" : score === 2 ? "bg-warning" : "bg-success";

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex items-center gap-3">
        <div
          aria-label="Password strength"
          aria-valuemax={criteria.length}
          aria-valuemin={0}
          aria-valuenow={score}
          aria-valuetext={strengthDescription}
          className="grid flex-1 grid-cols-4 gap-1"
          role="meter"
        >
          {criteria.map((_, index) => (
            <span
              aria-hidden="true"
              className={`h-1 rounded-full transition-colors ${score > index ? activeColor : "bg-white/10"}`}
              key={index}
            />
          ))}
        </div>
        <span className="min-w-10 text-right text-xs text-secondary">
          {password ? strength : "—"}
        </span>
      </div>
      <p className="text-xs leading-5 text-secondary">
        Use at least 8 characters. A mix of cases, numbers, and symbols makes
        it stronger.
      </p>
    </div>
  );
}
