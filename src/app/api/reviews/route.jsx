import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";

// GET - Récupérer tous les avis
export async function GET() {
  try {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching reviews:", error);
      // Si la table n'existe pas, retourner un tableau vide au lieu d'une erreur
      if (error.code === "PGRST116" || error.message?.includes("does not exist")) {
        return NextResponse.json({ reviews: [] });
      }
      return NextResponse.json(
        { error: "Erreur lors de la récupération des avis", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ reviews: data || [] });
  } catch (error) {
    console.error("Error in GET /api/reviews:", error);
    // En cas d'erreur, retourner un tableau vide pour éviter de casser l'interface
    return NextResponse.json({ reviews: [] });
  }
}

// POST - Créer un nouvel avis
export async function POST(request) {
  try {
    const body = await request.json();
    const { rating, comment } = body;

    // Vérifier l'authentification via le header Authorization
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Récupérer les données utilisateur depuis localStorage côté client
    // On va passer l'ID utilisateur dans le body
    const userId = body.userId;

    if (!userId) {
      return NextResponse.json(
        { error: "ID utilisateur manquant" },
        { status: 400 }
      );
    }

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "La note doit être entre 1 et 5" },
        { status: 400 }
      );
    }

    if (!comment || comment.trim().length === 0) {
      return NextResponse.json(
        { error: "Le commentaire est requis" },
        { status: 400 }
      );
    }

    // Récupérer les informations utilisateur depuis la table users
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("id, first_name, last_name")
      .eq("id", userId)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: "Utilisateur non trouvé" },
        { status: 404 }
      );
    }

    // Insérer l'avis avec le client admin pour bypasser RLS
    // Si supabaseAdmin n'est pas disponible, utiliser le client normal
    const client = supabaseAdmin || supabase;
    
    const { data, error } = await client
      .from("reviews")
      .insert([
        {
          user_id: userId,
          first_name: userData.first_name,
          last_name: userData.last_name,
          rating: rating,
          comment: comment.trim(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating review:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création de l'avis" },
        { status: 500 }
      );
    }

    return NextResponse.json({ review: data }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/reviews:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

