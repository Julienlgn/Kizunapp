import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";
import jwt from "jsonwebtoken";

// PUT - Modifier ou supprimer un post
export async function PUT(request, { params }) {
  try {
    // IMPORTANT: Dans Next.js 15+, params est une Promise et doit être résolu avec await
    const { postId } = await params;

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
    const { content, deleted } = body;

    // Récupérer le post pour vérifier le propriétaire
    const { data: existingPost, error: fetchError } = await supabase
      .from("posts")
      .select("user_id")
      .eq("id", postId)
      .single();

    if (fetchError || !existingPost) {
      return NextResponse.json(
        { error: "Post non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier les permissions
    const isOwner = existingPost.user_id === userId;
    const isAdmin = await checkIsAdmin(userId);

    // Si c'est pour supprimer, seul l'admin peut le faire
    if (deleted === true && !isAdmin) {
      return NextResponse.json(
        { error: "Accès refusé. Admin requis pour supprimer un post." },
        { status: 403 }
      );
    }

    // Si c'est pour modifier, seul le propriétaire peut le faire
    if (content !== undefined && !isOwner) {
      return NextResponse.json(
        { error: "Accès refusé. Vous ne pouvez modifier que vos propres posts." },
        { status: 403 }
      );
    }

    // Préparer les données de mise à jour
    const updateData = {};
    if (content !== undefined) updateData.content = content;
    if (deleted !== undefined) updateData.deleted = deleted;
    updateData.updated_at = new Date().toISOString();

    // Mettre à jour le post
    const client = supabaseAdmin || supabase;
    const { data: post, error } = await client
      .from("posts")
      .update(updateData)
      .eq("id", postId)
      .select("*")
      .single();

    if (error) {
      console.error("Error deleting post:", error);
      return NextResponse.json(
        { error: "Erreur lors de la suppression du post" },
        { status: 500 }
      );
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Error in PUT /api/forum/posts/[postId]:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// Helper function pour vérifier si l'utilisateur est admin
async function checkIsAdmin(userId) {
  const { data: user, error } = await supabase
    .from("users")
    .select("role, admin")
    .eq("id", userId)
    .single();

  if (error || !user) return false;
  return user.role === "admin" || user.admin === true;
}

