"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { display_name: name.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
      if (data.session) { router.replace("/"); router.refresh(); }
      else setMessage("Account created. Check your email for the confirmation link, then sign in.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create your account.");
    } finally { setBusy(false); }
  }

  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#090d0c",color:"#e8eee8",padding:24,fontFamily:"Arial,sans-serif"}}>
    <form onSubmit={submit} style={{width:"100%",maxWidth:420,background:"#111816",border:"1px solid #29332e",borderRadius:16,padding:32,display:"grid",gap:16}}>
      <Link href="/" style={{color:"#d7f59b",textDecoration:"none",fontWeight:800,fontSize:22}}>derilum.</Link>
      <h1 style={{margin:"8px 0 0",fontSize:30}}>Create your account</h1>
      <p style={{margin:0,color:"#a8b5ad"}}>Your ideas deserve a workspace of their own.</p>
      <label style={{display:"grid",gap:8}}>Name<input required maxLength={80} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} style={field}/></label>
      <label style={{display:"grid",gap:8}}>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} style={field}/></label>
      <label style={{display:"grid",gap:8}}>Password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} style={field}/></label>
      {error && <p role="alert" style={{color:"#ff9b91",fontSize:13}}>{error}</p>}
      {message && <p role="status" style={{color:"#d7f59b",fontSize:13}}>{message}</p>}
      <button disabled={busy} style={button}>{busy?"Creating…":"Create account"}</button>
      <p style={{color:"#a8b5ad",fontSize:13}}>Already registered? <Link href="/login" style={{color:"#d7f59b"}}>Sign in</Link></p>
    </form>
  </main>;
}
const field: React.CSSProperties={width:"100%",boxSizing:"border-box",padding:13,borderRadius:8,border:"1px solid #35413b",background:"#0b100e",color:"#fff"};
const button: React.CSSProperties={padding:14,border:0,borderRadius:8,background:"#d7f59b",color:"#10160d",fontWeight:700,cursor:"pointer"};
