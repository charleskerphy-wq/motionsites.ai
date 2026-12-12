import { NextResponse } from "next/server";

const REPO_RAW = "https://raw.githubusercontent.com/charleskerphy-wq/motionsites.ai/main/prompts/";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9._-]{1,100}$/.test(id)) {
    return NextResponse.json({ error: "Invalid prompt identifier." }, { status: 400 });
  }

  try {
    const response = await fetch(`${REPO_RAW}${encodeURIComponent(id)}.md`, {
      headers: { Accept: "text/plain" },
      next: { revalidate: 3600 },
    });
    if (!response.ok) {
      return NextResponse.json({ error: "Prompt not found in the source library." }, { status: 404 });
    }

    const markdown = await response.text();
    const prompt = markdown.match(/```text\s*([\s\S]*?)```/)?.[1]?.trim();
    if (!prompt) {
      return NextResponse.json({ error: "This prompt has no readable text block." }, { status: 422 });
    }

    const videos = [...markdown.matchAll(/!\[Video Preview \d+\]\(\.\.\/assets\/videos\/([^)]+)\)/g)]
      .map((match) => `https://raw.githubusercontent.com/charleskerphy-wq/motionsites.ai/main/assets/videos/${match[1]}`);

    return NextResponse.json(
      { id, prompt, videos, sourceUrl: `https://github.com/charleskerphy-wq/motionsites.ai/blob/main/prompts/${id}.md` },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch {
    return NextResponse.json({ error: "Unable to load this prompt right now." }, { status: 502 });
  }
}
