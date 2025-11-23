import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";

// GET - Récupérer tous les lieux
export async function GET() {
  try {
    const { data, error } = await supabase
      .from("places")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching places:", error);
      // Si la table n'existe pas, retourner un tableau vide
      if (error.code === "PGRST116" || error.message?.includes("does not exist")) {
        return NextResponse.json({ places: [] });
      }
      return NextResponse.json(
        { error: "Erreur lors de la récupération des lieux" },
        { status: 500 }
      );
    }

    return NextResponse.json({ places: data || [] });
  } catch (error) {
    console.error("Error in GET /api/places:", error);
    return NextResponse.json({ places: [] });
  }
}

// POST - Créer un nouveau lieu (admin seulement)
export async function POST(request) {
  try {
    const body = await request.json();
    const { region, prefecture, anime_reference, image_path, description } = body;

    // Vérifier l'authentification
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Non authentifié" },
        { status: 401 }
      );
    }

    // Validation
    if (!region || !prefecture || !anime_reference || !image_path || !description) {
      return NextResponse.json(
        { error: "Tous les champs sont requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est admin
    // Note: Vous devrez passer l'ID utilisateur dans le body ou le récupérer depuis le token
    const userId = body.userId;
    if (userId) {
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("role, admin")
        .eq("id", userId)
        .single();

      if (userError || !user) {
        return NextResponse.json(
          { error: "Utilisateur non trouvé" },
          { status: 404 }
        );
      }

      if (user.role !== "admin" && user.admin !== true) {
        return NextResponse.json(
          { error: "Accès refusé. Admin requis." },
          { status: 403 }
        );
      }
    }

    // Insérer le lieu
    const { data, error } = await supabase
      .from("places")
      .insert([
        {
          region: region.trim(),
          prefecture: prefecture.trim(),
          anime_reference: anime_reference.trim(),
          image_path: image_path.trim(),
          description: description.trim(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating place:", error);
      return NextResponse.json(
        { error: "Erreur lors de la création du lieu" },
        { status: 500 }
      );
    }

    return NextResponse.json({ place: data }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/places:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

