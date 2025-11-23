import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";

// GET - Récupérer tous les utilisateurs (admin seulement)
export async function GET(request) {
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

    const { searchParams } = new URL(request.url);
    const adminId = searchParams.get("adminId");

    if (!adminId) {
      return NextResponse.json(
        { error: "ID admin requis" },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est admin
    const { data: admin, error: adminError } = await supabase
      .from("users")
      .select("role, admin")
      .eq("id", adminId)
      .single();

    if (adminError || !admin) {
      return NextResponse.json(
        { error: "Admin non trouvé" },
        { status: 404 }
      );
    }

    if (admin.role !== "admin" && admin.admin !== true) {
      return NextResponse.json(
        { error: "Accès refusé. Admin requis." },
        { status: 403 }
      );
    }

    // Récupérer tous les utilisateurs
    const { data: users, error } = await supabase
      .from("users")
      .select("id, email, first_name, last_name, role, badge, admin, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching users:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des utilisateurs" },
        { status: 500 }
      );
    }

    return NextResponse.json({ users: users || [] });
  } catch (error) {
    console.error("Error in GET /api/admin/users:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// PUT - Modifier un utilisateur (changer rôle, bannir, etc.)
export async function PUT(request) {
  try {
    const body = await request.json();
    const { adminId, userId, role, banned } = body;

    if (!adminId || !userId) {
      return NextResponse.json(
        { error: "ID admin et ID utilisateur requis" },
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

    // Vérifier que l'utilisateur est admin
    const { data: admin, error: adminError } = await supabase
      .from("users")
      .select("role, admin")
      .eq("id", adminId)
      .single();

    if (adminError || !admin) {
      return NextResponse.json(
        { error: "Admin non trouvé" },
        { status: 404 }
      );
    }

    if (admin.role !== "admin" && admin.admin !== true) {
      return NextResponse.json(
        { error: "Accès refusé. Admin requis." },
        { status: 403 }
      );
    }

    // Préparer les données à mettre à jour
    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (role !== undefined) {
      updateData.role = role;
      // Mettre à jour le badge selon le rôle
      if (role === "admin") {
        updateData.badge = 1;
      } else if (role === "vip") {
        updateData.badge = 2;
      } else if (role === "membre") {
        updateData.badge = 3;
      }
    }

    if (banned !== undefined) {
      // Si vous avez une colonne banned dans votre table
      updateData.banned = banned;
    }

    // Mettre à jour l'utilisateur
    const { data, error } = await supabase
      .from("users")
      .update(updateData)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      console.error("Error updating user:", error);
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour de l'utilisateur" },
        { status: 500 }
      );
    }

    return NextResponse.json({ user: data });
  } catch (error) {
    console.error("Error in PUT /api/admin/users:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

