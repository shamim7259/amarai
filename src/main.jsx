import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Search, Plus, MessageSquare, Library, LayoutGrid, Sparkles, MoreHorizontal,
  ExternalLink, Trash2, Pencil, X, Check, Clock3, ChevronRight, Copy, Settings2,
  Menu, Bookmark, ArrowUpRight
} from "lucide-react";
import "./style.css";

const DEFAULT_ACCOUNTS = [
  { id: "muse-1", name: "Muse 1", provider: "Muse", url: "", note: "Main workspace", color: "#2476d2", lastUsed: Date.now() - 3600000 },
  { id: "claude-1", name: "Claude 1", provider: "Claude", url: "https://claude.ai/", note: "", color: "#c56b43", lastUsed: Date.now() - 7200000 },
  { id: "chatgpt-1", name: "ChatGPT 1", provider: "ChatGPT", url: "https://chatgpt.com/", note: "", color: "#202a2a", lastUsed: Date.now() - 10800000 },
  { id: "gemini-1", name: "Gemini 1", provider: "Gemini", url: "https://gemini.google.com/", note: "", color: "#4d72db", lastUsed: Date.now() - 14400000 }
];
const PROVIDERS = ["Muse", "Claude", "ChatGPT", "Gemini", "Other"];
const COLORS = { Muse: "#1683c7", Claude: "#c56b43", ChatGPT: "#202a2a", Gemini: "#5575e8", Other: "#7c63d9" };
const STORAGE_KEY = "amar-ai-organizer-v1";
const PROMPTS_KEY = "amar-ai-prompts-v1";

function load(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}
function providerUrl(provider) {
  return ({ Muse: "", Claude: "https://claude.ai/", ChatGPT: "https://chatgpt.com/", Gemini: "https://gemini.google.com/" })[provider] || "";
}
function shortTime(ts) {
  if (!ts) return "এখনও ব্যবহার করা হয়নি";
  const mins = Math.max(1, Math.floor((Date.now() - ts) / 60000));
  if (mins < 60) return `${mins} মিনিট আগে`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ঘণ্টা আগে`;
  return `${Math.floor(hours / 24)} দিন আগে`;
}
function App() {
  const [accounts, setAccounts] = useState(() => load(STORAGE_KEY, DEFAULT_ACCOUNTS));
  const [prompts, setPrompts] = useState(() => load(PROMPTS_KEY, [
    { id: "p1", title: "সাধারণ রিসার্চ", body: "এই বিষয়টি সহজ ভাষায় ব্যাখ্যা করো, গুরুত্বপূর্ণ তথ্য ও নির্ভরযোগ্য সূত্র আলাদা করে দাও।" },
    { id: "p2", title: "আইডিয়া তৈরি", body: "এই বিষয়ের জন্য ১০টি আলাদা, বাস্তবসম্মত আইডিয়া দাও। প্রতিটির সুবিধা ও সীমাবদ্ধতা লিখো।" }
  ]));
  const [activeTab, setActiveTab] = useState("All");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [promptText, setPromptText] = useState("");
  const [promptTitle, setPromptTitle] = useState("");
  const [editingPrompt, setEditingPrompt] = useState(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts)); }, [accounts]);
  useEffect(() => { localStorage.setItem(PROMPTS_KEY, JSON.stringify(prompts)); }, [prompts]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => accounts.filter(a => {
    const matchesTab = activeTab === "All" || a.provider === activeTab;
    const matchesQuery = `${a.name} ${a.provider} ${a.note}`.toLowerCase().includes(query.toLowerCase());
    return matchesTab && matchesQuery;
  }).sort((a,b) => (b.lastUsed || 0) - (a.lastUsed || 0)), [accounts, activeTab, query]);

  function openAccount(account) {
    const url = account.url || providerUrl(account.provider);
    setAccounts(prev => prev.map(a => a.id === account.id ? { ...a, lastUsed: Date.now() } : a));
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    else setToast("এই অ্যাকাউন্টে URL যোগ করো, তারপর Open করো।");
  }
  function saveAccount(data) {
    if (data.id) setAccounts(prev => prev.map(a => a.id === data.id ? { ...a, ...data, color: COLORS[data.provider] || COLORS.Other } : a));
    else setAccounts(prev => [{ ...data, id: crypto.randomUUID(), color: COLORS[data.provider] || COLORS.Other, lastUsed: Date.now() }, ...prev]);
    setModal(null);
    setToast(data.id ? "অ্যাকাউন্ট আপডেট হয়েছে" : "নতুন অ্যাকাউন্ট যোগ হয়েছে");
  }
  function deleteAccount(id) {
    const a = accounts.find(x => x.id === id);
    if (!a || !confirm(`“${a.name}” মুছে ফেলবে?`)) return;
    setAccounts(prev => prev.filter(x => x.id !== id));
    setMenuId(null);
    setToast("অ্যাকাউন্ট মুছে ফেলা হয়েছে");
  }
  function savePrompt() {
    if (!promptTitle.trim() || !promptText.trim()) { setToast("শিরোনাম ও প্রম্পট লিখো"); return; }
    if (editingPrompt) setPrompts(prev => prev.map(p => p.id === editingPrompt ? { ...p, title: promptTitle.trim(), body: promptText.trim() } : p));
    else setPrompts(prev => [{ id: crypto.randomUUID(), title: promptTitle.trim(), body: promptText.trim() }, ...prev]);
    setPromptTitle(""); setPromptText(""); setEditingPrompt(null); setModal(null); setToast("প্রম্পট সংরক্ষণ হয়েছে");
  }
  async function copyPrompt(p) {
    try { await navigator.clipboard.writeText(p.body); setToast("প্রম্পট কপি হয়েছে"); }
    catch { setToast("কপি করা যায়নি—প্রম্পট খুলে হাতে কপি করো"); }
  }
  const countFor = name => accounts.filter(a => a.provider === name).length;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={22}/></div><div><strong>Amar AI</strong><small>PERSONAL WORKSPACE</small></div><button className="icon-btn close-menu" onClick={() => setMobileMenu(false)}><X size={18}/></button></div>
      <button className={`nav-item ${activeTab === "All" ? "selected" : ""}`} onClick={() => {setActiveTab("All");setMobileMenu(false)}}><LayoutGrid size={18}/> Dashboard <span className="nav-count">{accounts.length}</span></button>
      <div className="nav-label">MY AI ACCOUNTS</div>
      {PROVIDERS.map(p => <button key={p} className={`nav-item ${activeTab === p ? "selected" : ""}`} onClick={() => {setActiveTab(p);setMobileMenu(false)}}><span className="provider-dot" style={{background:COLORS[p]}}>{p === "ChatGPT" ? "◎" : p === "Gemini" ? "✦" : p === "Claude" ? "✳" : p === "Muse" ? "m" : "·"}</span>{p}<span className="nav-count">{countFor(p)}</span></button>)}
      <div className="sidebar-spacer"/>
      <div className="sidebar-note"><div className="note-icon"><Bookmark size={17}/></div><strong>নিজের জায়গা, নিজের নিয়ম</strong><p>তোমার অ্যাকাউন্ট ও প্রম্পট এই ব্রাউজারেই সংরক্ষিত থাকে।</p></div>
      <div className="sidebar-footer"><span className="status-dot"/> Personal mode <span className="version">v1.0</span></div>
    </aside>
    {mobileMenu && <div className="scrim" onClick={() => setMobileMenu(false)}/>}
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu-btn" onClick={() => setMobileMenu(true)}><Menu size={21}/></button><div className="breadcrumb">Workspace <ChevronRight size={15}/><strong>{activeTab === "All" ? "Dashboard" : activeTab}</strong></div><div className="top-actions"><span className="private-label"><span className="status-dot"/> Private workspace</span><button className="avatar">S</button></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR AI, ORGANIZED</div><h1>সব AI, এক জায়গায়।</h1><p className="subhead">তোমার AI অ্যাকাউন্টগুলো গুছিয়ে রাখো, দ্রুত খুলে ফেলো, আর দরকারি প্রম্পট জমা রাখো।</p></div><button className="primary-btn" onClick={() => setModal({type:"account"})}><Plus size={18}/> Add account</button></section>
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-icon blue"><LayoutGrid size={19}/></div><div><span>মোট অ্যাকাউন্ট</span><strong>{accounts.length}</strong></div><small>তোমার তালিকায়</small></div>
          <div className="stat-card"><div className="stat-icon purple"><Sparkles size={19}/></div><div><span>AI প্ল্যাটফর্ম</span><strong>{new Set(accounts.map(a=>a.provider)).size}</strong></div><small>আলাদা সার্ভিস</small></div>
          <div className="stat-card"><div className="stat-icon green"><Library size={19}/></div><div><span>সেভ করা প্রম্পট</span><strong>{prompts.length}</strong></div><small>দ্রুত কপি করো</small></div>
        </section>
        <section className="section-block">
          <div className="section-heading"><div><h2>My AI accounts</h2><p>তোমার AI ওয়ার্কস্পেসগুলো</p></div><button className="text-btn" onClick={() => {setActiveTab("All");setQuery("")}}>সব দেখো <ArrowUpRight size={15}/></button></div>
          <div className="filter-row"><div className="tabs"><button className={activeTab==="All"?"tab active":"tab"} onClick={()=>setActiveTab("All")}>All <span>{accounts.length}</span></button>{PROVIDERS.filter(p=>countFor(p)>0).map(p=><button key={p} className={activeTab===p?"tab active":"tab"} onClick={()=>setActiveTab(p)}>{p}</button>)}</div><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="অ্যাকাউন্ট খুঁজো..."/>{query && <button className="clear-search" onClick={()=>setQuery("")}><X size={14}/></button>}</div></div>
          <div className="account-grid">
            {filtered.map(a=><article className="account-card" key={a.id}>
              <div className="account-top"><div className="account-logo" style={{"--provider-color":a.color}}>{a.provider==="ChatGPT"?"◎":a.provider==="Gemini"?"✦":a.provider==="Claude"?"✳":a.provider==="Muse"?"m":"✧"}</div><button className="icon-btn more-btn" onClick={()=>setMenuId(menuId===a.id?null:a.id)}><MoreHorizontal size={20}/></button>
                {menuId===a.id && <div className="menu-pop"><button onClick={()=>{setModal({type:"account",account:a});setMenuId(null)}}><Pencil size={15}/> Edit account</button><button className="danger" onClick={()=>deleteAccount(a.id)}><Trash2 size={15}/> Delete</button></div>}
              </div>
              <div className="account-title">{a.name}</div><div className="account-provider">{a.provider}</div>{a.note && <p className="account-note">{a.note}</p>}
              <div className="account-bottom"><span className="last-used"><Clock3 size={13}/>{shortTime(a.lastUsed)}</span><button className="open-btn" onClick={()=>openAccount(a)}>Open <ExternalLink size={14}/></button></div>
            </article>)}
            <button className="add-card" onClick={()=>setModal({type:"account"})}><span><Plus size={23}/></span><strong>নতুন অ্যাকাউন্ট যোগ করো</strong><small>নিজের AI লিংক সংরক্ষণ করো</small></button>
          </div>
          {filtered.length===0 && <div className="empty-state"><Search size={24}/><strong>কোনো অ্যাকাউন্ট পাওয়া যায়নি</strong><span>অন্য শব্দ দিয়ে খুঁজে দেখো অথবা নতুন অ্যাকাউন্ট যোগ করো।</span></div>}
        </section>
        <section className="section-block prompts-section">
          <div className="section-heading"><div><h2>Prompt library</h2><p>বারবার ব্যবহার করা প্রম্পট এক জায়গায় রাখো</p></div><button className="outline-btn" onClick={()=>{setEditingPrompt(null);setPromptTitle("");setPromptText("");setModal({type:"prompt"})}}><Plus size={16}/> Add prompt</button></div>
          <div className="prompt-grid">{prompts.map(p=><article className="prompt-card" key={p.id}><div className="prompt-icon"><MessageSquare size={17}/></div><div className="prompt-body"><strong>{p.title}</strong><p>{p.body}</p><div className="prompt-actions"><button onClick={()=>copyPrompt(p)}><Copy size={14}/> কপি</button><button onClick={()=>{setEditingPrompt(p.id);setPromptTitle(p.title);setPromptText(p.body);setModal({type:"prompt"})}}><Pencil size={14}/> Edit</button><button className="prompt-delete" onClick={()=>{if(confirm("এই প্রম্পট মুছে ফেলবে?"))setPrompts(prev=>prev.filter(x=>x.id!==p.id))}}><Trash2 size={14}/></button></div></div></article>)}</div>
          {prompts.length===0 && <div className="empty-state compact">এখনও কোনো প্রম্পট নেই। Add prompt চাপো।</div>}
        </section>
        <footer className="footer"><span>Amar AI Organizer</span><span><span className="status-dot"/> Local-first · Personal use</span></footer>
      </div>
    </main>
    {modal?.type==="account" && <AccountModal account={modal.account} onClose={()=>setModal(null)} onSave={saveAccount}/>}
    {modal?.type==="prompt" && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><form className="modal" onSubmit={e=>{e.preventDefault();savePrompt()}}><div className="modal-head"><div><span className="eyebrow">PROMPT LIBRARY</span><h2>{editingPrompt?"প্রম্পট এডিট":"নতুন প্রম্পট"}</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(null)}><X size={20}/></button></div><label>শিরোনাম<input value={promptTitle} onChange={e=>setPromptTitle(e.target.value)} placeholder="যেমন: Product description" required/></label><label>প্রম্পট<textarea value={promptText} onChange={e=>setPromptText(e.target.value)} placeholder="তোমার প্রম্পট এখানে লেখো..." rows={5} required/></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setModal(null)}>বাতিল</button><button className="primary-btn" type="submit"><Check size={17}/> সংরক্ষণ</button></div></form></div>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
function AccountModal({account,onClose,onSave}) {
  const [name,setName] = useState(account?.name || "");
  const [provider,setProvider] = useState(account?.provider || "ChatGPT");
  const [url,setUrl] = useState(account?.url || providerUrl(account?.provider || "ChatGPT"));
  const [note,setNote] = useState(account?.note || "");
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><form className="modal" onSubmit={e=>{e.preventDefault();onSave({id:account?.id,name:name.trim(),provider,url:url.trim(),note:note.trim()})}}><div className="modal-head"><div><span className="eyebrow">MY AI ACCOUNTS</span><h2>{account?"অ্যাকাউন্ট এডিট":"নতুন অ্যাকাউন্ট"}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X size={20}/></button></div><label>অ্যাকাউন্টের নাম<input value={name} onChange={e=>setName(e.target.value)} placeholder="যেমন: ChatGPT Work" required/></label><label>AI প্ল্যাটফর্ম<select value={provider} onChange={e=>{setProvider(e.target.value);if(!url || Object.values({Muse:"",Claude:"https://claude.ai/",ChatGPT:"https://chatgpt.com/",Gemini:"https://gemini.google.com/"}).includes(url))setUrl(providerUrl(e.target.value))}}>{PROVIDERS.map(p=><option key={p}>{p}</option>)}</select></label><label>লগইন / ওয়েবসাইট URL<input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://..."/><small>এটি শুধু লিংক সংরক্ষণ করবে; পাসওয়ার্ড নয়।</small></label><label>নোট (ঐচ্ছিক)<input value={note} onChange={e=>setNote(e.target.value)} placeholder="যেমন: Personal account"/></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={onClose}>বাতিল</button><button className="primary-btn" type="submit"><Check size={17}/> সংরক্ষণ</button></div></form></div>;
}
createRoot(document.getElementById("root")).render(<App/>);