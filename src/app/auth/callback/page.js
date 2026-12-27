"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    async function finishSignIn() {
      try {
        const supabase = getSupabaseBrowserClient();
        const callbackParams = new URLSearchParams(window.location.search);
        const callbackError =
          callbackParams.get("error_description") ||
          callbackParams.get("error");
        const code = callbackParams.get("code");

        if (callbackError) {
          throw new Error(callbackError);
        }

        if (!code) {
          throw new Error("The authentication callback did not include a code.");
        }

        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) throw error;
        router.replace("/#account");
      } catch {
        router.replace("/?authError=Google%20sign-in%20could%20not%20be%20completed#account");
      }
    }

    finishSignIn();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <p className="text-slate-300">Completing sign-in…</p>
    </main>
  );
}
