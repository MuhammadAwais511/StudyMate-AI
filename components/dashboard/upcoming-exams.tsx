import { CalendarDays } from "lucide-react";

import { Card } from "@/components/ui";
import { DashboardSectionHeading } from "@/components/dashboard/dashboard-section-heading";

export function UpcomingExams() {
  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <DashboardSectionHeading
        description="Your account does not have an exam schedule yet."
        title="Upcoming exams"
      />
      <div className="rounded-xl border border-dashed border-border p-6 text-center">
        <CalendarDays className="mx-auto size-5 text-secondary" />
        <p className="mt-3 text-sm font-medium">No exam schedule configured</p>
        <p className="mt-1 text-xs leading-5 text-secondary">
          Real exam dates can appear here when an exam schedule is added.
        </p>
      </div>
    </Card>
  );
}
