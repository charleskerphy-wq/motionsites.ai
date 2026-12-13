import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const RAW_PROMPTS = "https://raw.githubusercontent.com/charleskerphy-wq/motionsites.ai/main/prompts/";
const MAX_BRIEF_LENGTH = 4000;
const MAX_TEMPLATE_LENGTH = 45000;
const MAX_REQUEST_BYTES = 16_384;

function cleanGeneratedHtml(value: string) {
  return value.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```$/, "");
}

export async function POST(request: Request) {
  // Never expose a billable provider operation to anonymous callers.
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims?.sub) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (process.env.DERILUM_GENERATION_ENABLED !== "true") {
    return NextResponse.json(
      { error: "AI generation is not enabled yet. Finish account protection and configure the AI provider before opening generation to users." },
      { status: 503 },
    );
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "The AI provider is not configured on the server." }, { status: 503 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415 });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
  }

  let body: { brief?: unknown; templateId?: unknown };
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
      return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
    }
    body = parsed as { brief?: unknown; templateId?: unknown };
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const brief = typeof body.brief === "string" ? body.brief.trim() : "";
  const templateId = typeof body.templateId === "string" ? body.templateId : "";
  if (brief.length < 12 || brief.length > MAX_BRIEF_LENGTH) {
    return NextResponse.json({ error: "Describe your website in 12 to 4,000 characters." }, { status: 400 });
  }
  if (!/^[a-zA-Z0-9._-]{1,100}$/.test(templateId)) {
    return NextResponse.json({ error: "Choose a valid prompt-library template." }, { status: 400 });
  }

  try {
    const templateResponse = await fetch(`${RAW_PROMPTS}${encodeURIComponent(templateId)}.md`, { next: { revalidate: 3600 } });
    if (!templateResponse.ok) {
      return NextResponse.json({ error: "The selected design prompt could not be found." }, { status: 404 });
    }
    const markdown = await templateResponse.text();
    const templatePrompt = markdown.match(/```text\s*([\s\S]*?)```/)?.[1]?.trim();
    if (!templatePrompt || templatePrompt.length > MAX_TEMPLATE_LENGTH) {
      return NextResponse.json({ error: "The selected design prompt is unavailable or too large." }, { status: 422 });
    }

    const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = process.env.AI_MODEL || "gpt-4.1-mini";
    const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.65,
        max_tokens: 10000,
        messages: [
          {
            role: "system",
            content: "You are Derilum, an expert website generator. Return ONLY a complete, self-contained HTML document. Use inline CSS and vanilla JavaScript, create a polished responsive multi-section website, use accessible semantic markup, and do not include explanations or markdown fences. Use only public image URLs when imagery is helpful. Do not include API keys, tracking scripts, or forms that submit data to third parties.",
          },
          {
            role: "user",
            content: `Create a website from this brief:\n\n${brief}\n\nUse this design reference as creative direction, not as text to copy verbatim:\n\n${templatePrompt}\n\nReturn a full standalone HTML document. Keep the result original and adapt the design to the brief.`,
          },
        ],
      }),
      signal: AbortSignal.timeout(90_000),
    });

    const result = await aiResponse.json().catch(() => null);
    if (!aiResponse.ok) {
      const message = typeof result?.error?.message === "string" ? result.error.message : "The AI provider could not complete this generation.";
      return NextResponse.json({ error: message }, { status: aiResponse.status === 429 ? 429 : 502 });
    }
    const generated = result?.choices?.[0]?.message?.content;
    if (typeof generated !== "string" || !generated.trim()) {
      return NextResponse.json({ error: "The AI provider returned an empty website." }, { status: 502 });
    }
    const html = cleanGeneratedHtml(generated);
    if (!/^<!doctype html|^<html[\s>]/i.test(html)) {
      return NextResponse.json({ error: "The AI response was not a complete HTML document. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ html, model, templateId });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Website generation timed out. Try a shorter brief."
      : "Something went wrong while generating your website.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
