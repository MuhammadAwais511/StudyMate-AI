import { NextResponse } from "next/server";

import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { createSupabaseServerClient } from "@/utils/supabase/server";

export async function GET() {
  await requireAuthenticatedUser();
  const supabase = await createSupabaseServerClient();
  const { count: studyMaterialCount, error: studyMaterialError } = await supabase
    .from("study_materials")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true);

  if (studyMaterialError) {
    console.error("Dashboard study material count failed", studyMaterialError);
    return NextResponse.json(
      { error: "Dashboard statistics could not be loaded." },
      { status: 502 },
    );
  }

  const { count: pastPaperCount, error: pastPaperError } = await supabase
    .from("past_papers")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true);

  if (pastPaperError) {
    console.error("Dashboard past paper count failed", pastPaperError);
    return NextResponse.json(
      { error: "Dashboard statistics could not be loaded." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    studyMaterials: studyMaterialCount ?? 0,
    pastPapers: pastPaperCount ?? 0,
  });
}
