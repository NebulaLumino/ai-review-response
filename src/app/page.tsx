"use client";

import { useState } from "react";

const RATINGS = ["5 stars ⭐⭐⭐⭐⭐", "4 stars ⭐⭐⭐⭐", "3 stars ⭐⭐⭐", "2 stars ⭐⭐", "1 star ⭐"];
const TONES = ["Warm & Grateful", "Professional & Solution-Focused", "Personal & Storytelling"];
const BUSINESS_TYPES = ["Restaurant/Cafe", "E-commerce Store", "SaaS Product", "Local Service Business", "Healthcare Practice", "Hotel/Hospitality"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ") || trimmed.startsWith("**Variant")) return <h3 key={i} className="text-base font-bold text-yellow-300 mt-5 mb-2">{trimmed.replace(/\*\*/g, "")}</h3>;
    if (trimmed.startsWith("### ")) return <h4 key={i} className="text-sm font-semibold text-amber-300 mt-3 mb-1">{trimmed.replace("### ","")}</h4>;
    if (trimmed.startsWith("- **")) {
      const match = trimmed.match(/^- \*\*(.+?)\*\*(.+)$/);
      if (match) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-none"><strong className="text-yellow-200">{match[1]}</strong>{match[2]}</li>;
    }
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-200 text-sm leading-relaxed mb-2">{trimmed.replace(/\*\*/g, "")}</p>;
  });
}

export default function Home() {
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(RATINGS[0]);
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!review.trim()) { setError("Please paste the review text."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review, rating, businessType, tone }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-yellow-950 to-orange-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">⭐</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Review Response Generator</h1>
            <p className="text-xs text-slate-400">3 response variants · DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white">Respond to reviews that deserve more ⭐</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mt-1">Paste any review → get 3 contextually-aware response variants that sound human, not robotic.</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-white font-semibold text-sm block mb-2">⭐ The Review Text *</label>
            <textarea value={review} onChange={(e) => setReview(e.target.value)} rows={4}
              placeholder="Paste the customer review here..."
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-white font-semibold text-sm block mb-2">⭐ Star Rating</label>
              <select value={rating} onChange={(e) => setRating(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                {RATINGS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-white font-semibold text-sm block mb-2">🏪 Business Type</label>
              <select value={businessType} onChange={(e) => setBusinessType(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                {BUSINESS_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="text-white font-semibold text-sm block mb-2">🎭 Tone</label>
              <select value={tone} onChange={(e) => setTone(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <button onClick={generate} disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2">
            {loading ? <><span className="animate-spin text-xl">⚙️</span> Writing responses...</> : <><span>⭐</span> Generate Responses</>}
          </button>
        </div>

        {error && <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-5 py-3 text-red-300 text-sm">{error}</div>}

        {done && result && (
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-yellow-500/10 border-b border-yellow-500/20">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⭐</span>
                <p className="text-yellow-300 font-bold text-sm">3 Response Variants</p>
              </div>
              <button onClick={() => navigator.clipboard?.writeText(result)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs border border-white/10 transition-all">
                📋 Copy All
              </button>
            </div>
            <div className="px-6 py-5">
              {renderMarkdown(result)}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-slate-600">AI Review Response Generator · {new Date().getFullYear()} · DeepSeek</p>
      </div>
    </main>
  );
}
