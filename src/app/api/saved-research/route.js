import { getSupabaseServerClient } from "../../../lib/supabase/server";

function errorResponse(message, status = 400) {
  return Response.json({ error: message }, { status });
}

async function getAuthenticatedClient() {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return { supabase, user: null };
  }

  return { supabase, user: data.user };
}

export async function GET() {
  try {
    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return errorResponse("Please sign in to view saved research.", 401);
    }

    const { data, error } = await supabase
      .from("saved_research")
      .select(
        "id, title, question, mode, budget, location, preferences, answer, created_at, updated_at"
      )
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return Response.json({ items: data || [] });
  } catch (error) {
    console.error("Saved research list error:", error);
    return errorResponse(error.message || "Could not load saved research.", 500);
  }
}

export async function POST(request) {
  try {
    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return errorResponse("Please sign in before saving research.", 401);
    }

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const answer = typeof body.answer === "string" ? body.answer.trim() : "";

    if (!title || !answer) {
      return errorResponse("A report title and answer are required.");
    }

    if (title.length > 160 || answer.length > 100000) {
      return errorResponse("The title or report is too long.");
    }

    const { data, error } = await supabase
      .from("saved_research")
      .insert({
        user_id: user.id,
        title,
        question: body.question || null,
        mode: body.mode === "deep" ? "deep" : "quick",
        budget: Number.isFinite(Number(body.budget)) ? Number(body.budget) : null,
        location: body.location || null,
        preferences: body.preferences || {},
        answer,
      })
      .select(
        "id, title, question, mode, budget, location, preferences, answer, created_at, updated_at"
      )
      .single();

    if (error) throw error;
    return Response.json({ item: data }, { status: 201 });
  } catch (error) {
    console.error("Saved research create error:", error);
    return errorResponse(error.message || "Could not save research.", 500);
  }
}

export async function DELETE(request) {
  try {
    const { supabase, user } = await getAuthenticatedClient();

    if (!user) {
      return errorResponse("Please sign in to delete saved research.", 401);
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return errorResponse("A saved report id is required.");

    const { error } = await supabase
      .from("saved_research")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return Response.json({ success: true });
  } catch (error) {
    console.error("Saved research delete error:", error);
    return errorResponse(error.message || "Could not delete saved research.", 500);
  }
}
