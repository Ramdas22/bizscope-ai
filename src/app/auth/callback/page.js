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
        const hashParams = new URLSearchParams(
          window.location.hash.startsWith("#")
            ? window.location.hash.slice(1)
            : window.location.hash
        );
        const callbackError =
          callbackParams.get("error_description") ||
          callbackParams.get("error") ||
          hashParams.get("error_description") ||
          hashParams.get("error");
        const code = callbackParams.get("code");
        const accessToken =
          callbackParams.get("access_token") || hashParams.get("access_token");
        const refreshToken =
          callbackParams.get("refresh_token") || hashParams.get("refresh_token");

        if (callbackError) {
          throw new Error(callbackError);
        }

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        } else {
          throw new Error(
            "The authentication callback did not contain a valid session."
          );
        }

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
