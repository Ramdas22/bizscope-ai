"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const defaultSettings = {
  defaultMode: "quick",
  defaultLanguage: "English",
  defaultPreference: "Any",
  defaultLocation: "",
  defaultBudget: "",
  country: "India",
  currency: "INR",
  timezone: "Asia/Kolkata",
  answerLength: "Detailed",
  audience: "Beginner-friendly",
  tone: "Simple language",
  includeExamples: true,
  includeTables: true,
  includeKeyFindings: true,
  includeRecommendations: true,
  researchCountry: "India",
  officialSources: true,
  marketSources: true,
  competitorInformation: true,
  showCitations: true,
  latestInformation: true,
  theme: "Dark",
  fontSize: "Medium",
  layout: "Comfortable",
};

const tabs = [
  { id: "general", label: "General" },
  { id: "preferences", label: "Preferences" },
  { id: "account", label: "Account" },
];

const generalFields = [
  ["defaultLanguage", "Language", "select", ["English", "Hindi"]],
  ["country", "Country / region", "text"],
  ["currency", "Currency", "select", ["INR", "USD", "EUR", "GBP"]],
  ["timezone", "Time zone", "text"],
  [
    "defaultMode",
    "Default research mode",
    "select",
    [["quick", "Quick Search"], ["deep", "Deep Research"]],
  ],
];

const researchFields = [
  ["researchCountry", "Research country", "text"],
  ["defaultPreference", "Business model", "select", ["Any", "Online", "Offline", "Hybrid"]],
  ["defaultLocation", "Default location", "text"],
  ["defaultBudget", "Default budget (₹)", "number"],
];

const researchToggles = [
  ["officialSources", "Prioritise official sources", "Prefer government and institutional sources when relevant."],
  ["marketSources", "Include market sources", "Use current market and industry information."],
  ["competitorInformation", "Include competitor information", "Look for relevant competitors and alternatives."],
  ["showCitations", "Show citations", "Include source references with research results."],
  ["latestInformation", "Prefer recent information", "Prioritise the latest available sources."],
];

const answerFields = [
  ["answerLength", "Answer length", "select", ["Short", "Detailed"]],
  ["audience", "Explanation level", "select", ["Beginner-friendly", "Professional"]],
  ["tone", "Language style", "select", ["Simple language", "Technical language"]],
];

const answerToggles = [
  ["includeExamples", "Include examples"],
  ["includeTables", "Include tables"],
  ["includeKeyFindings", "Include key findings"],
  ["includeRecommendations", "Include recommendations"],
];

const navItems = [
  { href: "/", label: "Overview", icon: "overview" },
  { href: "/workspace", label: "Workspace", icon: "workspace" },
  { href: "/#saved-workspace", label: "Saved research", icon: "saved" },
  { href: "/settings", label: "Settings", icon: "settings" },
  { href: "/contact", label: "Help & support", icon: "help" },
];

function Icon({ name, className = "h-5 w-5" }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    workspace: <><path d="M4 19.5h16" /><path d="M6 16V9.5l4-3 4 3V16" /><path d="M14 16v-4l3-2 2 1.5V16" /><path d="M9 16v-3h2v3" /></>,
    saved: <><path d="M6 3.75h12a1.5 1.5 0 0 1 1.5 1.5v15L12 16l-7.5 4.25v-15A1.5 1.5 0 0 1 6 3.75Z" /><path d="M8.5 8h7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.2.9-1.2 2.1-1.4-.5a7.8 7.8 0 0 1-1.5.9l-.2 1.5h-2.4l-.3-1.5a7.8 7.8 0 0 1-1.5-.9l-1.4.5-1.2-2.1 1.2-.9a7.2 7.2 0 0 1 0-1.8l-1.2-.9 1.2-2.1 1.4.5a7.8 7.8 0 0 1 1.5-.9l.3-1.5h2.4l.2 1.5a7.8 7.8 0 0 1 1.5.9l1.4-.5 1.2 2.1-1.2.9a7.2 7.2 0 0 1 0 1.8Z" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1.1 1.1-1.9 1.3-1.9 3" /><path d="M12 17.5h.01" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function SettingField({ field, settings, onChange, disabled }) {
  const [key, label, type, choices] = field;
  const inputClassName =
    "mt-2 min-h-11 w-full rounded-xl border border-[#303236] bg-[#151618] px-3.5 text-sm text-slate-200 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50";

  return (
    <label className="block min-w-0 text-sm font-medium text-slate-300">
      {label}
      {type === "select" ? (
        <select
          className={inputClassName}
          disabled={disabled}
          onChange={(event) => onChange(key, event.target.value)}
          value={settings[key]}
        >
          {choices.map((choice) => {
            const [value, text] = Array.isArray(choice) ? choice : [choice, choice];
            return <option key={value} value={value}>{text}</option>;
          })}
        </select>
      ) : (
        <input
          className={inputClassName}
          disabled={disabled}
          min={type === "number" ? "1" : undefined}
          onChange={(event) => onChange(key, event.target.value)}
          type={type}
          value={settings[key]}
        />
      )}
    </label>
  );
}

function ToggleField({ field, settings, onChange, disabled }) {
  const [key, label, description] = field;

  return (
    <label className="flex min-h-[68px] cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#292b2e] bg-[#151618] px-4 py-3">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-slate-200">{label}</span>
        {description && <span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          checked={Boolean(settings[key])}
          className="peer sr-only"
          disabled={disabled}
          onChange={(event) => onChange(key, event.target.checked)}
          type="checkbox"
        />
        <span className="h-6 w-11 rounded-full bg-[#404247] transition peer-checked:bg-blue-600 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-400 peer-disabled:opacity-50" />
        <span className="pointer-events-none absolute left-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

function ThemePreview({ theme, selected, onSelect, disabled }) {
  const light = theme === "Light";
  const system = theme === "System";

  return (
    <button
      aria-pressed={selected}
      className={`group rounded-2xl border p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-60 ${
        selected
          ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/30"
          : "border-[#303236] bg-[#17181a] hover:border-[#55585e]"
      }`}
      disabled={disabled}
      onClick={onSelect}
      type="button"
    >
      <div className={`flex h-32 overflow-hidden rounded-xl border p-2.5 ${light ? "border-slate-200 bg-slate-100" : "border-[#293242] bg-[#0d1726]"}`}>
        <div className={`w-[25%] space-y-2 rounded-md p-2 ${light ? "bg-white" : "bg-[#111d2d]"}`}>
          <div className={`h-2 w-3/4 rounded-full ${light ? "bg-blue-500" : "bg-blue-500"}`} />
          <div className={`mt-4 h-2 rounded-full ${light ? "bg-slate-200" : "bg-slate-700"}`} />
          <div className={`h-2 rounded-full ${light ? "bg-slate-200" : "bg-slate-700"}`} />
          <div className={`h-2 w-4/5 rounded-full ${light ? "bg-slate-200" : "bg-slate-700"}`} />
        </div>
        <div className={`ml-2 flex-1 rounded-md p-2 ${light ? "bg-white" : "bg-[#17263a]"}`}>
          <div className={`h-2 w-2/5 rounded-full ${light ? "bg-slate-200" : "bg-slate-600"}`} />
          <div className="mt-2 grid h-[76px] grid-cols-2 gap-2">
            <div className={`rounded-md ${light ? "bg-blue-100" : "bg-blue-600/75"}`} />
            <div className={`rounded-md ${light ? "bg-slate-100" : "bg-[#0d1726]"}`} />
          </div>
        </div>
      </div>
      <span className="mt-3 flex items-center justify-between gap-3">
        <span>
          <span className="block text-sm font-medium text-slate-100">{theme} mode{selected ? " (Active)" : ""}</span>
          <span className="mt-1 block text-xs text-slate-500">
            {light ? "Bright and clear" : system ? "Use your device preference" : "Easy on the eyes"}
          </span>
        </span>
        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${selected ? "border-blue-400" : "border-slate-500"}`}>
          {selected && <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />}
        </span>
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [savedSettings, setSavedSettings] = useState(defaultSettings);
  const [activeTab, setActiveTab] = useState("preferences");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const hasChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("bizscope-settings") || "null");
        const loaded = saved && typeof saved === "object" && !Array.isArray(saved)
          ? { ...defaultSettings, ...saved }
          : defaultSettings;
        setSettings(loaded);
        setSavedSettings(loaded);
      } catch (error) {
        console.error("Could not load saved preferences:", error);
        setMessage("Saved preferences could not be read. Defaults are shown.");
      } finally {
        setReady(true);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  function updateSetting(key, value) {
    setSettings((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  function saveSettings() {
    try {
      localStorage.setItem("bizscope-settings", JSON.stringify(settings));
      setSavedSettings(settings);
      setMessage("Preferences saved on this device.");
    } catch (error) {
      console.error("Could not save preferences:", error);
      setMessage("Preferences could not be saved in this browser.");
    }
  }

  function cancelChanges() {
    setSettings(savedSettings);
    setMessage("");
  }

  function resetSettings() {
    setSettings(defaultSettings);
    setMessage("Default values selected. Save to apply them.");
  }

  const renderFields = (fields) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => (
        <SettingField
          disabled={!ready}
          field={field}
          key={field[0]}
          onChange={updateSetting}
          settings={settings}
        />
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#0b0c0e] text-slate-100">
      <div className="min-h-screen lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
        <aside className="hidden border-r border-[#222427] bg-[#0e0f11] px-4 py-6 lg:flex lg:flex-col">
          <Link className="flex items-center gap-3 px-3 text-lg font-bold tracking-tight" href="/">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500/15 text-blue-400">
              <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M3 19h18M5 16l5-5 3 2 6-7" />
                <path d="M15 6h4v4" />
              </svg>
            </span>
            <span>BizScope <span className="text-blue-400">AI</span></span>
          </Link>

          <p className="mb-3 mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">Workspace</p>
          <nav aria-label="Primary navigation" className="space-y-1">
            {navItems.map((item) => {
              const active = item.href === "/settings";
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition ${
                    active
                      ? "bg-blue-600 font-medium text-white shadow-lg shadow-blue-950/30"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                  }`}
                  href={item.href}
                  key={item.href}
                >
                  <Icon className="h-[18px] w-[18px]" name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-[#26282b] bg-[#151618] p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-300">BS</span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-200">Your preferences</span>
                <span className="mt-0.5 block text-xs text-slate-500">Saved on this device</span>
              </span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="border-b border-[#222427] bg-[#0e0f11] px-5 py-4 lg:hidden">
            <Link className="flex items-center gap-2 font-bold" href="/">
              <span className="text-blue-400">◆</span> BizScope <span className="text-blue-400">AI</span>
            </Link>
            <nav aria-label="Primary navigation" className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {navItems.map((item) => (
                <Link
                  aria-current={item.href === "/settings" ? "page" : undefined}
                  className={`shrink-0 rounded-lg px-3 py-2 text-xs ${item.href === "/settings" ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-white/[0.05]"}`}
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <header className="flex min-h-[88px] items-center justify-between gap-4 border-b border-[#222427] px-5 sm:px-8 lg:px-10">
            <div className="flex items-center gap-3">
              <Link aria-label="Back to overview" className="grid h-10 w-10 place-items-center rounded-xl bg-[#17181a] text-blue-400 transition hover:bg-[#202226]" href="/">
                <span aria-hidden="true" className="text-xl">←</span>
              </Link>
              <div>
                <p className="text-xs font-medium text-slate-500">Workspace / Settings</p>
                <h1 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">Settings</h1>
              </div>
            </div>
            <span className="hidden items-center gap-2 rounded-xl border border-[#282a2d] bg-[#151618] px-3.5 py-2.5 text-xs text-slate-500 sm:flex">
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              Preferences are stored locally
            </span>
          </header>

          <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Personal settings</h2>
                <p className="mt-1 text-sm text-slate-500">Customize how BizScope AI prepares your research.</p>
              </div>
              <button
                className="rounded-xl border border-[#303236] px-3.5 py-2 text-sm text-slate-400 transition hover:border-[#51545a] hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={!ready}
                onClick={resetSettings}
                type="button"
              >
                Reset to defaults
              </button>
            </div>

            <section className="overflow-hidden rounded-[24px] border border-[#25272a] bg-[#151618] shadow-2xl shadow-black/20">
              <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto border-b border-[#292b2e] px-4 pt-4 sm:px-6">
                {tabs.map((tab) => (
                  <button
                    aria-pressed={activeTab === tab.id}
                    className={`min-h-10 shrink-0 rounded-t-xl px-4 text-sm font-medium transition ${
                      activeTab === tab.id
                        ? "bg-blue-600 text-white"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    }`}
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    type="button"
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>

              <div className="p-4 sm:p-6 lg:p-7">
                {!ready && <p className="mb-5 text-sm text-slate-500" role="status">Loading your preferences…</p>}

                {activeTab === "general" && (
                  <section aria-labelledby="general-heading" className="rounded-2xl bg-[#101112] p-4 sm:p-6">
                    <div className="mb-5">
                      <h3 className="font-semibold" id="general-heading">General preferences</h3>
                      <p className="mt-1 text-sm text-slate-500">Set your default language, region, and research mode.</p>
                    </div>
                    {renderFields(generalFields)}
                  </section>
                )}

                {activeTab === "preferences" && (
                  <div className="space-y-5">
                    <section className="rounded-2xl bg-[#101112] p-4 sm:p-6">
                      <div className="mb-5">
                        <h3 className="font-semibold">Select theme</h3>
                        <p className="mt-1 text-sm text-slate-500">Choose the appearance for your BizScope workspace.</p>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {["Light", "Dark", "System"].map((theme) => (
                          <ThemePreview
                            disabled={!ready}
                            key={theme}
                            onSelect={() => updateSetting("theme", theme)}
                            selected={settings.theme === theme}
                            theme={theme}
                          />
                        ))}
                      </div>
                      <div className="mt-5">
                        {renderFields([
                          ["fontSize", "Text size", "select", ["Small", "Medium", "Large"]],
                          ["layout", "Layout density", "select", ["Comfortable", "Compact"]],
                        ])}
                      </div>
                    </section>

                    <section className="rounded-2xl bg-[#101112] p-4 sm:p-6">
                      <div className="mb-5">
                        <h3 className="font-semibold">Research preferences</h3>
                        <p className="mt-1 text-sm text-slate-500">Guide the scope and sources used for new searches.</p>
                      </div>
                      {renderFields(researchFields)}
                      <div className="mt-5 grid gap-3 md:grid-cols-2">
                        {researchToggles.map((field) => (
                          <ToggleField
                            disabled={!ready}
                            field={field}
                            key={field[0]}
                            onChange={updateSetting}
                            settings={settings}
                          />
                        ))}
                      </div>
                    </section>

                    <section className="rounded-2xl bg-[#101112] p-4 sm:p-6">
                      <div className="mb-5">
                        <h3 className="font-semibold">AI response preferences</h3>
                        <p className="mt-1 text-sm text-slate-500">Choose the format and level of detail for your reports.</p>
                      </div>
                      {renderFields(answerFields)}
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {answerToggles.map((field) => (
                          <ToggleField
                            disabled={!ready}
                            field={field}
                            key={field[0]}
                            onChange={updateSetting}
                            settings={settings}
                          />
                        ))}
                      </div>
                    </section>
                  </div>
                )}

                {activeTab === "account" && (
                  <div className="space-y-5">
                    <section className="rounded-2xl bg-[#101112] p-4 sm:p-6">
                      <h3 className="font-semibold">Account & profile</h3>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                        Manage your profile, saved research, and account access in your workspace. Preferences on this page are saved in this browser.
                      </p>
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <Link className="rounded-xl border border-[#292b2e] bg-[#151618] p-4 text-sm font-medium text-slate-200 transition hover:border-blue-500/60" href="/workspace#profile">
                          Manage profile <span className="float-right text-blue-400">→</span>
                        </Link>
                        <Link className="rounded-xl border border-[#292b2e] bg-[#151618] p-4 text-sm font-medium text-slate-200 transition hover:border-blue-500/60" href="/#saved-workspace">
                          Saved research <span className="float-right text-blue-400">→</span>
                        </Link>
                        <Link className="rounded-xl border border-[#292b2e] bg-[#151618] p-4 text-sm font-medium text-slate-200 transition hover:border-blue-500/60" href="/login">
                          Sign in or register <span className="float-right text-blue-400">→</span>
                        </Link>
                        <Link className="rounded-xl border border-[#292b2e] bg-[#151618] p-4 text-sm font-medium text-slate-200 transition hover:border-blue-500/60" href="/contact">
                          Contact support <span className="float-right text-blue-400">→</span>
                        </Link>
                      </div>
                    </section>
                    <p className="rounded-xl border border-[#292b2e] bg-[#101112] p-4 text-xs leading-5 text-slate-500">
                      Account credentials and provider keys are not editable here. Search preferences are stored locally in this browser.
                    </p>
                  </div>
                )}
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#292b2e] px-4 py-4 sm:px-6 sm:py-5 lg:px-7">
                <p aria-live="polite" className={`min-h-5 text-sm ${message.includes("could not") ? "text-rose-300" : "text-emerald-300"}`}>
                  {message || (hasChanges ? "You have unsaved changes." : "All changes are saved.")}
                </p>
                <div className="ml-auto flex gap-3">
                  <button
                    className="min-h-10 rounded-xl border border-[#333539] px-4 text-sm font-medium text-slate-300 transition hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={!ready || !hasChanges}
                    onClick={cancelChanges}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button
                    className="min-h-10 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={!ready || !hasChanges}
                    onClick={saveSettings}
                    type="button"
                  >
                    Save changes
                  </button>
                </div>
              </footer>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
