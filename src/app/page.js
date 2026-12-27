import Link from "next/link";

const searchOptions = [
  {
    title: "Quick Search",
    description: "Get a fast, source-backed answer to a business question.",
    href: "/search/quick",
    action: "Start a quick search",
    accent: "text-blue-400",
  },
  {
    title: "Deep Search",
    description: "Explore a question in depth with detailed research and analysis.",
    href: "/search/deep",
    action: "Start deep research",
    accent: "text-purple-400",
  },
  {
    title: "Research Report",
    description: "Create a structured report with findings, risks, and recommendations.",
    href: "/reports",
    action: "Create a report",
    accent: "text-emerald-400",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <Link href="/" className="text-2xl font-bold text-blue-400">
            BizScope AI
          </Link>
        </header>

        <section className="py-10 sm:py-14" aria-labelledby="search-options-title">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
            Business research
          </p>
          <h1 id="search-options-title" className="mt-3 text-3xl font-bold sm:text-4xl">
            What would you like to research?
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-400">
            Choose a search depth or create a complete research report.
          </p>

          <nav
            aria-label="Research options"
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {searchOptions.map((option) => (
              <Link
                key={option.href}
                href={option.href}
                className="group flex min-h-48 flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:-translate-y-0.5 hover:border-blue-500 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <h2 className={`text-lg font-semibold ${option.accent}`}>{option.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-400">
                  {option.description}
                </p>
                <span className="mt-5 text-sm font-semibold text-blue-300 group-hover:text-blue-200">
                  {option.action} <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </main>
  );
}
