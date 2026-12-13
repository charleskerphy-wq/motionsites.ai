"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  description: string;
  prompt_template_id: string | null;
  created_at: string;
  updated_at: string;
};

type Props = { html: string; prompt: string; templateId: string };

export function ProjectLibrary({ html, prompt, templateId }: Props) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("My new website");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load projects.");
      setProjects(data.projects || []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadProjects(); }, [loadProjects]);

  async function saveProject() {
    if (!html) return;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: prompt, templateId, html, prompt }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save this project.");
      setNotice("Project saved to your private workspace.");
      await loadProjects();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save this project.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    setNotice("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <section id="projects" style={{ marginTop: 36, padding: 24, border: "1px solid #29332e", borderRadius: 16, background: "#101714", color: "#e8eee8" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ color: "#d7f59b", fontSize: 11, letterSpacing: 1.5, fontWeight: 700 }}>YOUR PRIVATE WORKSPACE</div>
          <h2 style={{ margin: "8px 0", fontSize: 24 }}>My projects<span style={{ color: "#d7f59b" }}>.</span></h2>
          <p style={{ margin: 0, color: "#a8b5ad", fontSize: 13 }}>Saved website drafts are visible only to your account.</p>
        </div>
        <button onClick={signOut} disabled={signingOut} style={{ padding: "10px 14px", border: "1px solid #39453e", borderRadius: 8, background: "transparent", color: "#e8eee8", cursor: "pointer" }}>{signingOut ? "Signing out…" : "Sign out"}</button>
      </div>
      {html && <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 10, marginTop: 20 }}>
        <label style={{ display: "grid", gap: 6, fontSize: 12, color: "#a8b5ad" }}>Project name
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} style={{ minWidth: 0, padding: 11, border: "1px solid #39453e", borderRadius: 8, background: "#090d0c", color: "#fff" }} />
        </label>
        <button onClick={saveProject} disabled={saving || !title.trim()} style={{ alignSelf: "end", padding: "12px 16px", border: 0, borderRadius: 8, background: "#d7f59b", color: "#10160d", fontWeight: 700, cursor: "pointer", opacity: saving ? .6 : 1 }}>{saving ? "Saving…" : "Save current draft"}</button>
      </div>}
      {notice && <p role="status" style={{ color: "#d7f59b", fontSize: 13 }}>{notice}</p>}
      {previewHtml && <div style={{ marginTop: 18, border: "1px solid #39453e", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 12, background: "#18221d" }}>
          <strong style={{ fontSize: 13 }}>{previewTitle} · Preview</strong>
          <button onClick={() => { setPreviewHtml(""); setPreviewTitle(""); }} style={{ border: "1px solid #39453e", borderRadius: 7, padding: "6px 10px", background: "transparent", color: "#e8eee8", cursor: "pointer" }}>Close</button>
        </div>
        <iframe title={previewTitle + " saved website preview"} sandbox="allow-scripts" srcDoc={previewHtml} style={{ display: "block", width: "100%", height: 560, border: 0, background: "#fff" }} />
      </div>}
      <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
        {loading ? <p style={{ color: "#a8b5ad" }}>Loading your projects…</p> : projects.length ? projects.map((project) => (
          <article key={project.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 14, border: "1px solid #29332e", borderRadius: 10 }}>
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{project.title}</strong>
              <small style={{ color: "#87948c" }}>Updated {new Date(project.updated_at).toLocaleDateString()}</small>
            </div>
            <button onClick={async () => {
              const response = await fetch("/api/projects/" + encodeURIComponent(project.id), { cache: "no-store" });
              const data = await response.json();
              if (response.ok && data.version?.generated_html) {
                setPreviewHtml(data.version.generated_html);
                setPreviewTitle(project.title);
              } else setNotice(data.error || "Could not open this project.");
            }} style={{ padding: "8px 12px", border: "1px solid #39453e", borderRadius: 8, background: "transparent", color: "#d7f59b", cursor: "pointer" }}>Open preview</button>
          </article>
        )) : <p style={{ color: "#a8b5ad", fontSize: 13 }}>No saved projects yet. Generate a website and save your first draft here.</p>}
      </div>
    </section>
  );
}
