"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function getSafeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function getSafeSources(sources) {
  const seenIds = new Set();

  return (Array.isArray(sources) ? sources : [])
    .map((source, index) => {
      if (!source || typeof source !== "object") return null;

      const id = Number.isSafeInteger(source.id) ? source.id : index + 1;
      const url = getSafeUrl(source.url);

      if (!url || seenIds.has(id)) return null;
      seenIds.add(id);

      return {
        id,
        url,
        title: typeof source.title === "string" ? source.title : "",
        domain: typeof source.domain === "string" && source.domain.trim()
          ? source.domain
          : new URL(url).hostname,
        sourceType: typeof source.sourceType === "string" ? source.sourceType : "",
        publishedDate: typeof source.publishedDate === "string" ? source.publishedDate : "",
      };
    })
    .filter(Boolean);
}

export default function ResearchReport({
  answer,
  question,
  mode,
  sources = [],
  onSave,
  saving = false,
  saveMessage = "",
  canSave = false,
}) {
  const [exportMessage, setExportMessage] = useState("");
  const validSources = getSafeSources(sources);
  const sourceIds = new Set(validSources.map((source) => source.id));
  const reportText = typeof answer === "string" ? answer : "";
  const answerBody = validSources.length
    ? reportText.replace(/\n## Sources\s*\n[\s\S]*$/i, "").trim()
    : reportText;
  const linkedCitations = validSources.length
    ? answerBody.replace(/\[Source\s+(\d+)\](?!\()/gi, (citation, id) =>
        sourceIds.has(Number(id)) ? `[${citation.slice(1, -1)}](#citation-${id})` : citation
      )
    : answerBody;

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(reportText);
      setExportMessage("Report copied to clipboard.");
    } catch (error) {
      console.error("Could not copy report:", error);
      setExportMessage("Could not copy the report. Check browser clipboard permissions.");
    }
  }

  function downloadMarkdown() {
    try {
      const safeName = (question || "business-research-report")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "business-research-report";
      const blob = new Blob([reportText], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${safeName}.md`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportMessage("Markdown report downloaded.");
    } catch (error) {
      console.error("Could not download report:", error);
      setExportMessage("Could not download the report.");
    }
  }

  function printReport() {
    window.print();
  }

  return (
    <section
      aria-labelledby="research-report-title"
      className="report-card mt-10 overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/90 text-left shadow-2xl shadow-black/20"
      id="research-report"
    >
      <header className="border-b border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 px-5 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-blue-400/25 bg-blue-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200">
                Research report
              </span>
              <span className="rounded-full border border-slate-600 bg-slate-950/50 px-3 py-1 text-xs text-slate-300">
                {mode === "deep" ? "Deep Research" : "Quick Search"}
              </span>
            </div>
            <h2 className="mt-4 max-w-4xl break-words text-xl font-semibold leading-8 text-white sm:text-2xl" id="research-report-title">
              {question?.trim() || "Business research results"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {validSources.length
                ? `${validSources.length} cited sources · Evidence and analysis`
                : "Evidence and analysis · Source list included in report"}
            </p>
          </div>

          <div aria-label="Report export actions" className="report-export-controls flex flex-wrap gap-2">
            <button
              className="rounded-xl border border-slate-600 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10"
              onClick={copyReport}
              type="button"
            >
              Copy report
            </button>
            <button
              className="rounded-xl border border-slate-600 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10"
              onClick={downloadMarkdown}
              type="button"
            >
              Download .md
            </button>
            <button
              className="rounded-xl border border-slate-600 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10"
              onClick={printReport}
              type="button"
            >
              Print / Save PDF
            </button>
            {onSave && canSave && (
              <button
                className="rounded-xl bg-emerald-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={saving}
                onClick={onSave}
                type="button"
              >
                {saving ? "Saving…" : "Save report"}
              </button>
            )}
          </div>
        </div>
        {(exportMessage || saveMessage) && (
          <p aria-live="polite" className="mt-4 text-sm text-emerald-300" role="status">
            {saveMessage || exportMessage}
          </p>
        )}
        {!canSave && onSave && (
          <a className="report-export-controls mt-3 inline-block text-sm text-blue-300 hover:text-blue-200" href="/login">
            Sign in to save this report
          </a>
        )}
      </header>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1fr)_300px]">
        <article className="report-content min-w-0 px-5 py-7 text-slate-200 sm:px-8 sm:py-8">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ children, href }) => {
                if (href?.startsWith("#citation-")) {
                  return <a className="font-semibold text-blue-300 underline decoration-blue-400/50 underline-offset-4 hover:text-blue-200" href={href}>{children}</a>;
                }

                const safeHref = getSafeUrl(href);
                return safeHref
                  ? <a href={safeHref} rel="noopener noreferrer" target="_blank">{children}</a>
                  : <span>{children}</span>;
              },
            }}
          >
            {linkedCitations}
          </ReactMarkdown>
        </article>

        {validSources.length > 0 && (
          <aside aria-labelledby="report-sources-title" className="border-t border-slate-700/80 bg-slate-950/35 px-5 py-6 sm:px-8 xl:border-l xl:border-t-0 xl:px-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-white" id="report-sources-title">Sources & citations</h3>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{validSources.length}</span>
            </div>
            <ol className="mt-4 space-y-3">
              {validSources.map((source) => (
                <li className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5" id={`citation-${source.id}`} key={`${source.id}-${source.url}`}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">Source {source.id}</p>
                  <p className="mt-1.5 text-sm font-medium leading-5 text-slate-200">{source.title || source.domain}</p>
                  <p className="mt-1 break-all text-xs text-slate-500">{source.domain}</p>
                  {source.sourceType && <p className="mt-2 text-xs text-slate-400">{source.sourceType}</p>}
                  {source.publishedDate && <p className="mt-1 text-xs text-slate-500">Reported: {source.publishedDate}</p>}
                  <a
                    className="mt-3 inline-flex text-xs font-semibold text-blue-300 hover:text-blue-200"
                    href={source.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Open source <span aria-hidden="true" className="ml-1">↗</span>
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        )}
      </div>

      <footer className="border-t border-slate-700/80 px-5 py-4 text-xs leading-5 text-slate-500 sm:px-8">
        Generated by BizScope AI. Verify important business estimates and decisions independently.
      </footer>
    </section>
  );
}
