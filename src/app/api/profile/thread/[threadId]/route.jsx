import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";

export async function GET(request, { params }) {
  try {
    const { threadId } = await params;

    if (!threadId) {
      return NextResponse.json(
        { error: "ID du thread requis" },
        { status: 400 }
      );
    }

    // Vérifier l'authentification
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Récupérer le thread
    const { data: thread, error: threadError } = await supabase
      .from("threads")
      .select("*")
      .eq("id", threadId)
      .single();

    if (threadError || !thread) {
      return NextResponse.json(
        { error: "Thread non trouvé" },
        { status: 404 }
      );
    }

    // Récupérer les posts du thread
    const { data: posts, error: postsError } = await supabase
      .from("posts")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    if (postsError) {
      console.error("Erreur lors de la récupération des posts:", postsError);
      return NextResponse.json({
        thread,
        posts: [],
      });
    }

    return NextResponse.json({
      thread,
      posts: posts || [],
    });
  } catch (error) {
    console.error("Error in GET /api/profile/thread/[threadId]:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

