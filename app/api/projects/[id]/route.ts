import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || !userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { id } = await context.params;
  const { data: project, error: projectError } = await supabase.from("projects")
    .select("id,title,owner_id").eq("id", id).eq("owner_id", userId).maybeSingle();
  if (projectError || !project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const { data: version, error: versionError } = await supabase.from("project_versions")
    .select("id,version_number,prompt,generated_html,created_at")
    .eq("project_id", project.id).order("version_number", { ascending: false }).limit(1).maybeSingle();
  if (versionError || !version) return NextResponse.json({ error: "Project version not found." }, { status: 404 });

  return NextResponse.json({ project: { id: project.id, title: project.title }, version });
}
