import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || !userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { data, error } = await supabase.from("projects")
    .select("id,title,description,prompt_template_id,created_at,updated_at")
    .eq("owner_id", userId).order("updated_at", { ascending: false }).limit(50);
  if (error) return NextResponse.json({ error: "Could not load your projects." }, { status: 500 });
  return NextResponse.json({ projects: data });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || !userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415 });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 1_100_000) return NextResponse.json({ error: "Request body is too large." }, { status: 413 });

  let body: { title?: unknown; description?: unknown; templateId?: unknown; html?: unknown; prompt?: unknown };
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 1_100_000) return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    body = JSON.parse(rawBody);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid object");
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 4000) : "";
  const templateId = typeof body.templateId === "string" ? body.templateId.slice(0, 100) : null;
  const html = typeof body.html === "string" ? body.html : "";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 4000) : "";
  if (body.description !== undefined && typeof body.description !== "string") return NextResponse.json({ error: "Description must be text." }, { status: 400 });
  if (body.templateId !== undefined && body.templateId !== null && typeof body.templateId !== "string") return NextResponse.json({ error: "Template ID must be text." }, { status: 400 });
  if (body.prompt !== undefined && typeof body.prompt !== "string") return NextResponse.json({ error: "Prompt must be text." }, { status: 400 });
  if (!title || !html || html.length > 1_000_000) {
    return NextResponse.json({ error: "A project title and valid HTML (up to 1 MB) are required." }, { status: 400 });
  }

  const { data: project, error: projectError } = await supabase.from("projects")
    .insert({ owner_id: userId, title, description, prompt_template_id: templateId })
    .select("id,title,description,prompt_template_id,created_at,updated_at").single();
  if (projectError || !project) return NextResponse.json({ error: "Could not save this project." }, { status: 500 });

  const { error: versionError } = await supabase.from("project_versions").insert({
    project_id: project.id, version_number: 1, prompt, generated_html: html,
  });
  if (versionError) {
    await supabase.from("projects").delete().eq("id", project.id).eq("owner_id", userId);
    return NextResponse.json({ error: "Project was not saved. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ project }, { status: 201 });
}
