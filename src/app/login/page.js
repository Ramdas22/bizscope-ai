"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "../../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (!isSupabaseConfigured()) throw new Error("Authentication is not configured.");
      const { error: loginError } = await getSupabaseBrowserClient().auth.signInWithPassword({ email, password });
      if (loginError) throw loginError;
      setMessage("You are signed in successfully.");
      router.replace("/#account");
    } catch (loginError) {
      setError(loginError.message || "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function googleLogin() {
    setError("");
    try {
      if (!isSupabaseConfigured()) throw new Error("Authentication is not configured.");
      const { error: oauthError } = await getSupabaseBrowserClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (oauthError) throw oauthError;
    } catch (oauthError) {
      setError(oauthError.message || "Google sign-in failed.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 text-gray-900 sm:py-16">
      <div className="relative mx-auto w-full max-w-xl py-3">
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400 to-sky-500 shadow-lg sm:-rotate-6" />
        <div className="relative rounded-3xl bg-white px-6 py-10 shadow-lg sm:p-16">
          <div className="mx-auto max-w-md">
            <Link href="/" className="text-3xl font-bold text-cyan-600">BizScope</Link>
            <h1 className="mt-3 text-2xl font-semibold">Sign in</h1>
            <p className="mt-2 text-sm text-gray-500">Access your saved research workspace.</p>
            <form onSubmit={signIn} className="mt-8 space-y-6">
              <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" autoComplete="email" className="h-11 w-full border-b-2 border-gray-300 outline-none focus:border-cyan-500" />
              <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" autoComplete="current-password" className="h-11 w-full border-b-2 border-gray-300 outline-none focus:border-cyan-500" />
              <button type="submit" disabled={loading} className="rounded-md bg-cyan-500 px-5 py-2 font-semibold text-white hover:bg-cyan-600 disabled:opacity-60">{loading ? "Signing in…" : "Sign in"}</button>
            </form>
            {error && <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
            {message && <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700" role="status">{message}</p>}
            <div className="my-7 border-t border-gray-200" />
            <button type="button" onClick={googleLogin} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium shadow-md hover:bg-gray-100"><span className="mr-2 font-bold text-blue-500">G</span>Continue with Google</button>
            <p className="mt-7 text-center text-sm text-gray-600">New to BizScope? <Link href="/signup" className="font-semibold text-cyan-600">Create an account</Link></p>
          </div>
        </div>
      </div>
    </main>
  );
}
