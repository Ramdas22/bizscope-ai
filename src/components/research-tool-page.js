"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "../lib/supabase/client";

const toolConfigs = {
  "business-ideas": {
    title: "Business Ideas",
    eyebrow: "IDEA FINDER",
    description: "Discover practical business opportunities that match your budget, location, skills, and preferred industry.",
    placeholder: "What business ideas should I consider?",
    question: "Suggest practical business ideas for my budget and location.",
  },
  "market-research": {
    title: "Market Research",
    eyebrow: "MARKET INSIGHTS",
    description: "Understand customers, demand, trends, regulations, and risks before entering a market.",
    placeholder: "Which market or business should I research?",
    question: "Research the market demand, customers, trends, and risks for my business idea.",
  },
  competitors: {
    title: "Competitor Analysis",
    eyebrow: "COMPETITOR INTELLIGENCE",
    description: "Compare competitors, positioning, strengths, weaknesses, pricing signals, and differentiation opportunities.",
    placeholder: "Which business or competitors should I analyse?",
    question: "Analyse the main competitors, positioning, strengths, weaknesses, and differentiation opportunities.",
  },
  strategy: {
    title: "Startup Strategy",
    eyebrow: "LAUNCH PLANNER",
    description: "Turn a business idea into a practical launch plan with milestones, resources, risks, and next steps.",
    placeholder: "What business should I create a strategy for?",
    question: "Create a practical startup strategy, launch plan, risks, and next steps for my business idea.",
  },
  reports: {
    title: "Research Reports",
    eyebrow: "SOURCE-BACKED REPORTS",
    description: "Generate a structured business report with citations, assumptions, comparisons, risks, and recommendations.",
    placeholder: "What should the report investigate?",
    question: "Create a complete business research report with key findings, costs, risks, recommendations, and sources.",
  },
};

export default function ResearchToolPage({ tool }) {
  const config = toolConfigs[tool] || toolConfigs["business-ideas"];
  const [question, setQuestion] = useState(config.question);
  const [budget, setBudget] = useState("");
  const [location, setLocation] = useState("");
  const [industry, setIndustry] = useState("");
  const [mode, setMode] = useState(tool === "reports" ? "deep" : "quick");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authUser, setAuthUser] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return undefined;

    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => setAuthUser(data.user || null));
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user || null);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          mode,
          budget: budget.trim() ? Number(budget) : null,
          location,
          industry,
          researchTool: tool,
          onlinePreference: "Any",
          language: "English",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Research failed.");
      setAnswer(data.answer || "No answer was returned.");
    } catch (submitError) {
      setError(submitError.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveReport() {
    if (!answer) return;
    if (!authUser) {
      setSaveMessage("Please sign in to save this report.");
      return;
    }

    setSaving(true);
    setSaveMessage("");
    try {
      const response = await fetch("/api/saved-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: question.trim().slice(0, 160) || "Business research report",
          question,
          mode,
          budget: budget.trim() ? Number(budget) : null,
          location,
          preferences: { industry, researchTool: tool },
          answer,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save report.");
      setSaveMessage("Report saved successfully. You can find it in Saved Reports.");
    } catch (saveError) {
      setSaveMessage(saveError.message || "Could not save report.");
    } finally {
      setSaving(false);
    }
  }

  function handleDownloadPdf() {
    window.print();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-slate-800 bg-slate-950 px-6 py-5 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <a href="/" className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-blue-500 hover:text-white">
              ← Back to homepage
            </a>
            <a href="/" className="text-2xl font-bold text-blue-400">BizScope AI</a>
          </div>
          <div className="flex flex-wrap gap-2 text-sm text-slate-300">
            <a href="/business-ideas" className="rounded-lg px-3 py-2 hover:bg-slate-800">Ideas</a>
            <a href="/market-research" className="rounded-lg px-3 py-2 hover:bg-slate-800">Market</a>
            <a href="/competitors" className="rounded-lg px-3 py-2 hover:bg-slate-800">Competitors</a>
            <a href="/strategy" className="rounded-lg px-3 py-2 hover:bg-slate-800">Strategy</a>
            <a href="/reports" className="rounded-lg px-3 py-2 hover:bg-slate-800">Reports</a>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-6 py-16">
        <p className="font-semibold tracking-wider text-blue-400">{config.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold md:text-5xl">{config.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-400">{config.description}</p>

        <form onSubmit={handleSubmit} className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl print:hidden">
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setMode("quick")} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${mode === "quick" ? "border-blue-500 bg-blue-600/20 text-blue-300" : "border-slate-700 text-slate-400"}`}>
              ⚡ Quick Search
            </button>
            <button type="button" onClick={() => setMode("deep")} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${mode === "deep" ? "border-purple-500 bg-purple-600/20 text-purple-300" : "border-slate-700 text-slate-400"}`}>
              🔬 Deep Research
            </button>
          </div>
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={config.placeholder} aria-label={`${config.title} question`} rows={4} className="mt-5 w-full rounded-xl bg-slate-950 px-4 py-3 text-white outline-none ring-1 ring-slate-700 focus:ring-blue-500" />
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <input type="number" min="1" value={budget} onChange={(event) => setBudget(event.target.value)} placeholder="Maximum budget (₹)" aria-label="Maximum budget" className="rounded-xl bg-slate-950 px-4 py-3 outline-none ring-1 ring-slate-700 focus:ring-blue-500" />
            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="State or city" aria-label="Location" className="rounded-xl bg-slate-950 px-4 py-3 outline-none ring-1 ring-slate-700 focus:ring-blue-500" />
            <input value={industry} onChange={(event) => setIndustry(event.target.value)} placeholder="Industry (optional)" aria-label="Industry" className="rounded-xl bg-slate-950 px-4 py-3 outline-none ring-1 ring-slate-700 focus:ring-blue-500" />
          </div>
          <button type="submit" disabled={loading || !question.trim()} className="mt-4 rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50">
            {loading ? "Researching..." : mode === "deep" ? "Generate Deep Report" : "Run Quick Search"}
          </button>
        </form>

        {error && <p className="mt-5 rounded-xl border border-red-900 bg-red-950/40 p-4 text-red-300">{error}</p>}
        {answer && (
          <section id="research-report" className="prose prose-invert mt-8 max-w-none rounded-2xl border border-slate-800 bg-slate-900/70 p-6 print:mt-0 print:border-0 print:bg-white print:p-0 print:text-black">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <h2 className="m-0 text-2xl font-bold text-white">{config.title} Result</h2>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400">{mode === "deep" ? "Deep Research" : "Quick Search"}</span>
            </div>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5 print:hidden">
              <button type="button" onClick={handleSaveReport} disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50">
                {saving ? "Saving..." : "Save Report"}
              </button>
              <button type="button" onClick={handleDownloadPdf} className="rounded-lg border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-300 hover:bg-blue-600/20">
                Download as PDF
              </button>
              {saveMessage && <span className="text-sm text-slate-400">{saveMessage}</span>}
              {!authUser && <a href="/login" className="text-sm text-blue-400 hover:text-blue-300">Sign in to save</a>}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
