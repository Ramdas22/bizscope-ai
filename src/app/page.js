
"use client";

import { useEffect, useState } from "react";
import ResearchReport from "../components/research-report";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "../lib/supabase/client";

const researchToolOptions = [
  {
    id: "general",
    label: "General research",
    prompt: "",
    description: "Explore a business question using current sources.",
  },
  {
    id: "business-ideas",
    label: "Business ideas",
    prompt: "Suggest practical business ideas for my budget, location, and skills.",
    description: "Find practical opportunities matched to your situation.",
  },
  {
    id: "market-research",
    label: "Market research",
    prompt: "Research demand, customer segments, trends, and market conditions for my business idea.",
    description: "Understand customers, demand, and market conditions.",
  },
  {
    id: "competitors",
    label: "Competitor analysis",
    prompt: "Analyse relevant competitors, their positioning, and ways my business could stand apart.",
    description: "Compare competitors and identify differentiation opportunities.",
  },
  {
    id: "strategy",
    label: "Startup strategy",
    prompt: "Create a practical startup strategy with launch steps, investment considerations, and risks.",
    description: "Turn an idea into a practical launch plan.",
  },
  {
    id: "reports",
    label: "Research report",
    prompt: "Prepare a detailed, source-backed business research report with findings, costs, risks, and recommendations.",
    description: "Build a structured report with citations and recommendations.",
  },
];

export default function Home() {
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
  const [question, setQuestion] = useState("");
  const [budget, setBudget] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState("");
  const [availableSpace, setAvailableSpace] = useState("");
  const [industry, setIndustry] = useState("");
  const [onlinePreference, setOnlinePreference] = useState("Any");
  const [language, setLanguage] = useState("English");
  const [mode, setMode] = useState("quick");
  const [selectedResearchTool, setSelectedResearchTool] = useState("general");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(null);
  const [savedResearch, setSavedResearch] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [settings, setSettings] = useState(defaultSettings);
  const [profileAvatar, setProfileAvatar] = useState("");
  const [profileLogo, setProfileLogo] = useState("");
  const [profileNameInput, setProfileNameInput] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  const profileLogos = ["🚀", "💡", "📊", "🧭", "🌱", "⚡"];

  useEffect(() => {
    try {
      const storedSettings = JSON.parse(localStorage.getItem("bizscope-settings") || "null");
      const nextSettings = { ...defaultSettings, ...(storedSettings || {}) };
      setSettings(nextSettings);
      setMode(nextSettings.defaultMode);
      setLanguage(nextSettings.defaultLanguage);
      setOnlinePreference(nextSettings.defaultPreference);
      setLocation(nextSettings.defaultLocation);
      setBudget(nextSettings.defaultBudget);
    } catch {
      // Keep the default settings if browser storage is unavailable or invalid.
    }
  }, []);

  useEffect(() => {
    setProfileNameInput(
      authUser?.user_metadata?.full_name || authUser?.user_metadata?.name || ""
    );
  }, [authUser]);

  useEffect(() => {
    setProfileAvatar(localStorage.getItem("bizscope-profile-avatar") || "");
    setProfileLogo(localStorage.getItem("bizscope-profile-logo") || "");
  }, []);

  function updateSetting(key, value) {
    const nextSettings = { ...settings, [key]: value };
    setSettings(nextSettings);
    localStorage.setItem("bizscope-settings", JSON.stringify(nextSettings));

    if (key === "defaultMode") setMode(value);
    if (key === "defaultLanguage") setLanguage(value);
    if (key === "defaultPreference") setOnlinePreference(value);
    if (key === "defaultLocation") setLocation(value);
    if (key === "defaultBudget") setBudget(value);
  }

  function resetSettings() {
    setSettings(defaultSettings);
    setMode(defaultSettings.defaultMode);
    setLanguage(defaultSettings.defaultLanguage);
    setOnlinePreference(defaultSettings.defaultPreference);
    setLocation(defaultSettings.defaultLocation);
    setBudget(defaultSettings.defaultBudget);
    localStorage.removeItem("bizscope-settings");
  }

  function handleProfilePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfileMessage("Please select an image file.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setProfileMessage("Please choose an image smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = String(reader.result || "");
      setProfileAvatar(image);
      setProfileLogo("");
      localStorage.setItem("bizscope-profile-avatar", image);
      localStorage.removeItem("bizscope-profile-logo");
      setProfileMessage("Profile photo selected.");
    };
    reader.readAsDataURL(file);
  }

  function selectProfileLogo(logo) {
    setProfileLogo(logo);
    setProfileAvatar("");
    localStorage.setItem("bizscope-profile-logo", logo);
    localStorage.removeItem("bizscope-profile-avatar");
    setProfileMessage("Profile logo selected.");
  }

  function removeProfileVisual() {
    setProfileAvatar("");
    setProfileLogo("");
    localStorage.removeItem("bizscope-profile-avatar");
    localStorage.removeItem("bizscope-profile-logo");
    setProfileMessage("Profile image removed.");
  }

  async function saveProfileName() {
    if (!authUser) {
      setProfileMessage("Sign in to save profile details.");
      return;
    }

    try {
      const { error: profileError } = await getSupabaseBrowserClient().auth.updateUser({
        data: { full_name: profileNameInput.trim() },
      });
      if (profileError) throw profileError;
      setAuthUser((user) => ({
        ...user,
        user_metadata: { ...user.user_metadata, full_name: profileNameInput.trim() },
      }));
      setProfileMessage("Profile name saved.");
    } catch (profileError) {
      setProfileMessage(profileError.message || "Could not save profile name.");
    }
  }

  async function loadSavedResearch() {
    setSavedLoading(true);
    try {
      const response = await fetch("/api/saved-research");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load saved research.");
      setSavedResearch(data.items || []);
    } catch (error) {
      setSavedMessage(error.message || "Could not load saved research.");
    } finally {
      setSavedLoading(false);
    }
  }

  useEffect(() => {
    const configured = isSupabaseConfigured();
    setAuthConfigured(configured);
    if (!configured) return undefined;

    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user || null;
      setAuthUser(user);
      if (user) loadSavedResearch();
    });
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const user = session?.user || null;
        setAuthUser(user);
        if (user) loadSavedResearch();
        else setSavedResearch([]);
      }
    );

    return () => authListener.subscription.unsubscribe();
  }, []);

  async function handleSearch(e) {
    e.preventDefault();

    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");
    setSources([]);
    setError("");
    setSavedMessage("");

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          mode,
          budget: budget.trim() ? Number(budget) : null,
          location,
          skills,
          availableSpace,
          industry,
          onlinePreference,
          language,
          preferences: settings,
          researchTool: selectedResearchTool,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Search failed");
      }

      setAnswer(data.answer);
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthLoading(true);
    setLoginMessage("");

    try {
      const supabase = getSupabaseBrowserClient();
      const result =
        authMode === "signup"
          ? await supabase.auth.signUp({
              email: loginEmail,
              password: loginPassword,
            })
          : await supabase.auth.signInWithPassword({
              email: loginEmail,
              password: loginPassword,
            });

      if (result.error) throw result.error;

      setLoginMessage(
        authMode === "signup"
          ? "Account created. Check your email if confirmation is enabled."
          : "You are signed in successfully."
      );
    } catch (error) {
      setLoginMessage(error.message || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSaveResearch() {
    if (!authUser || !answer) {
      setSavedMessage("Sign in before saving a report.");
      return;
    }

    setSavedLoading(true);
    setSavedMessage("");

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
          preferences: { skills, availableSpace, industry, onlinePreference, language },
          answer,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save report.");
      setSavedResearch((items) => [data.item, ...items.filter((item) => item.id !== data.item.id)]);
      setSavedMessage("Report saved to your workspace.");
    } catch (error) {
      setSavedMessage(error.message || "Could not save report.");
    } finally {
      setSavedLoading(false);
    }
  }

  async function handleDeleteSavedResearch(id) {
    setSavedLoading(true);
    setSavedMessage("");
    try {
      const response = await fetch(`/api/saved-research?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete report.");
      setSavedResearch((items) => items.filter((item) => item.id !== id));
      setSavedMessage("Saved report deleted.");
    } catch (error) {
      setSavedMessage(error.message || "Could not delete report.");
    } finally {
      setSavedLoading(false);
    }
  }

  function openSavedResearch(item) {
    setAnswer(item.answer);
    setSources([]);
    setQuestion(item.question || item.title);
    setMode(item.mode || "quick");
    setBudget(item.budget ? String(item.budget) : "");
    setLocation(item.location || "");
    setSavedMessage("Saved report opened.");
    window.location.hash = "reports";
  }

  function selectResearchTool(toolId, questionText) {
    const nextTool = researchToolOptions.find((tool) => tool.id === toolId);
    if (!nextTool) return;

    const currentTool = researchToolOptions.find((tool) => tool.id === selectedResearchTool);
    setSelectedResearchTool(nextTool.id);

    if (questionText !== undefined) {
      setQuestion(questionText);
    } else if (!question.trim() || question === currentTool?.prompt) {
      setQuestion(nextTool.prompt);
    }

    setMode(nextTool.id === "reports" ? "deep" : "quick");
  }

  function openResearchTool(questionText, toolId) {
    if (toolId) {
      selectResearchTool(toolId, questionText);
    } else if (questionText) {
      setQuestion(questionText);
    }

    window.location.hash = "search";
    window.requestAnimationFrame(() => {
      document.getElementById("search")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector('[aria-label="Business question"]')?.focus();
    });
  }

  const profileName =
    authUser?.user_metadata?.full_name ||
    authUser?.user_metadata?.name ||
    authUser?.email?.split("@")[0] ||
    "Account";
  const profileImage =
    profileAvatar || authUser?.user_metadata?.avatar_url || authUser?.user_metadata?.picture || "";
  const profileInitials = profileName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "A";

  async function handleGoogleLogin() {
    setAuthLoading(true);
    setLoginMessage("");

    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (error) {
      setLoginMessage(error.message || "Google sign-in failed.");
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    try {
      await getSupabaseBrowserClient().auth.signOut();
      setLoginMessage("You have been signed out.");
    } catch (error) {
      setLoginMessage(error.message || "Sign-out failed.");
    }
  }

  return (
    <main
      className={`landing-shell min-h-screen text-white ${settings.theme === "Light" ? "landing-shell-light" : ""} ${settings.fontSize === "Large" ? "text-lg" : settings.fontSize === "Small" ? "text-sm" : ""}`}
      data-layout={settings.layout.toLowerCase()}
    >

      {/* Navigation */}
      <nav className="landing-nav sticky top-0 z-30 px-5 sm:px-8">
        <div className="mx-auto flex min-h-[76px] max-w-7xl flex-wrap items-center justify-between gap-4">
          <a href="#search" className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-violet-400/30 bg-violet-500/10 text-violet-300">
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M3 19h18M5 16l5-5 3 2 6-7" />
                <path d="M15 6h4v4" />
              </svg>
            </span>
            <span>BizScope <strong className="text-violet-300">AI</strong></span>
          </a>
          <div className="hidden items-center gap-7 text-sm text-slate-400 md:flex">
            <a href="#reports" className="transition hover:text-white">Features</a>
            <a href="#tools-title" className="transition hover:text-white">Use cases</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
            <a href="/settings" className="transition hover:text-white">Settings</a>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a href="#account" className="rounded-full px-3 py-2 text-sm text-slate-300 transition hover:text-white">
              {authUser ? "My account" : "Log in"}
            </a>
            <a href="#search" onClick={(event) => { event.preventDefault(); openResearchTool(""); }} className="rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-sm font-medium text-white transition hover:border-violet-300/50 hover:bg-violet-500/15">
              Start research
            </a>
            {authUser ? (
              <a href="#account" aria-label={`Signed in as ${profileName}`} className="hidden h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-200 sm:flex">
                {profileInitials}
              </a>
            ) : null}
          </div>
        </div>
      </nav>

      <div>
      <section id="search" className="landing-hero relative isolate mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl items-start justify-center overflow-hidden px-5 pb-16 pt-12 text-center sm:px-8 sm:pt-16 lg:pt-20">
        <div aria-hidden="true" className="landing-orb" />
        <div aria-hidden="true" className="landing-particles" />
        <div aria-hidden="true" className="landing-grid" />
        <div className="relative z-10 w-full">

        {/* Hero Section */}
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[0.07] px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-violet-200 sm:text-sm">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_12px_rgba(232,121,249,0.9)]" />
          Evidence-led business research
        </p>

        <h2 className="mx-auto max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl md:text-7xl">
          Make your next move
          <span className="landing-title-glow block">with better research.</span>
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300/75 sm:text-lg sm:leading-8">
          Explore markets, validate business ideas, and understand competitors with clear, source-backed research.
        </p>

        <div className="mx-auto mt-8 max-w-4xl">
          <p className="mb-3 text-sm font-medium text-slate-300">Choose a research focus</p>
          <div aria-label="Research focus" className="flex flex-wrap justify-center gap-2" role="group">
            {researchToolOptions.map((tool) => (
              <button
                aria-pressed={selectedResearchTool === tool.id}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  selectedResearchTool === tool.id
                    ? "border-violet-300/50 bg-violet-400/15 text-violet-100"
                    : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-violet-300/30 hover:text-slate-200"
                }`}
                key={tool.id}
                onClick={() => selectResearchTool(tool.id)}
                type="button"
              >
                {tool.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {researchToolOptions.find((tool) => tool.id === selectedResearchTool)?.description}
          </p>
        </div>

        {/* Research Mode Selector */}
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">

          <button
            type="button"
            aria-pressed={mode === "quick"}
            onClick={() => setMode("quick")}
            className={`rounded-full border px-5 py-2.5 text-left text-sm font-medium transition ${
              mode === "quick"
                ? "border-violet-300/50 bg-violet-400/15 text-violet-100 shadow-[0_0_24px_rgba(139,92,246,0.16)]"
                : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-violet-300/30 hover:text-slate-200"
            }`}
          >
            <span aria-hidden="true" className="mr-2 text-violet-300">✦</span>Quick search
          </button>

          <button
            type="button"
            aria-pressed={mode === "deep"}
            onClick={() => setMode("deep")}
            className={`rounded-full border px-5 py-2.5 text-left text-sm font-medium transition ${
              mode === "deep"
                ? "border-fuchsia-300/50 bg-fuchsia-400/15 text-fuchsia-100 shadow-[0_0_24px_rgba(217,70,239,0.16)]"
                : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-fuchsia-300/30 hover:text-slate-200"
            }`}
          >
            <span aria-hidden="true" className="mr-2 text-fuchsia-300">◈</span>Deep research
          </button>

        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mx-auto mt-5 max-w-4xl">

          <div className="landing-prompt rounded-[26px] p-4 text-left sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-2 pb-4">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-400/10 text-violet-300">✦</span>
                Start a research brief
              </span>
              <span className="text-xs text-slate-500">Web research · cited sources</span>
            </div>
            <textarea
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What business question can we help you explore?"
                aria-label="Business question"
                className="mt-2 min-h-24 w-full resize-y rounded-xl bg-transparent px-3 py-4 text-base leading-7 text-white outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-violet-400/50 sm:px-4 sm:text-lg"
              />

            <div className="mt-2 grid gap-2 border-t border-white/[0.08] pt-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <input
                type="number"
                min="1"
                step="1"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Max budget (₹)"
                aria-label="Maximum investment budget in rupees"
                className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-3 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-violet-400/50"
              />

              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="State or city"
                aria-label="Business location"
                className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-3 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-violet-400/50"
              />

              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(147,51,234,0.25)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 lg:col-span-1"
              >
                {loading
                  ? "Researching..."
                  : mode === "deep"
                  ? "Start research →"
                  : "Explore →"}
              </button>
            </div>

            <details className="mt-3 rounded-xl border border-white/[0.07] bg-black/20 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-slate-400 transition hover:text-slate-200">
                Idea Finder preferences (optional)
              </summary>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="Skills or experience"
                  aria-label="Skills or experience"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm outline-none ring-1 ring-slate-700 focus:ring-blue-500"
                />
                <input
                  value={availableSpace}
                  onChange={(e) => setAvailableSpace(e.target.value)}
                  placeholder="Available space"
                  aria-label="Available space"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm outline-none ring-1 ring-slate-700 focus:ring-blue-500"
                />
                <input
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Preferred industry"
                  aria-label="Preferred industry"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm outline-none ring-1 ring-slate-700 focus:ring-blue-500"
                />
                <select
                  value={onlinePreference}
                  onChange={(e) => setOnlinePreference(e.target.value)}
                  aria-label="Online or offline preference"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
                >
                  <option>Any</option>
                  <option>Online</option>
                  <option>Offline</option>
                  <option>Hybrid</option>
                </select>
              </div>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-slate-500">
                  These preferences help tailor customers, space, skills, and launch steps to your situation.
                </p>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  aria-label="Report language"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
                >
                  <option>English</option>
                  <option>Hindi</option>
                </select>
              </div>
            </details>
          </div>
        </form>

        <div className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
          <span>Market research</span>
          <span aria-hidden="true" className="text-violet-400/70">✦</span>
          <span>Idea validation</span>
          <span aria-hidden="true" className="text-violet-400/70">✦</span>
          <span>Competitor insights</span>
        </div>

        {/* Reports */}
        <section id="reports" className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-left">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
            Research Reports
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-sm leading-6 text-slate-400">
              Run a search to generate a source-backed report. Reports include citations and clearly separate evidence from estimates.
            </p>
            <a href="#search" className="shrink-0 rounded-lg border border-slate-600 px-4 py-2 text-center text-sm text-slate-200 hover:border-blue-500">
              Start a report
            </a>
          </div>
        </section>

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
              BizScope AI is analysing your question...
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
          <ResearchReport
            answer={answer}
            canSave={Boolean(authUser)}
            mode={mode}
            onSave={handleSaveResearch}
            question={question}
            saveMessage={savedMessage}
            saving={savedLoading}
            sources={sources}
          />
        )}

        {/* Saved Research Workspace */}
        <section id="saved-workspace" className="mt-10 rounded-2xl border border-emerald-900/60 bg-slate-900/70 p-6 text-left">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">Saved workspace</p>
                <h3 className="mt-1 text-xl font-bold text-white">Your saved research</h3>
              </div>
              {authUser && <button
                type="button"
                onClick={loadSavedResearch}
                disabled={savedLoading}
                className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-300 hover:border-emerald-500 disabled:opacity-50"
              >
                Refresh
              </button>}
            </div>
            {authUser ? <>
              {savedMessage && <p className="mt-3 text-sm text-emerald-300" role="status">{savedMessage}</p>}
              {savedResearch.length === 0 ? (
              <p className="mt-5 text-sm leading-6 text-slate-400">Save a report to build a private workspace of ideas, assumptions, and action plans.</p>
            ) : (
              <div className="mt-5 grid gap-3">
                {savedResearch.map((item) => (
                  <article key={item.id} className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-white">{item.title}</h4>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.mode === "deep" ? "Deep Research" : "Quick Search"}{item.location ? ` · ${item.location}` : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => openSavedResearch(item)} className="rounded-md border border-blue-700 px-3 py-1.5 text-xs text-blue-300 hover:bg-blue-900/20">Open</button>
                        <button type="button" onClick={() => handleDeleteSavedResearch(item.id)} className="rounded-md border border-red-900 px-3 py-1.5 text-xs text-red-300 hover:bg-red-900/20">Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              )}
            </> : (
              <p className="mt-5 text-sm leading-6 text-slate-400">Sign in to access your private saved reports workspace. After generating a report, use the <strong className="text-emerald-300">Save Report</strong> button beside Copy Answer.</p>
            )}
          </section>

        {/* Customer Tools */}
        <section className="mt-16 text-left" aria-labelledby="tools-title">
          <div className="mb-6 text-center">
            <p className="font-semibold uppercase tracking-wider text-blue-400">Customer tools</p>
            <h3 id="tools-title" className="mt-2 text-3xl font-bold text-white">What can BizScope AI help with?</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["business-ideas", "Business Ideas", "Explore practical business opportunities using your budget and location.", "Suggest business ideas", "business-ideas"],
              ["market-research", "Market Research", "Understand demand, customers, trends and market conditions.", "Research a market", "market-research"],
              ["competitor-analysis", "Competitor Analysis", "Compare competitors, positioning, strengths and business risks.", "Analyse competitors", "competitors"],
              ["startup-strategy", "Startup Strategy", "Turn a business idea into a clear, evidence-based action plan.", "Build a strategy", "strategy"],
            ].map(([id, title, description, questionText, toolId]) => (
              <article id={id} key={id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                <h4 className="text-lg font-semibold text-white">{title}</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
                <a
                  href="#search"
                  onClick={(event) => { event.preventDefault(); openResearchTool(questionText, toolId); }}
                  className="mt-4 inline-block text-sm font-semibold text-blue-400 hover:text-blue-300"
                >
                  {questionText} →
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Settings */}
        <section id="settings" className="mt-16 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-left">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">Settings</p>
              <h3 className="mt-2 text-2xl font-bold text-white">Research preferences</h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Choose defaults for new searches. These preferences are stored only in this browser and do not replace your saved reports.
              </p>
            </div>
            <button type="button" onClick={resetSettings} className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-300 hover:border-blue-500 hover:text-white">
              Reset preferences
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="font-semibold text-white">Account & Profile</h4>
              {authUser ? (
                <>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    {profileLogo ? (
                      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-4xl" aria-label="Selected profile logo">{profileLogo}</span>
                    ) : profileImage ? (
                      <img src={profileImage} alt="Profile preview" className="h-20 w-20 rounded-full object-cover ring-2 ring-blue-500/60" />
                    ) : (
                      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">{profileInitials}</span>
                    )}
                    <div>
                      <p className="text-sm text-slate-300">Choose a profile photo or a BizScope logo.</p>
                      <p className="mt-1 text-xs text-slate-500">Images are limited to 1 MB and stored locally in this browser.</p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm text-slate-300">Full name
                      <input value={profileNameInput} onChange={(e) => setProfileNameInput(e.target.value)} placeholder="Your name" className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200 outline-none ring-1 ring-slate-700 focus:ring-blue-500" />
                    </label>
                    <label className="text-sm text-slate-300">Email address
                      <input value={authUser.email || ""} readOnly className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-500 outline-none ring-1 ring-slate-800" />
                    </label>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label className="cursor-pointer rounded-lg border border-blue-700 px-3 py-2 text-sm text-blue-300 hover:bg-blue-900/20">
                      Upload photo
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleProfilePhoto} className="sr-only" />
                    </label>
                    <button type="button" onClick={saveProfileName} className="rounded-lg border border-emerald-700 px-3 py-2 text-sm text-emerald-300 hover:bg-emerald-900/20">Save name</button>
                    <button type="button" onClick={removeProfileVisual} className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-300 hover:border-red-500 hover:text-red-300">Remove image</button>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-slate-300">Choose a profile logo</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {profileLogos.map((logo) => <button key={logo} type="button" onClick={() => selectProfileLogo(logo)} className={`flex h-10 w-10 items-center justify-center rounded-full border text-xl ${profileLogo === logo ? "border-blue-400 bg-blue-900/50" : "border-slate-700 bg-slate-900 hover:border-blue-500"}`} aria-label={`Choose ${logo} profile logo`}>{logo}</button>)}
                    </div>
                  </div>
                  {profileMessage && <p className="mt-3 text-sm text-emerald-300" role="status">{profileMessage}</p>}
                </>
              ) : (
                <p className="mt-3 text-sm leading-6 text-slate-400">Sign in to add a profile photo, choose a logo, and save your profile name.</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="font-semibold text-white">General Preferences</h4>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <label className="text-sm text-slate-300">Language<select value={settings.defaultLanguage} onChange={(e) => updateSetting("defaultLanguage", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>English</option><option>Hindi</option></select></label>
                <label className="text-sm text-slate-300">Country / region<input value={settings.country} onChange={(e) => updateSetting("country", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200" /></label>
                <label className="text-sm text-slate-300">Currency<select value={settings.currency} onChange={(e) => updateSetting("currency", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select></label>
                <label className="text-sm text-slate-300">Time zone<input value={settings.timezone} onChange={(e) => updateSetting("timezone", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200" /></label>
                <label className="text-sm text-slate-300">Default search mode<select value={settings.defaultMode} onChange={(e) => updateSetting("defaultMode", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option value="quick">Quick Search</option><option value="deep">Deep Research</option></select></label>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="font-semibold text-white">AI Preferences</h4>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <label className="text-sm text-slate-300">Answer length<select value={settings.answerLength} onChange={(e) => updateSetting("answerLength", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Short</option><option>Detailed</option></select></label>
                <label className="text-sm text-slate-300">Explanation level<select value={settings.audience} onChange={(e) => updateSetting("audience", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Beginner-friendly</option><option>Professional</option></select></label>
                <label className="text-sm text-slate-300">Language style<select value={settings.tone} onChange={(e) => updateSetting("tone", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Simple language</option><option>Technical language</option></select></label>
                {[['includeExamples','Include examples'],['includeTables','Include tables'],['includeKeyFindings','Include key findings'],['includeRecommendations','Include recommendations']].map(([key,label]) => <label key={key} className="flex items-center gap-2 self-end rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-300"><input type="checkbox" checked={settings[key]} onChange={(e) => updateSetting(key, e.target.checked)} className="accent-blue-500" />{label}</label>)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="font-semibold text-white">Research & Search Settings</h4>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-sm text-slate-300">Research country<input value={settings.researchCountry} onChange={(e) => updateSetting("researchCountry", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200" /></label>
                <label className="text-sm text-slate-300">Business model<select value={settings.defaultPreference} onChange={(e) => updateSetting("defaultPreference", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Any</option><option>Online</option><option>Offline</option><option>Hybrid</option></select></label>
                <label className="text-sm text-slate-300">Default location<input value={settings.defaultLocation} onChange={(e) => updateSetting("defaultLocation", e.target.value)} placeholder="State or city" className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200" /></label>
                <label className="text-sm text-slate-300">Default budget (₹)<input type="number" min="1" value={settings.defaultBudget} onChange={(e) => updateSetting("defaultBudget", e.target.value)} placeholder="Optional" className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200" /></label>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {[['officialSources','Prioritise official sources'],['marketSources','Include market sources'],['competitorInformation','Include competitors'],['showCitations','Show citations'],['latestInformation','Latest available information']].map(([key,label]) => <label key={key} className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-300"><input type="checkbox" checked={settings[key]} onChange={(e) => updateSetting(key, e.target.checked)} className="accent-blue-500" />{label}</label>)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="font-semibold text-white">Appearance</h4>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="text-sm text-slate-300">Theme<select value={settings.theme} onChange={(e) => updateSetting("theme", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Dark</option><option>Light</option><option>System</option></select></label>
                <label className="text-sm text-slate-300">Font size<select value={settings.fontSize} onChange={(e) => updateSetting("fontSize", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Small</option><option>Medium</option><option>Large</option></select></label>
                <label className="text-sm text-slate-300">Layout<select value={settings.layout} onChange={(e) => updateSetting("layout", e.target.value)} className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2 text-slate-200"><option>Comfortable</option><option>Compact</option></select></label>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="font-semibold text-white">About & Support</h4>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                <a href="#about" className="text-blue-400 hover:text-blue-300">About BizScope AI</a>
                <a href="/contact" className="text-blue-400 hover:text-blue-300">Contact support</a>
                <a href="#terms" className="text-blue-400 hover:text-blue-300">Terms and conditions</a>
                <a href="#privacy" className="text-blue-400 hover:text-blue-300">Privacy policy</a>
                <span className="text-slate-500">Version 0.1 local demo</span>
              </div>
              <p className="mt-3 text-xs text-slate-500">API keys and provider credentials are server-side only and are not editable from Settings.</p>
            </div>

            <div className="rounded-xl border border-amber-900/50 bg-amber-950/20 p-4 text-sm text-amber-200">
              Account profile, email notifications, data export, account deletion, and cross-device preferences are planned for the authenticated Phase 2 workspace.
            </div>
          </div>
        </section>

        {/* Account and Information */}
        <section className="mt-16 grid gap-4 text-left lg:grid-cols-3">
          <article id="account" className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gray-100 p-4 text-left shadow-2xl sm:p-8 lg:col-span-3">
            <div className="pointer-events-none absolute inset-x-8 top-8 h-48 -skew-y-3 rounded-3xl bg-gradient-to-r from-cyan-400 to-sky-500 opacity-90 shadow-lg sm:skew-y-0 sm:-rotate-2" />
            <div className="relative mx-auto max-w-xl rounded-2xl bg-white px-5 py-10 text-gray-700 shadow-lg sm:p-12">
              <div className="mx-auto max-w-md">
                <p className="text-sm font-semibold uppercase tracking-wider text-cyan-600">Account</p>
                <h3 className="mt-2 text-2xl font-semibold text-gray-900">{authUser ? "Your BizScope account" : authMode === "signup" ? "Create a BizScope account" : "Login to BizScope AI"}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">{authUser ? `Signed in as ${authUser.email}` : "Sign in with email/password or Google to access your account."}</p>

                {!authUser && <form onSubmit={handleLogin} className="mt-8 divide-y divide-gray-200">
                  <div className="space-y-6 py-8 text-base leading-6 sm:text-lg sm:leading-7">
                    <div className="relative">
                      <input
                        autoComplete="email"
                        id="login-email"
                        name="email"
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="peer h-10 w-full border-b-2 border-gray-300 bg-transparent text-gray-900 placeholder-transparent outline-none focus:border-cyan-500"
                        placeholder="Email address"
                      />
                      <label htmlFor="login-email" className="absolute -top-3.5 left-0 text-sm text-gray-600 transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-sm peer-focus:text-gray-600">Email Address</label>
                    </div>
                    <div className="relative">
                      <input
                        autoComplete="current-password"
                        id="login-password"
                        name="password"
                        type="password"
                        required
                        minLength="6"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="peer h-10 w-full border-b-2 border-gray-300 bg-transparent text-gray-900 placeholder-transparent outline-none focus:border-cyan-500"
                        placeholder="Password"
                      />
                      <label htmlFor="login-password" className="absolute -top-3.5 left-0 text-sm text-gray-600 transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-sm peer-focus:text-gray-600">Password</label>
                    </div>
                    <button type="submit" disabled={authLoading} className="rounded-md bg-cyan-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">{authLoading ? "Please wait…" : authMode === "signup" ? "Create account" : "Sign in"}</button>
                  </div>
                </form>}

                {!authUser && <div className="mt-8 flex justify-center">
                  <button type="button" disabled={authLoading} onClick={handleGoogleLogin} className="flex w-full items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-800 shadow-md transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
                    <span className="mr-2 text-lg font-bold text-blue-500" aria-hidden="true">G</span>
                    Continue with Google
                  </button>
                </div>}

                {!authUser && <a href="/signup" className="mt-5 inline-block text-sm font-semibold text-cyan-700 hover:text-cyan-900">Create a new account</a>}

                {authUser && <button type="button" onClick={handleSignOut} className="mt-6 rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">Sign out</button>}

                {loginMessage && <p className="mt-5 rounded-md border border-cyan-200 bg-cyan-50 p-3 text-sm text-cyan-800" role="status">{loginMessage}</p>}
                {!authUser && authConfigured === false && <p className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800" role="status">Authentication setup is incomplete. Add the Supabase URL and anon key to <code>.env.local</code>.</p>}
              </div>
            </div>
          </article>

          <article id="about" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-3">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">About BizScope AI</p>
            <h3 className="mt-2 text-2xl font-bold text-white">Make smarter business decisions with better research.</h3>
            <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-400">
              BizScope AI is an AI-powered business research platform designed to help entrepreneurs, startups and business owners make smarter business decisions.
            </p>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-400">
              Starting a business involves many questions. What business should I start? How much investment is required? Who are my competitors? Is there demand in the market? BizScope AI helps answer these questions by researching information from the web and presenting structured insights in one place.
            </p>

            <div className="mt-6 grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
              <div>
                <h4 className="font-semibold text-white">Our Mission</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  To make business research easier, faster and more accessible to everyone.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-white">What We Offer</h4>
                <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-400">
                  <li><strong className="text-slate-200">Business Ideas</strong> — Discover opportunities based on your interests and budget.</li>
                  <li><strong className="text-slate-200">Market Research</strong> — Understand industries, customer demand and market trends.</li>
                  <li><strong className="text-slate-200">Competitor Analysis</strong> — Research competitors and understand their market positioning.</li>
                  <li><strong className="text-slate-200">Startup Strategy</strong> — Explore practical steps to develop your business idea.</li>
                </ul>
              </div>
            </div>
          </article>

          <article id="contact" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h3 className="text-lg font-bold text-white">Contact Us</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">Have a question, suggestion or need help using BizScope AI?</p>
            <a href="/contact" className="mt-4 inline-block text-sm font-semibold text-blue-400 hover:text-blue-300">Get in touch →</a>
          </article>

          <section id="pricing" aria-labelledby="pricing-title" className="rounded-2xl border border-slate-800 bg-[#09090b] p-5 sm:p-8 lg:col-span-3">
            <header className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Plans for every stage</p>
              <h3 id="pricing-title" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Choose your research plan</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                The free research experience is available now. Paid plan pricing and features have not been announced.
              </p>
            </header>

            <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4 xl:items-stretch">
              {[
                {
                  name: "Free",
                  price: "₹0",
                  subtext: "Free for everyone",
                  status: "Available now",
                  features: [
                    "Quick business research",
                    "Market insights",
                    "Business idea exploration",
                    "Source-backed reports",
                  ],
                  action: "Get started",
                  href: "#search",
                },
                {
                  name: "Basic",
                  price: "Coming soon",
                  subtext: "Pricing to be announced",
                  status: "Plan details pending",
                  features: [
                    "Paid features not announced",
                    "Usage limits not announced",
                    "No paid access is available yet",
                  ],
                  action: "Explore the free plan",
                  href: "#search",
                },
                {
                  name: "Business",
                  price: "Coming soon",
                  subtext: "Pricing to be announced",
                  status: "Plan details pending",
                  features: [
                    "Paid features not announced",
                    "Usage limits not announced",
                    "No paid access is available yet",
                  ],
                  action: "Explore the free plan",
                  href: "#search",
                  featured: true,
                },
                {
                  name: "Enterprise",
                  price: "Contact us",
                  subtext: "No active enterprise offer",
                  status: "Details to be announced",
                  features: [
                    "Enterprise plan not yet available",
                    "Custom pricing not yet published",
                    "Contact support for updates",
                  ],
                  action: "Contact us",
                  href: "#contact",
                },
              ].map((plan) => (
                <article
                  aria-labelledby={`pricing-${plan.name.toLowerCase()}-title`}
                  className={`relative flex flex-col rounded-2xl border px-5 py-5 ${
                    plan.featured
                      ? "z-10 border-violet-400/70 bg-[#17171a] shadow-[0_0_40px_rgba(124,58,237,0.16)] xl:-my-4 xl:py-7"
                      : "border-slate-800 bg-[#101012]"
                  }`}
                  key={plan.name}
                >
                  {plan.featured && (
                    <span className="absolute right-4 top-4 rounded-full border border-violet-400/30 bg-violet-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-200">
                      Featured
                    </span>
                  )}
                  <header className="min-h-24 border-b border-slate-800 pb-4">
                    <h4 id={`pricing-${plan.name.toLowerCase()}-title`} className="text-xl font-semibold text-white">
                      {plan.name}
                    </h4>
                    <p className={`mt-3 font-semibold ${plan.featured ? "text-2xl text-white" : "text-xl text-slate-100"}`}>
                      {plan.price}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{plan.subtext}</p>
                  </header>

                  <p className="mt-4 min-h-10 text-xs font-medium text-slate-400">{plan.status}</p>
                  <ul className="mt-3 flex-1 space-y-4 pb-8 text-sm leading-5 text-slate-300">
                    {plan.features.map((feature) => (
                      <li className="flex items-start gap-2.5" key={feature}>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] ${
                            plan.name === "Free"
                              ? "bg-violet-500/25 text-violet-200"
                              : "bg-slate-800 text-slate-500"
                          }`}
                        >
                          {plan.name === "Free" ? "✓" : "•"}
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    className={`mt-auto block rounded-xl border px-4 py-3 text-center text-sm font-semibold transition ${
                      plan.featured
                        ? "border-white bg-white text-slate-950 hover:bg-violet-100"
                        : "border-slate-700 bg-[#232326] text-slate-100 hover:border-violet-400/50 hover:bg-[#2b2b30]"
                    }`}
                    href={plan.href}
                  >
                    {plan.action}
                  </a>
                </article>
              ))}
            </div>
          </section>

          <article id="privacy" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-3">
            <h3 className="text-xl font-bold text-white">Privacy Policy</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">This policy explains how BizScope AI handles information in the current local-demo version. It must be reviewed and updated before public launch.</p>
            <div className="mt-5 grid gap-5 text-sm leading-6 text-slate-400 md:grid-cols-2">
              <div>
                <h4 className="font-semibold text-slate-200">Information collected</h4>
                <p className="mt-1">The current demo receives the business question, optional budget and optional location that a visitor submits. It does not currently provide user accounts or collect email addresses through the homepage.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Usage information</h4>
                <p className="mt-1">Signed-in users can save research reports in the Supabase database. Hosting, development and third-party services may create technical logs according to their own policies.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Research queries</h4>
                <p className="mt-1">Submitted questions and related search context are sent to Tavily for web research and to a locally running Ollama model to generate the answer. Do not submit passwords, confidential documents or sensitive personal information.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Data storage and security</h4>
                <p className="mt-1">Saved reports are associated with the signed-in user and protected by database row-level security. API credentials are kept server-side in environment configuration. Actual provider retention and security practices are governed by the relevant service policies.</p>
              </div>
              <div className="md:col-span-2">
                <h4 className="font-semibold text-slate-200">User rights</h4>
                <p className="mt-1">Users can delete saved reports through the workspace. Account and data-support procedures, including access and retention details, should be finalized before public launch.</p>
              </div>
            </div>
          </article>

          <article id="terms" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-3">
            <h3 className="text-xl font-bold text-white">Terms and Conditions</h3>
            <div className="mt-5 grid gap-5 text-sm leading-6 text-slate-400 md:grid-cols-2">
              <div>
                <h4 className="font-semibold text-slate-200">Acceptance of Terms</h4>
                <p className="mt-1">By using BizScope AI, you agree to these terms and to use the platform responsibly.</p>
                <h4 className="mt-4 font-semibold text-slate-200">Description of Services</h4>
                <p className="mt-1">BizScope AI provides AI-assisted business research, web-source discovery and structured informational insights.</p>
                <h4 className="mt-4 font-semibold text-slate-200">Acceptable Use</h4>
                <p className="mt-1">Do not use the service for unlawful activity, abuse, attempts to access private systems, or submitting harmful or confidential information.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">User Responsibilities</h4>
                <p className="mt-1">Users must evaluate sources and independently verify information before acting on it.</p>
                <h4 className="mt-4 font-semibold text-slate-200">AI-Generated Research Limitations</h4>
                <p className="mt-1">AI answers may contain errors, outdated information, incomplete findings or incorrect interpretations.</p>
                <h4 className="mt-4 font-semibold text-slate-200">Intellectual Property</h4>
                <p className="mt-1">BizScope AI branding, interface and original application code remain protected. Third-party content remains subject to its owners' rights.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Third-Party Sources</h4>
                <p className="mt-1">Research may include links and information from third-party websites. BizScope AI does not control or guarantee those sources.</p>
                <h4 className="mt-4 font-semibold text-slate-200">Service Availability</h4>
                <p className="mt-1">The service may be unavailable, changed or interrupted during development, maintenance or provider outages.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Limitation of Liability</h4>
                <p className="mt-1">BizScope AI provides AI-generated business research and informational insights. Users are responsible for independently verifying financial estimates, government regulations, market information and other important business decisions.</p>
                <h4 className="mt-4 font-semibold text-slate-200">Changes to Terms</h4>
                <p className="mt-1">These terms may be updated as the platform, accounts and services develop. Updated terms will be published on this page.</p>
              </div>
            </div>
          </article>

          <article id="disclaimer" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 lg:col-span-3">
            <h3 className="text-xl font-bold text-white">Research Disclaimer</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">BizScope AI provides AI-powered business research, market insights and startup information for educational and informational purposes.</p>
            <p className="mt-3 text-sm leading-7 text-slate-400">Although we aim to provide useful and accurate information, AI-generated results may contain errors, outdated information or incomplete findings.</p>
            <p className="mt-3 text-sm leading-7 text-slate-400">Investment estimates, market demand, business costs, profitability and financial projections should be independently verified before making business decisions.</p>
            <p className="mt-3 text-sm leading-7 text-slate-400">BizScope AI does not guarantee business success, profits, investment returns or the accuracy of third-party information.</p>
            <p className="mt-3 text-sm leading-7 text-slate-400">Users should consult qualified professionals before making important financial, legal or regulatory decisions.</p>
          </article>
        </section>

        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-slate-500">
        <div>BizScope AI — AI-powered business research.</div>
        <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs">
          <a href="#about" className="hover:text-white">About</a>
          <a href="/contact" className="hover:text-white">Contact</a>
          <a href="#privacy" className="hover:text-white">Privacy</a>
          <a href="#terms" className="hover:text-white">Terms</a>
          <a href="#disclaimer" className="hover:text-white">Disclaimer</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
        </div>
      </footer>

      </div>

    </main>
  );
}
