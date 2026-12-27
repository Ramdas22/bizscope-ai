"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "../../lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [resending, setResending] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("Authentication is not configured. Add the Supabase environment variables first.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error: signupError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: { full_name: form.name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signupError) throw signupError;

      setMessage(
        data.session
          ? "Account created successfully. You are now signed in."
          : "Account created. Check your email for the confirmation link. After confirming, sign in with the same email and password."
      );
      setConfirmationEmail(data.session ? "" : form.email);
      setForm({ name: "", email: "", password: "", confirmPassword: "" });
      if (data.session) {
        router.replace("/#account");
      }
    } catch (signupError) {
      setError(signupError.message || "Could not create your account.");
    } finally {
      setLoading(false);
    }
  }

  async function resendConfirmationEmail() {
    if (!confirmationEmail) return;

    setResending(true);
    setError("");
    setMessage("");

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: confirmationEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (resendError) throw resendError;
      setMessage(
        "A new confirmation link was sent. Check your inbox or spam folder."
      );
    } catch (resendError) {
      setError(
        resendError.message || "Could not resend the confirmation email."
      );
    } finally {
      setResending(false);
    }
  }

  async function handleGoogleSignup() {
    setError("");
    setMessage("");

    if (!isSupabaseConfigured()) {
      setError("Authentication is not configured. Add the Supabase environment variables first.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (oauthError) throw oauthError;
    } catch (oauthError) {
      setError(oauthError.message || "Google sign-up failed.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 text-gray-900 sm:py-16">
      <div className="relative mx-auto w-full max-w-xl py-3">
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400 to-sky-500 shadow-lg sm:-rotate-6" />
        <div className="relative rounded-3xl bg-white px-6 py-10 shadow-lg sm:p-16">
          <div className="mx-auto max-w-md">
            <div className="mb-8">
              <Link href="/" className="text-3xl font-bold text-cyan-600">BizScope</Link>
              <h1 className="mt-3 text-2xl font-semibold">Create Account</h1>
              <p className="mt-2 text-sm text-gray-500">Join BizScope and get started today.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {[
                ["name", "Full Name", "text", "name"],
                ["email", "Email Address", "email", "email"],
                ["password", "Password", "password", "new-password"],
                ["confirmPassword", "Confirm Password", "password", "new-password"],
              ].map(([field, label, type, autoComplete]) => (
                <div key={field} className="relative">
                  <input
                    id={field}
                    name={field}
                    type={type}
                    value={form[field]}
                    onChange={(event) => updateField(field, event.target.value)}
                    placeholder={label}
                    required
                    minLength={type === "password" ? 6 : undefined}
                    autoComplete={autoComplete}
                    className="peer h-11 w-full border-b-2 border-gray-300 bg-transparent text-gray-900 placeholder-transparent outline-none focus:border-cyan-500"
                  />
                  <label htmlFor={field} className="absolute left-0 -top-3.5 text-sm text-gray-600 transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-sm peer-focus:text-gray-600">{label}</label>
                </div>
              ))}

              <button type="submit" disabled={loading} className="rounded-md bg-cyan-500 px-5 py-2 font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Creating account…" : "Create Account"}
              </button>
            </form>

            {error && <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
            {message && <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700" role="status">{message}</p>}
            {confirmationEmail && (
              <button
                type="button"
                onClick={resendConfirmationEmail}
                disabled={resending}
                className="mt-3 rounded-md border border-cyan-500 px-4 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resending ? "Sending again…" : "Resend confirmation email"}
              </button>
            )}

            <div className="my-7 border-t border-gray-200" />

            <button type="button" onClick={handleGoogleSignup} disabled={loading} className="flex w-full items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 shadow-md transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60">
              <span className="mr-3 text-lg font-bold text-blue-500" aria-hidden="true">G</span>
              Continue with Google
            </button>

            <p className="mt-7 text-center text-sm text-gray-600">
              Already have an account? <Link href="/login" className="font-semibold text-cyan-600 hover:text-cyan-700">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
