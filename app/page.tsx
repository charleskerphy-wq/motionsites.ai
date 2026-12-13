"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bell, ChevronDown, Command, Compass, CreditCard, FolderKanban, LayoutTemplate, MessageCircle, Search, Settings2, Sparkles, WandSparkles, Zap, X, Code2, Eye, Copy, Download, LoaderCircle, ExternalLink } from "lucide-react";
import { promptTemplates } from "@/data/prompts";
import { ProjectLibrary } from "@/components/project-library";

type PromptDetail = { id: string; prompt: string; videos: string[]; sourceUrl: string };

const categories = ["All prompts", "Landing Pages & Websites", "SaaS & AI Applications", "Hero Sections & Components", "Portfolio & Personal", "Video & Agency"];

export default function Home() {
  const [brief, setBrief] = useState("");
  const [category, setCategory] = useState("All prompts");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [detail, setDetail] = useState<PromptDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState("");
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");

  const results = useMemo(() => promptTemplates.filter((p) =>
    (category === "All prompts" || p.category === category) &&
    (p.name + " " + p.category + " " + p.kind).toLowerCase().includes(search.toLowerCase())
  ), [category, search]);
  const chosen = promptTemplates.find((p) => p.id === selected);

  async function choosePrompt(id: string) {
    setSelected(id);
    setDetail(null);
    setLoadingDetail(true);
    setNotice("");
    try {
      const response = await fetch("/api/prompts/" + encodeURIComponent(id));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load prompt.");
      setDetail(data);
      setBrief("Create a website inspired by " + (promptTemplates.find((p) => p.id === id)?.name || "this design") + ". Keep the design language, but tailor the copy and content to my brand. ");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load prompt.");
    } finally {
      setLoadingDetail(false);
    }
  }

  async function createWebsite() {
    if (brief.trim().length < 12) {
      setNotice("Tell Derilum a little more about the website you want (at least 12 characters).");
      return;
    }
    if (!selected) {
      setNotice("Choose one of the 65 design directions first.");
      return;
    }
    setGenerating(true);
    setNotice("");
    setGeneratedHtml("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, templateId: selected }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Generation could not be completed.");
      setGeneratedHtml(data.html);
      setActiveTab("preview");
      setNotice("Your first website draft is ready. Preview it or inspect the HTML.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Generation could not be completed.");
    } finally {
      setGenerating(false);
    }
  }

  function downloadHtml() {
    if (!generatedHtml) return;
    const url = URL.createObjectURL(new Blob([generatedHtml], { type: "text/html;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "derilum-website.html";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyPrompt() {
    if (!detail?.prompt) return;
    try {
      await navigator.clipboard.writeText(detail.prompt);
      setNotice("Prompt copied to clipboard.");
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  }

  return <main className="shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brandIcon"><Command size={17}/></span>derilum<span className="lime">.</span></a>
      <button className="workspace"><span className="workspaceIcon">D</span><span><b>Personal workspace</b><small>Free plan · Preview</small></span><ChevronDown size={15}/></button>
      <div className="navLabel">WORKSPACE</div>
      <nav><a className="navItem active" href="#"><Compass size={17}/>Overview <kbd>⌘ 1</kbd></a><a className="navItem" href="#library"><LayoutTemplate size={17}/>Prompt library <em>65</em></a><a className="navItem" href="#projects"><FolderKanban size={17}/>My projects</a><a className="navItem" href="#messages"><MessageCircle size={17}/>Messages</a></nav>
      <div className="navLabel spaced">PREFERENCES</div>
      <nav><a className="navItem" href="#billing"><CreditCard size={17}/>Billing</a><a className="navItem" href="#settings"><Settings2 size={17}/>Settings</a></nav>
      <div className="sidebarBottom"><div className="credits"><div className="creditTop">GENERATION CREDITS <Zap size={13}/></div><strong>00 <small>/ 20</small></strong><div className="progress"><i/></div><p>Credits activate when billing is connected.</p></div><div className="profile"><span>U</span><div><b>Your account</b><small>Free workspace</small></div><ChevronDown size={14}/></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>Overview</b></div><div className="topRight"><button aria-label="Notifications" className="bell"><Bell size={17}/><i/></button><a href="#help">Help center</a><span className="avatar">U</span></div></header>
      <div className="content">
        <motion.section className="hero" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.45}}>
          <div><div className="eyebrow"><i/> YOUR CREATIVE WORKSPACE</div><h1>Make something<br/><span>remarkable.</span></h1><p>From a rough idea to a website worth remembering.<br/>Your next great build starts here.</p></div>
          <div className="orb" aria-hidden="true"><div className="orbit orbitA"/><div className="orbit orbitB"/><div className="orbCore"><WandSparkles size={26}/></div><b>✳</b><i>✧</i></div>
        </motion.section>
        <motion.section className="composer" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:.1}}>
          <div className="composerHead"><span><Sparkles size={17}/></span><div><b>Start with an idea</b><small>Describe it. Choose a direction. Build your first draft.</small></div><label><i/> AI STUDIO</label></div>
          <textarea aria-label="Describe your website" maxLength={4000} value={brief} onChange={(e)=>{setBrief(e.target.value);setNotice("");}} placeholder="A minimal portfolio for a creative developer, with a dark editorial layout, bold typography and subtle motion…"/>
          <div className="composerFoot"><small>{brief.length}/4,000 characters · {chosen ? "Direction: " + chosen.name : "Choose a design direction below"}</small><button onClick={createWebsite} disabled={generating || !selected}>{generating ? <><LoaderCircle size={15} className="spin"/> Building…</> : <>Create website <ArrowUpRight size={16}/></>}</button></div>
          {notice && <p className="notice" role="status">{notice}</p>}
        </motion.section>
        {generatedHtml && <section className="resultPanel" id="preview">
          <div className="resultHead"><div><div className="eyebrow">YOUR GENERATED WEBSITE</div><h2>First draft<span>.</span></h2></div><div className="resultActions"><button onClick={()=>setActiveTab("preview")} className={activeTab==="preview"?"activeTab":""}><Eye size={14}/> Preview</button><button onClick={()=>setActiveTab("code")} className={activeTab==="code"?"activeTab":""}><Code2 size={14}/> Code</button><button onClick={downloadHtml}><Download size={14}/> Export HTML</button></div></div>
          {activeTab==="preview" ? <iframe title="Generated website preview" sandbox="allow-scripts" srcDoc={generatedHtml} className="generatedFrame"/> : <pre className="codePreview">{generatedHtml}</pre>}
        </section>}
        <section className="library" id="library">
          <div className="sectionHead"><div><div className="eyebrow">A GOOD PLACE TO BEGIN</div><h2>Explore the prompt library<span>.</span></h2><p>All 65 original starting points, indexed from the MotionSites.ai repository.</p></div><a href="https://github.com/charleskerphy-wq/motionsites.ai/tree/main/prompts" target="_blank" rel="noreferrer">Browse repository <ArrowUpRight size={14}/></a></div>
          <div className="toolbar"><div className="tabs">{categories.map((c)=><button key={c} onClick={()=>setCategory(c)} className={category===c?"selected":""}>{c}</button>)}</div><label className="search"><Search size={15}/><input aria-label="Search prompts" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Find a direction…"/></label></div>
          <div className="libraryCount">SHOWING {results.length} OF 65 PROMPTS</div>
          <div className="cards">{results.map((p,i)=><motion.button key={p.id} className={"promptCard "+(selected===p.id?"chosen":"")} onClick={()=>choosePrompt(p.id)} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:Math.min(i*.012,.2)}}><div className={"preview preview"+(i%6)}>{p.previewVideo && <video src={p.previewVideo} muted loop autoPlay playsInline preload="none"/>}<div className="mockWindow"><div className="mockTop"><i/><i/><i/><span>{p.name.toUpperCase()}</span></div><div className="mockText"><b/><b/><b/></div><div className="mockShape"/></div><small>{String(i+1).padStart(2,"0")}</small></div><div className="meta"><span>{p.category}</span><em>{p.kind}</em></div><h3>{p.name}</h3><div className="cardFoot">{selected===p.id?"Selected":"Use this direction"} <ArrowUpRight size={13}/></div></motion.button>)}</div>
          {!results.length && <div className="empty">No matching prompts. Try another search.</div>}
          <div className="sourceNote"><span><Zap size={16}/></span><div><b>Built around the MotionSites.ai collection</b><p>65 source prompts remain in the original repository. Select a card to load the full prompt and preview media.</p></div><a href="https://github.com/charleskerphy-wq/motionsites.ai" target="_blank" rel="noreferrer">View source <ArrowUpRight size={13}/></a></div>
        </section>
        {selected && <section className="detailPanel" id="prompt-detail">
          <div className="detailHead"><div><div className="eyebrow">SELECTED DESIGN DIRECTION</div><h2>{chosen?.name || selected}<span>.</span></h2></div><button className="iconButton" aria-label="Close selected prompt" onClick={()=>{setSelected("");setDetail(null);}}><X size={17}/></button></div>
          {loadingDetail ? <div className="loadingLine"><LoaderCircle className="spin" size={16}/> Loading original prompt…</div> : detail ? <><div className="detailMeta"><span>{chosen?.category}</span><a href={detail.sourceUrl} target="_blank" rel="noreferrer">Original Markdown <ExternalLink size={13}/></a></div>{detail.videos[0] && <video className="detailVideo" src={detail.videos[0]} controls muted playsInline preload="metadata"/>}<div className="promptText">{detail.prompt.slice(0,2400)}{detail.prompt.length>2400?"…":""}</div><div className="detailActions"><button onClick={copyPrompt}><Copy size={14}/> Copy full prompt</button><button onClick={()=>{setBrief("Use the " + (chosen?.name || "selected") + " design direction as a visual reference. Build an original website for this brief: ");document.getElementById("library")?.scrollIntoView({behavior:"smooth"});}}><Sparkles size={14}/> Use this direction</button></div></> : <p className="notice">Prompt details could not be loaded. Try selecting the card again.</p>}
        </section>}
        <ProjectLibrary html={generatedHtml} prompt={brief} templateId={selected} />
        <footer><span>DERILUM © 2026</span><span>Ideas into interfaces.</span><span>Built for the curious <b>✳</b></span></footer>
      </div>
    </section>
  </main>;
}
