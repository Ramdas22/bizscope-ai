
"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState("quick");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e) {
    e.preventDefault();

    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          mode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Search failed");
      }

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* Navigation */}
      <nav className="border-b border-slate-800 px-8 py-6">
        <h1 className="text-2xl font-bold text-blue-400">
          BusinessAI
        </h1>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-20 text-center">

        {/* Hero Section */}
        <p className="mb-4 font-semibold text-blue-400">
          THINK SMARTER. BUILD BETTER.
        </p>

        <h2 className="text-4xl font-bold md:text-6xl">
          Your Business Questions,
          <span className="text-blue-400">
            {" "}Answered by AI.
          </span>
        </h2>

        <p className="mt-6 text-lg text-slate-400">
          Research markets, discover opportunities, analyse competitors
          and explore business ideas with AI.
        </p>

        {/* Research Mode Selector */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">

          <button
            type="button"
            onClick={() => setMode("quick")}
            className={`rounded-xl border px-6 py-3 font-semibold transition ${
              mode === "quick"
                ? "border-blue-500 bg-blue-600/20 text-blue-300"
                : "border-slate-700 bg-slate-900 text-slate-400 hover:border-blue-500"
            }`}
          >
            ⚡ Quick Search

            <span className="mt-1 block text-xs font-normal">
              Fast answers and key insights
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMode("deep")}
            className={`rounded-xl border px-6 py-3 font-semibold transition ${
              mode === "deep"
                ? "border-purple-500 bg-purple-600/20 text-purple-300"
                : "border-slate-700 bg-slate-900 text-slate-400 hover:border-purple-500"
            }`}
          >
            🔬 Deep Research

            <span className="mt-1 block text-xs font-normal">
              Detailed analysis and reports
            </span>
          </button>

        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mt-10">

          <div className="flex flex-col gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-3 sm:flex-row">

            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about business..."
              className="min-w-0 flex-1 bg-transparent px-4 py-3 outline-none"
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="rounded-xl bg-blue-600 px-8 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              {loading
                ? "Researching..."
                : mode === "deep"
                ? "Start Research"
                : "Search"}
            </button>

          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-800 bg-red-950/40 p-4 text-left text-red-300">
            {error}
          </div>
        )}

        {/* Loading Message */}
        {loading && (
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-8">

            <div className="animate-pulse text-blue-400">
              BusinessAI is analysing your question...
            </div>

            <p className="mt-2 text-sm text-slate-400">
              {mode === "deep"
                ? "Conducting detailed business research and analysis."
                : "Finding relevant information and generating insights."}
            </p>

          </div>
        )}

        {/* Research Results */}
        {answer && (
          <section className="mt-10 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-left">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-6 py-5">

              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                  BusinessAI Report
                </p>

                <h3 className="mt-1 text-xl font-bold">
                  {mode === "deep"
                    ? "Deep Research Results"
                    : "Quick Search Results"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(answer)
                }
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:border-blue-500 hover:text-white"
              >
                Copy Answer
              </button>

            </div>

            <div className="overflow-x-auto px-6 py-8 text-slate-200">

              <article
                className="max-w-none break-words text-base leading-8
                [&_h1]:mb-5 [&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white
                [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-blue-300
                [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-white
                [&_p]:mb-5
                [&_strong]:font-bold [&_strong]:text-white
                [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-7
                [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-7
                [&_li]:pl-1
                [&_a]:text-blue-400 [&_a]:underline [&_a]:underline-offset-4
                [&_blockquote]:my-5 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400
                [&_hr]:my-8 [&_hr]:border-slate-700
                [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm
                [&_th]:border [&_th]:border-slate-700 [&_th]:bg-slate-800 [&_th]:p-3 [&_th]:text-left [&_th]:font-semibold [&_th]:text-blue-300
                [&_td]:border [&_td]:border-slate-700 [&_td]:p-3
                [&_tr:nth-child(even)]:bg-slate-800/40
                [&_code]:rounded [&_code]:bg-slate-800 [&_code]:px-2 [&_code]:py-1 [&_code]:text-blue-300"
              >

                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ children, href }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {children}
                      </a>
                    ),
                  }}
                >
                  {answer}
                </ReactMarkdown>

              </article>
            </div>

            {/* Footer of Report */}
            <div className="border-t border-slate-700 px-6 py-4 text-xs text-slate-500">
              Generated by BusinessAI using local AI.
              Verify important business estimates independently.
            </div>

          </section>
        )}

        {/* Business Categories */}
        <div className="mt-10 flex flex-wrap justify-center gap-3">

          {[
            "Business Ideas",
            "Market Research",
            "Competitor Analysis",
            "Startup Strategy",
          ].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuestion(item)}
              className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-blue-500"
            >
              {item}
            </button>
          ))}

        </div>

      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-slate-500">
        BusinessAI — AI-powered business research.
      </footer>

    </main>
  );
}
