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

function getSafeFileName(question) {
  return (question || "business-research-report")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "business-research-report";
}

function toCsvCell(value) {
  const text = String(value ?? "").replace(/[\r\n\t]+/g, " ");
  const safeText = /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function normalizeSources(sources) {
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

function getSafeSources(sources, answer) {
  const structuredSources = normalizeSources(sources);
  if (structuredSources.length > 0) return structuredSources;

  const sourceSection = typeof answer === "string"
    ? answer.match(/\n## Sources\s*\n([\s\S]*)$/i)?.[1] || ""
    : "";
  const markdownSources = [...sourceSection.matchAll(
    /^\s*(\d+)\.\s+\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gm
  )].map(([, id, title, url]) => ({
    id: Number(id),
    title,
    url,
  }));

  return normalizeSources(markdownSources);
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
  const reportText = typeof answer === "string" ? answer : "";
  const validSources = getSafeSources(sources, reportText);
  const sourceIds = new Set(validSources.map((source) => source.id));
  const answerBody = validSources.length
    ? reportText.replace(/\n## Sources\s*\n[\s\S]*$/i, "").trim()
    : reportText;
  const citationReferences = [...answerBody.matchAll(/\[Source\s+(\d+)\]/gi)]
    .filter(([, id]) => sourceIds.has(Number(id)));
  const citedSourceCount = new Set(citationReferences.map(([, id]) => Number(id))).size;
  const datedSourceCount = validSources.filter((source) => source.publishedDate).length;
  const sourceTypeCounts = validSources.reduce((counts, source) => {
    const type = source.sourceType || "Web source";
    counts.set(type, (counts.get(type) || 0) + 1);
    return counts;
  }, new Map());
  const sourceTypes = [...sourceTypeCounts.entries()];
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
      const blob = new Blob([reportText], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${getSafeFileName(question)}.md`;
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

  function downloadSourcesCsv() {
    try {
      const rows = [
        ["Citation", "Title", "Domain", "URL", "Source type", "Published date"],
        ...validSources.map((source) => [
          `Source ${source.id}`,
          source.title,
          source.domain,
          source.url,
          source.sourceType,
          source.publishedDate,
        ]),
      ];
      const csv = `\uFEFF${rows.map((row) => row.map(toCsvCell).join(",")).join("\r\n")}`;
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${getSafeFileName(question)}-sources.csv`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportMessage("Citation sources downloaded as CSV.");
    } catch (error) {
      console.error("Could not download citation sources:", error);
      setExportMessage("Could not download citation sources.");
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
              <span className="rounded-full border border-violet-400/25 bg-violet-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-200">
                Research intelligence
              </span>
              <span className="rounded-full border border-slate-600 bg-slate-950/50 px-3 py-1 text-xs text-slate-300">
                {mode === "deep" ? "Deep Research" : "Quick Search"}
              </span>
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Source-backed business report
            </p>
            <h2 className="mt-2 max-w-4xl break-words text-xl font-semibold leading-8 text-white sm:text-2xl" id="research-report-title">
              {question?.trim() || "Business research results"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {validSources.length
                ? `${validSources.length} sources reviewed · ${citedSourceCount} cited in the report`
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
              Download report .md
            </button>
            {validSources.length > 0 && (
              <button
                className="rounded-xl border border-slate-600 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10"
                onClick={downloadSourcesCsv}
                type="button"
              >
                Download sources .csv
              </button>
            )}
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
          <p aria-live="polite" className="report-export-status mt-4 text-sm text-emerald-300" role="status">
            {saveMessage || exportMessage}
          </p>
        )}
        {!canSave && onSave && (
          <a className="report-export-controls mt-3 inline-block text-sm text-blue-300 hover:text-blue-200" href="/login">
            Sign in to save this report
          </a>
        )}
        <nav aria-label="Report sections" className="report-export-controls mt-6 flex flex-wrap gap-2 border-t border-slate-700/70 pt-4">
          <a className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:border-violet-400/60 hover:text-white" href="#report-findings">
            Findings
          </a>
          {validSources.length > 0 && (
            <a className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:border-violet-400/60 hover:text-white" href="#report-source-list">
              Sources & citations ({validSources.length})
            </a>
          )}
        </nav>
      </header>

      <div className="report-metrics grid gap-3 border-b border-slate-700/80 bg-slate-950/30 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">
        {[
          ["Sources reviewed", validSources.length, "source links included"],
          ["Inline citations", citationReferences.length, `${citedSourceCount} sources cited`],
          ["Dated sources", `${datedSourceCount}/${validSources.length}`, "with reported dates"],
          ["Research depth", mode === "deep" ? "Deep" : "Quick", "analysis mode"],
        ].map(([label, value, detail]) => (
          <article className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4" key={label}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</p>
            <p className="mt-1 text-xs text-slate-400">{detail}</p>
          </article>
        ))}
      </div>

      <div className="report-layout grid gap-0 xl:grid-cols-[minmax(0,1fr)_320px]">
        <article className="report-content min-w-0 px-5 py-7 text-slate-200 sm:px-8 sm:py-8" id="report-findings">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-300">Report findings</p>
              <p className="mt-1 text-xs text-slate-500">Inline citations link to the evidence panel.</p>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs text-slate-400">
              {citationReferences.length} citation references
            </span>
          </div>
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
          <aside aria-labelledby="report-sources-title" className="border-t border-slate-700/80 bg-slate-950/35 px-5 py-6 sm:px-8 xl:border-l xl:border-t-0 xl:px-5" id="report-source-list">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-white" id="report-sources-title">Sources & citations</h3>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{validSources.length}</span>
            </div>
            {sourceTypes.length > 0 && (
              <section aria-label="Source types" className="report-source-mix mt-5 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                <h4 className="text-xs font-semibold text-slate-300">Evidence by source type</h4>
                <ul className="mt-3 space-y-3">
                  {sourceTypes.map(([type, count]) => (
                    <li key={type}>
                      <div className="flex items-start justify-between gap-2 text-[11px]">
                        <span className="leading-4 text-slate-400">{type}</span>
                        <span className="shrink-0 text-slate-300">{count}</span>
                      </div>
                      <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                          style={{ width: `${Math.round((count / validSources.length) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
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
