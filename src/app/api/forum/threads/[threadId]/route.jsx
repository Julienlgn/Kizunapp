import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";
import jwt from "jsonwebtoken";

// PUT - Modifier ou fermer un thread
export async function PUT(request, { params }) {
  try {
    // IMPORTANT: Dans Next.js 15+, params est une Promise et doit être résolu avec await
    const { threadId } = await params;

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
    const { title, content, closed } = body;

    // Récupérer le thread pour vérifier le propriétaire
    const { data: existingThread, error: fetchError } = await supabase
      .from("threads")
      .select("user_id")
      .eq("id", threadId)
      .single();

    if (fetchError || !existingThread) {
      return NextResponse.json(
        { error: "Thread non trouvé" },
        { status: 404 }
      );
    }

    // Vérifier les permissions
    const isOwner = existingThread.user_id === userId;
    const isAdmin = await checkIsAdmin(userId);

    // Si c'est pour fermer, seul l'admin peut le faire
    if (closed === true && !isAdmin) {
      return NextResponse.json(
        { error: "Accès refusé. Admin requis pour fermer un thread." },
        { status: 403 }
      );
    }

    // Si c'est pour modifier, seul le propriétaire peut le faire
    if ((title || content) && !isOwner) {
      return NextResponse.json(
        { error: "Accès refusé. Vous ne pouvez modifier que vos propres threads." },
        { status: 403 }
      );
    }

    // Préparer les données de mise à jour
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.body = content;
    if (closed !== undefined) updateData.closed = closed;
    updateData.updated_at = new Date().toISOString();

    // Mettre à jour le thread
    const client = supabaseAdmin || supabase;
    const { data: thread, error } = await client
      .from("threads")
      .update(updateData)
      .eq("id", threadId)
      .select("*")
      .single();

    if (error) {
      console.error("Error closing thread:", error);
      return NextResponse.json(
        { error: "Erreur lors de la fermeture du thread" },
        { status: 500 }
      );
    }

    // Formater la réponse (mapper body vers content)
    const formattedThread = {
      ...thread,
      content: thread.body,
    };

    return NextResponse.json({ thread: formattedThread });
  } catch (error) {
    console.error("Error in PUT /api/forum/threads/[threadId]:", error);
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

