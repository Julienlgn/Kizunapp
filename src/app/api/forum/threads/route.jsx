import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";
import jwt from "jsonwebtoken";

// Helper function pour trouver une catégorie (insensible à la casse)
async function findCategory(categoryParam) {
  if (!categoryParam) {
    return { data: null, error: { message: "Paramètre de catégorie manquant" } };
  }
  
  console.log("findCategory called with:", categoryParam, "type:", typeof categoryParam);
  
  // Fonction helper pour chercher avec un client Supabase
  const searchWithClient = async (client) => {
    // Essayer d'abord avec le nom exact (insensible à la casse avec ilike)
    const { data: data1, error: error1 } = await client
      .from("categories")
      .select("id, name")
      .ilike("name", categoryParam)
      .maybeSingle();
    
    if (data1 && !error1) {
      return { data: data1, error: null };
    }
    
    // Essayer avec le nom normalisé (première lettre en majuscule)
    const normalizedCategory = categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1).toLowerCase();
    const { data: data2, error: error2 } = await client
      .from("categories")
      .select("id, name")
      .ilike("name", normalizedCategory)
      .maybeSingle();
    
    if (data2 && !error2) {
      return { data: data2, error: null };
    }
    
    // Essayer avec l'ID seulement si categoryParam est un nombre
    const isNumeric = !isNaN(categoryParam) && !isNaN(parseFloat(categoryParam));
    if (isNumeric) {
      const { data: data3, error: error3 } = await client
        .from("categories")
        .select("id, name")
        .eq("id", parseInt(categoryParam))
        .maybeSingle();
      
      if (data3 && !error3) {
        return { data: data3, error: null };
      }
    }
    
    return { data: null, error: null };
  };

  // Essayer d'abord avec le client normal
  let result = await searchWithClient(supabase);
  
  if (result.data) {
    console.log("Found category with normal client:", result.data);
    return result;
  }
  
  // Si pas trouvé, essayer avec le client admin (pour contourner RLS)
  if (supabaseAdmin) {
    console.log("Trying with admin client...");
    result = await searchWithClient(supabaseAdmin);
    
    if (result.data) {
      console.log("Found category with admin client:", result.data);
      return result;
    }
  }
  
  // Si aucune correspondance trouvée, récupérer toutes les catégories pour debug
  console.log("No category found, trying to fetch all categories for debug...");
  console.log("supabaseAdmin available:", !!supabaseAdmin);
  
  // Essayer d'abord avec le client admin
  let allCategories = null;
  if (supabaseAdmin) {
    const adminResult = await supabaseAdmin
      .from("categories")
      .select("id, name");
    allCategories = adminResult.data;
    console.log("All categories from admin client:", allCategories);
  }
  
  // Si pas de résultats avec admin, essayer avec le client normal
  if (!allCategories || allCategories.length === 0) {
    const normalResult = await supabase
      .from("categories")
      .select("id, name");
    allCategories = normalResult.data;
    console.log("All categories from normal client:", allCategories);
  }
  
  console.log("Available categories in DB:", allCategories);
  console.log("Category not found:", categoryParam);
  
  return { data: null, error: { message: `Catégorie non trouvée: ${categoryParam}` } };
}

// GET - Récupérer les threads par catégorie
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    if (!category) {
      return NextResponse.json(
        { error: "Catégorie requise" },
        { status: 400 }
      );
    }

    // Récupérer la catégorie depuis la table categories (insensible à la casse)
    const { data: categoryData, error: categoryError } = await findCategory(category);

    if (categoryError || !categoryData) {
      console.error("Category not found:", category, categoryError);
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Récupérer les threads avec category_id (inclure les threads fermés)
    const { data: threads, error } = await supabase
      .from("threads")
      .select("*")
      .eq("category_id", categoryData.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching threads:", error);
      return NextResponse.json(
        { error: "Erreur lors de la récupération des threads" },
        { status: 500 }
      );
    }

    // Récupérer les informations des créateurs
    const userIds = [...new Set((threads || []).map((t) => t.user_id))];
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
    // Mapper body vers content pour la compatibilité avec le frontend
    const formattedThreads = (threads || []).map((thread) => {
      const creator = usersMap.get(thread.user_id);
      return {
        ...thread,
        content: thread.body, // Mapper body vers content pour le frontend
        creator_first_name: creator?.first_name || "Utilisateur",
        creator_last_name: creator?.last_name || "Supprimé",
      };
    });

    return NextResponse.json({ threads: formattedThreads });
  } catch (error) {
    console.error("Error in GET /api/forum/threads:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

// POST - Créer un nouveau thread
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
    const { title, content, category } = body;

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: "Titre, contenu et catégorie requis" },
        { status: 400 }
      );
    }

    // Récupérer la catégorie depuis la table categories (insensible à la casse)
    const { data: categoryData, error: categoryError } = await findCategory(category);

    if (categoryError || !categoryData) {
      console.error("Category not found:", category, categoryError);
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Créer le thread avec category_id et body (pas content)
    // Utiliser le client admin pour contourner RLS si disponible
    console.log("supabaseAdmin available:", !!supabaseAdmin);
    console.log("supabaseAdmin type:", typeof supabaseAdmin);
    
    const client = supabaseAdmin || supabase;
    
    console.log("Creating thread with:", { title, category_id: categoryData.id, user_id: userId });
    console.log("Using client:", supabaseAdmin ? "admin" : "normal");
    console.log("Client type:", client === supabaseAdmin ? "admin" : "normal");
    
    const { data: thread, error } = await client
      .from("threads")
      .insert({
        title,
        body: content, // Utiliser body au lieu de content
        category_id: categoryData.id,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) {
      console.error("Error creating thread:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));
      return NextResponse.json(
        { error: `Erreur lors de la création du thread: ${error.message || error.code || "Erreur inconnue"}` },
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
    // Mapper body vers content pour la compatibilité avec le frontend
    const formattedThread = {
      ...thread,
      content: thread.body, // Mapper body vers content pour le frontend
      creator_first_name: creator?.first_name || "Utilisateur",
      creator_last_name: creator?.last_name || "Supprimé",
    };

    return NextResponse.json({ thread: formattedThread }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/forum/threads:", error);
    console.error("Error stack:", error.stack);
    return NextResponse.json(
      { error: `Erreur serveur: ${error.message || "Erreur inconnue"}` },
      { status: 500 }
    );
  }
}

