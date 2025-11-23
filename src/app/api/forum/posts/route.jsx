import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";
import jwt from "jsonwebtoken";

// GET - Récupérer les posts d'un thread
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const threadId = searchParams.get("threadId");

    if (!threadId) {
      return NextResponse.json(
        { error: "ID du thread requis" },
        { status: 400 }
      );
    }

    // Récupérer les posts (inclure les posts supprimés pour les afficher avec un message)
    const { data: posts, error } = await supabase
      .from("posts")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching posts:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des posts" },
        { status: 500 }
      );
    }

    // Récupérer les informations des créateurs
    const userIds = [...new Set((posts || []).map((p) => p.user_id))];
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id, first_name, last_name")
      .in("id", userIds);

    if (usersError) {
      console.error("Error fetching users:", usersError);
    }

    // Créer un map pour accéder rapidement aux utilisateurs
    const usersMap = new Map((users || []).map((u) => [u.id, u]));

    // Formater les données pour inclure les informations du créateur
    const formattedPosts = (posts || []).map((post) => {
      const creator = usersMap.get(post.user_id);
      return {
        ...post,
        creator_first_name: creator?.first_name || "Utilisateur",
        creator_last_name: creator?.last_name || "Supprimé",
      };
    });

    return NextResponse.json({ posts: formattedPosts });
  } catch (error) {
    console.error("Error in GET /api/forum/posts:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// POST - Créer un nouveau post
export async function POST(request) {
  try {
    // Vérifier l'authentification
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Vérifier le token
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      return NextResponse.json(
        { error: "Configuration serveur invalide" },
        { status: 500 }
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json(
        { error: "Token invalide" },
        { status: 401 }
      );
    }

    const userId = decoded.userId;
    const body = await request.json();
    const { threadId, content } = body;

    if (!threadId || !content) {
      return NextResponse.json(
        { error: "ID du thread et contenu requis" },
        { status: 400 }
      );
    }

    // Vérifier que le thread existe
    const { data: thread, error: threadError } = await supabase
      .from("threads")
      .select("id")
      .eq("id", threadId)
      .single();

    if (threadError || !thread) {
      return NextResponse.json(
        { error: "Thread non trouvé" },
        { status: 404 }
      );
    }

    // Créer le post
    // Utiliser le client admin pour contourner RLS si disponible
    const client = supabaseAdmin || supabase;
    
    console.log("Creating post with:", { thread_id: threadId, user_id: userId });
    console.log("Using client:", supabaseAdmin ? "admin" : "normal");
    
    const { data: post, error } = await client
      .from("posts")
      .insert({
        thread_id: threadId,
        content,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) {
      console.error("Error creating post:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));
      return NextResponse.json(
        { error: `Erreur lors de la création du post: ${error.message || error.code || "Erreur inconnue"}` },
        { status: 500 }
      );
    }

    // Récupérer les informations du créateur
    const { data: creator, error: creatorError } = await supabase
      .from("users")
      .select("first_name, last_name")
      .eq("id", userId)
      .single();

    if (creatorError) {
      console.error("Error fetching creator:", creatorError);
    }

    // Formater la réponse
    const formattedPost = {
      ...post,
      creator_first_name: creator?.first_name || "Utilisateur",
      creator_last_name: creator?.last_name || "Supprimé",
    };

    return NextResponse.json({ post: formattedPost }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/forum/posts:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

