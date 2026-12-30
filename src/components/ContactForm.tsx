"use client";
import { useState } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";

const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "";
export function ContactForm() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [name, setName] = useState("");
  const [reply, setReply] = useState("");
  const [message, setMessage] = useState("");
  const [topic, setTopic] = useState("Product engineering");
  const body = `Name: ${name}\nReply email: ${reply}\nProject area: ${topic}\n\n${message}`;
  const href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Project inquiry: ${topic}`)}&body=${encodeURIComponent(body)}`;
  return <form className="contact-form" onSubmit={e => { e.preventDefault(); window.location.href = href; }}>
    <label>Your name<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={120}/></label>
    <label>Reply email<input required type="email" value={reply} onChange={e => setReply(e.target.value)} autoComplete="email" maxLength={254}/></label>
    <label>Project area<select value={topic} onChange={e => setTopic(e.target.value)}>{["Product engineering", "Cloud platforms", "AI & automation", "Experience engineering", "Something else"].map(t => <option key={t}>{t}</option>)}</select></label>
    <label>What are you building?<textarea required rows={6} value={message} onChange={e => setMessage(e.target.value)} maxLength={4000}/></label>
    <div className="form-actions"><button className="button button-signal" type="submit">Open email draft <ArrowUpRight size={18}/></button>
    <button className="text-link" type="button" onClick={async () => {
      try { await navigator.clipboard.writeText(body); setCopied(true); setCopyError(false); window.setTimeout(() => setCopied(false), 2500); }
      catch { setCopyError(true); }
    }}>{copied ? "Copied" : "Copy brief"} {copied ? <Check size={17}/> : <Copy size={17}/>}</button></div>
    <p className="form-note" role="status">{copyError ? "Copy is unavailable in this browser. Select and copy your text above." : email ? "Your email app will open with a draft. Review it before sending." : "Your email app will open with a draft. Add the recipient before sending."}</p>
  </form>;
}
