"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bell, ChevronDown, Command, Compass, CreditCard, FolderKanban, LayoutTemplate, MessageCircle, Search, Settings2, Sparkles, WandSparkles, Zap } from "lucide-react";

const prompts = [
  { name: "AI Designer Agency", category: "Landing pages", style: "Editorial", description: "A cinematic creative studio with oversized type, restrained motion and a confident grid." },
  { name: "Apex SaaS", category: "SaaS & AI", style: "Product", description: "A precise SaaS landing page with a strong product story and crisp interface previews." },
  { name: "Liquid Glass Agency", category: "Agency", style: "Experimental", description: "A refined glass-inspired agency site with layered depth and fluid transitions." },
  { name: "Dark Portfolio Hero", category: "Portfolio", style: "Minimal", description: "A dark, typography-led portfolio with expressive spacing and subtle movement." },
  { name: "Digitwist AI Builder", category: "SaaS & AI", style: "Dashboard", description: "A modern AI builder experience with clear hierarchy and a focused workspace." },
  { name: "Framelix 3D Studios", category: "Agency", style: "Immersive", description: "A bold digital studio site with immersive visual storytelling." },
  { name: "NeoVision", category: "Landing pages", style: "Futurist", description: "A high-contrast product landing page with a distinctive visual system." },
  { name: "Stellar AI", category: "Hero sections", style: "Atmospheric", description: "A luminous AI product hero with expressive typography and subtle depth." },
  { name: "Bold Portfolio Hero", category: "Portfolio", style: "Typography", description: "A confident personal portfolio with a strong typographic opening." }
];
const categories = ["All prompts", "Landing pages", "SaaS & AI", "Hero sections", "Portfolio", "Agency"];

export default function Home() {
  const [brief, setBrief] = useState("");
  const [category, setCategory] = useState("All prompts");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [notice, setNotice] = useState("");
  const results = useMemo(() => prompts.filter(p => (category === "All prompts" || p.category === category) && (p.name + p.category + p.style).toLowerCase().includes(search.toLowerCase())), [category, search]);

  function createDraft() {
    if (!brief.trim()) { setNotice("Add a short description of your website first."); return; }
    setNotice("Brief captured. Live AI generation will be enabled when a model provider is connected.");
  }

  return <main className="shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brandIcon"><Command size={17}/></span>derilum<span className="lime">.</span></a>
      <button className="workspace"><span className="workspaceIcon">D</span><span><b>Personal workspace</b><small>Free plan · Preview</small></span><ChevronDown size={15}/></button>
      <div className="navLabel">WORKSPACE</div>
      <nav><a className="navItem active" href="#"><Compass size={17}/>Overview <kbd>⌘ 1</kbd></a><a className="navItem" href="#library"><LayoutTemplate size={17}/>Prompt library <em>65</em></a><a className="navItem" href="#projects"><FolderKanban size={17}/>My projects</a><a className="navItem" href="#messages"><MessageCircle size={17}/>Messages</a></nav>
      <div className="navLabel spaced">PREFERENCES</div>
      <nav><a className="navItem" href="#billing"><CreditCard size={17}/>Billing</a><a className="navItem" href="#settings"><Settings2 size={17}/>Settings</a></nav>
      <div className="sidebarBottom"><div className="credits"><div className="creditTop">GENERATION CREDITS <Zap size={13}/></div><strong>00 <small>/ 20</small></strong><div className="progress"><i/></div><p>Connect an AI provider to start creating.</p></div><div className="profile"><span>U</span><div><b>Your account</b><small>Free workspace</small></div><ChevronDown size={14}/></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>Overview</b></div><div className="topRight"><button aria-label="Notifications" className="bell"><Bell size={17}/><i/></button><a href="#help">Help center</a><span className="avatar">U</span></div></header>
      <div className="content">
        <motion.section className="hero" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.45}}>
          <div><div className="eyebrow"><i/> YOUR CREATIVE WORKSPACE</div><h1>Make something<br/><span>remarkable.</span></h1><p>From a rough idea to a website worth remembering.<br/>Your next great build starts here.</p></div>
          <div className="orb" aria-hidden="true"><div className="orbit orbitA"/><div className="orbit orbitB"/><div className="orbCore"><WandSparkles size={26}/></div><b>✳</b><i>✧</i></div>
        </motion.section>
        <motion.section className="composer" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:.1}}>
          <div className="composerHead"><span><Sparkles size={17}/></span><div><b>Start with an idea</b><small>Describe it. Derilum helps shape it into a website.</small></div><label><i/> AI STUDIO</label></div>
          <textarea aria-label="Describe your website" value={brief} onChange={e=>{setBrief(e.target.value);setNotice("");}} placeholder="A minimal portfolio for a creative developer, with a dark editorial layout, bold typography and subtle motion…"/>
          <div className="composerFoot"><small>↳ &nbsp; Be as specific as you like</small><button onClick={createDraft}>Create website <ArrowUpRight size={16}/></button></div>
          {notice && <p className="notice">{notice}</p>}
        </motion.section>
        <section className="library" id="library">
          <div className="sectionHead"><div><div className="eyebrow">A GOOD PLACE TO BEGIN</div><h2>Explore the prompt library<span>.</span></h2><p>65 curated starting points. One spark can change everything.</p></div><a href="https://github.com/charleskerphy-wq/motionsites.ai/tree/main/prompts" target="_blank" rel="noreferrer">Browse repository <ArrowUpRight size={14}/></a></div>
          <div className="toolbar"><div className="tabs">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"selected":""}>{c}</button>)}</div><label className="search"><Search size={15}/><input aria-label="Search prompts" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find a direction…"/></label></div>
          <div className="cards">{results.map((p,i)=><motion.button key={p.name} className={"promptCard "+(selected===p.name?"chosen":"")} onClick={()=>{setSelected(p.name);setBrief(p.description);setNotice("");}} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*.035}}><div className={"preview preview"+(i%6)}><div className="mockWindow"><div className="mockTop"><i/><i/><i/><span>{p.name.toUpperCase()}</span></div><div className="mockText"><b/><b/><b/></div><div className="mockShape"/></div><small>0{i+1}</small></div><div className="meta"><span>{p.category}</span><em>{p.style}</em></div><h3>{p.name}</h3><div className="cardFoot">{selected===p.name?"Selected":"Use this direction"} <ArrowUpRight size={13}/></div></motion.button>)}</div>
          {!results.length && <div className="empty">No matching prompts. Try another search.</div>}
          <div className="sourceNote"><span><Zap size={16}/></span><div><b>Built around the MotionSites.ai collection</b><p>The original prompt documents and media remain in this repository. Derilum adds the product experience around that library.</p></div><a href="https://github.com/charleskerphy-wq/motionsites.ai" target="_blank" rel="noreferrer">View source <ArrowUpRight size={13}/></a></div>
        </section>
        <footer><span>DERILUM © 2026</span><span>Ideas into interfaces.</span><span>Built for the curious <b>✳</b></span></footer>
      </div>
    </section>
  </main>;
}
