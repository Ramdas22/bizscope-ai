"use client";

import { useState } from "react";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  category: "General Enquiries",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "We could not send your message.");
      }

      setForm(initialForm);
      setStatus({ type: "success", message: "Thanks. Your message has been sent." });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "We could not send your message." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09051f] text-white">
      <div className="pointer-events-none absolute -left-32 top-32 h-96 w-96 rounded-full bg-fuchsia-700/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-indigo-700/30 blur-3xl" />

      <section className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-16">
        <div className="overflow-hidden rounded-2xl border border-indigo-400/15 bg-[#100735]/90 shadow-2xl shadow-indigo-950/60 backdrop-blur-xl">
          <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 md:px-8">
            <a href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-sm">◆</span>
              BizScope AI
            </a>
            <div className="flex items-center gap-4 text-sm text-indigo-100/75">
              <a href="/" className="hidden hover:text-white sm:inline">Home</a>
              <a href="/#reports" className="hidden hover:text-white sm:inline">Reports</a>
              <a href="#contact-form" className="rounded-md bg-white px-3 py-2 font-semibold text-indigo-950 hover:bg-indigo-100">Send a message</a>
            </div>
          </nav>

          <div className="grid gap-12 px-6 py-12 md:px-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-20 lg:py-20">
            <div className="flex flex-col justify-center">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-fuchsia-300">Contact Us</p>
              <h1 className="mt-5 max-w-md text-5xl font-bold leading-[0.98] tracking-tight md:text-6xl">
                Got a question?
                <span className="block text-indigo-200">We have an answer.</span>
              </h1>
              <p className="mt-6 max-w-md text-base leading-7 text-indigo-100/65">
                Have a question, suggestion or need help using BizScope AI? Send us a message and our team will get back to you.
              </p>
              <p className="mt-6 max-w-md text-sm leading-6 text-indigo-100/55">
                The fastest way to reach us is through the form. Choose a category so we can route your message correctly.
              </p>

              <a href="mailto:bizscopeai.contact@gmail.com" className="mt-5 w-fit text-sm text-indigo-100/75 underline decoration-fuchsia-400/70 underline-offset-4 transition hover:text-white">
                bizscopeai.contact@gmail.com
              </a>

              <a href="#contact-form" className="mt-8 inline-flex w-fit items-center rounded-lg bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-3 text-sm font-semibold shadow-lg shadow-indigo-950/50 transition hover:brightness-110">
                Send us a message <span className="ml-2">→</span>
              </a>

              <div className="mt-12 grid max-w-md gap-4 sm:grid-cols-2">
                {[
                  ["General Enquiries", "Questions about BizScope AI."],
                  ["Technical Support", "Report search or website issues."],
                  ["Business Partnerships", "Discuss collaborations."],
                  ["Feedback", "Help us improve the product."],
                ].map(([title, description]) => (
                  <div key={title} className="border-l border-fuchsia-400/40 pl-3">
                    <h2 className="text-sm font-semibold text-white">{title}</h2>
                    <p className="mt-1 text-xs leading-5 text-indigo-100/55">{description}</p>
                  </div>
                ))}
              </div>
            </div>

            <form id="contact-form" onSubmit={handleSubmit} className="rounded-xl border border-white/10 bg-white/[0.06] p-5 shadow-xl shadow-black/20 md:p-7">
              <div className="mb-7">
                <h2 className="text-2xl font-bold">Send Us a Message</h2>
                <p className="mt-2 text-sm text-indigo-100/55">We usually respond as soon as possible.</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-xs font-medium text-indigo-100/75">
                  Full Name <span className="text-fuchsia-300">*</span>
                  <input name="name" value={form.name} onChange={updateField} required maxLength="120" placeholder="Your name" className="mt-2 w-full rounded-md border border-white/10 bg-[#1b1150] px-4 py-3 text-sm text-white placeholder:text-indigo-100/30 outline-none transition focus:border-fuchsia-400/70 focus:ring-2 focus:ring-fuchsia-500/20" />
                </label>
                <label className="text-xs font-medium text-indigo-100/75">
                  Email Address <span className="text-fuchsia-300">*</span>
                  <input type="email" name="email" value={form.email} onChange={updateField} required maxLength="200" placeholder="you@example.com" className="mt-2 w-full rounded-md border border-white/10 bg-[#1b1150] px-4 py-3 text-sm text-white placeholder:text-indigo-100/30 outline-none transition focus:border-fuchsia-400/70 focus:ring-2 focus:ring-fuchsia-500/20" />
                </label>
              </div>

              <label className="mt-5 block text-xs font-medium text-indigo-100/75">
                Phone Number <span className="text-indigo-100/40">(optional)</span>
                <input type="tel" name="phone" value={form.phone} onChange={updateField} maxLength="30" autoComplete="tel" placeholder="+91 98765 43210" className="mt-2 w-full rounded-md border border-white/10 bg-[#1b1150] px-4 py-3 text-sm text-white placeholder:text-indigo-100/30 outline-none transition focus:border-fuchsia-400/70 focus:ring-2 focus:ring-fuchsia-500/20" />
              </label>

              <label className="mt-5 block text-xs font-medium text-indigo-100/75">
                Enquiry Category
                <select name="category" value={form.category} onChange={updateField} className="mt-2 w-full rounded-md border border-white/10 bg-[#1b1150] px-4 py-3 text-sm text-white outline-none transition focus:border-fuchsia-400/70 focus:ring-2 focus:ring-fuchsia-500/20">
                  <option>General Enquiries</option>
                  <option>Technical Support</option>
                  <option>Business Partnerships</option>
                  <option>Feedback and Suggestions</option>
                </select>
              </label>

              <label className="mt-5 block text-xs font-medium text-indigo-100/75">
                Subject <span className="text-fuchsia-300">*</span>
                <input name="subject" value={form.subject} onChange={updateField} required maxLength="180" placeholder="How can we help?" className="mt-2 w-full rounded-md border border-white/10 bg-[#1b1150] px-4 py-3 text-sm text-white placeholder:text-indigo-100/30 outline-none transition focus:border-fuchsia-400/70 focus:ring-2 focus:ring-fuchsia-500/20" />
              </label>

              <label className="mt-5 block text-xs font-medium text-indigo-100/75">
                Message <span className="text-fuchsia-300">*</span>
                <textarea name="message" value={form.message} onChange={updateField} required maxLength="4000" rows="5" placeholder="Tell us how we can help..." className="mt-2 w-full resize-y rounded-md border border-white/10 bg-[#1b1150] px-4 py-3 text-sm text-white placeholder:text-indigo-100/30 outline-none transition focus:border-fuchsia-400/70 focus:ring-2 focus:ring-fuchsia-500/20" />
              </label>

              <button type="submit" disabled={submitting} className="mt-6 rounded-md border border-indigo-300/60 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50">
                {submitting ? "Sending..." : "Send message"}
              </button>

              {status.message && (
                <p className={`mt-4 rounded-md border p-3 text-sm ${status.type === "success" ? "border-emerald-400/30 bg-emerald-950/30 text-emerald-200" : "border-red-400/30 bg-red-950/30 text-red-200"}`} role="status">
                  {status.message}
                </p>
              )}

              <p className="mt-7 border-t border-white/10 pt-5 text-xs leading-5 text-indigo-100/45">
                By submitting, you agree to our <a href="/#terms" className="underline hover:text-white">Terms and Conditions</a> and <a href="/#privacy" className="underline hover:text-white">Privacy Policy</a>.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
