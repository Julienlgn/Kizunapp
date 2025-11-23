import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "ID utilisateur requis" },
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

    // Compter les threads de l'utilisateur
    const { count: threadsCount, error: threadsError } = await supabase
      .from("threads")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Compter les posts de l'utilisateur
    const { count: postsCount, error: postsError } = await supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Récupérer les threads de l'utilisateur
    const { data: threads, error: threadsDataError } = await supabase
      .from("threads")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (threadsError || postsError || threadsDataError) {
      console.error("Erreur lors de la récupération des stats:", {
        threadsError,
        postsError,
        threadsDataError,
      });
      // Retourner des valeurs par défaut si les tables n'existent pas encore
      return NextResponse.json({
        threadsCount: 0,
        postsCount: 0,
        threads: [],
        posts: [],
      });
    }

    return NextResponse.json({
      threadsCount: threadsCount || 0,
      postsCount: postsCount || 0,
      threads: threads || [],
      posts: [],
    });
  } catch (error) {
    console.error("Error in GET /api/profile/stats:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

