import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/supabaseClient";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";

// GET - Récupérer toutes les catégories
export async function GET(request) {
  try {
    console.log("Fetching categories...");
    console.log("supabaseAdmin available:", !!supabaseAdmin);
    
    // Utiliser directement le client admin si disponible (pour contourner RLS)
    let categories = null;
    let error = null;
    
    if (supabaseAdmin) {
      console.log("Using admin client to fetch categories");
      const adminResult = await supabaseAdmin
        .from("categories")
        .select("*")
        .order("id", { ascending: true });
      
      categories = adminResult.data;
      error = adminResult.error;
      
      if (error) {
        console.error("Error with admin client:", error);
      } else {
        console.log("Categories from admin client:", categories?.length || 0, categories);
      }
    }
    
    // Si le client admin n'est pas disponible ou a échoué, essayer avec le client normal
    if (!supabaseAdmin || error || !categories || categories.length === 0) {
      console.log("Trying with normal client...");
      const normalResult = await supabase
        .from("categories")
        .select("*")
        .order("id", { ascending: true });
      
      if (normalResult.data && normalResult.data.length > 0) {
        categories = normalResult.data;
        error = null;
        console.log("Categories found with normal client:", categories);
      } else if (!error) {
        error = normalResult.error;
        console.log("No categories with normal client, error:", error);
      }
    }

    if (error) {
      console.error("Error fetching categories:", error);
      // Si la table categories n'existe pas, retourner les catégories par défaut
      return NextResponse.json({
        categories: [
          { id: 1, name: "Cuisine", label: "Cuisine", description: "Partagez vos recettes" },
          { id: 2, name: "Restaurant", label: "Restaurant", description: "Proposez des adresses de restaurants sympathiques et pas très chers" },
          { id: 3, name: "Tourisme", label: "Tourisme", description: "Partagez des lieux à voir" },
          { id: 4, name: "Evenements", label: "Événements", description: "Partagez des événements locaux à aller voir" },
        ],
      });
    }

    // Si aucune catégorie trouvée, retourner les catégories par défaut
    if (!categories || categories.length === 0) {
      console.log("No categories found in DB, returning defaults");
      return NextResponse.json({
        categories: [
          { id: 1, name: "Cuisine", label: "Cuisine", description: "Partagez vos recettes" },
          { id: 2, name: "Restaurant", label: "Restaurant", description: "Proposez des adresses de restaurants sympathiques et pas très chers" },
          { id: 3, name: "Tourisme", label: "Tourisme", description: "Partagez des lieux à voir" },
          { id: 4, name: "Evenements", label: "Événements", description: "Partagez des événements locaux à aller voir" },
        ],
      });
    }

    // Formater les catégories pour inclure label et description si elles n'existent pas
    // IMPORTANT: Conserver le nom exact de la base de données (ex: "Cuisine" avec majuscule)
    const formattedCategories = (categories || []).map((cat) => {
      // Mapper les noms vers des labels et descriptions si nécessaire
      // Utiliser toLowerCase() pour la correspondance mais garder le nom original
      const categoryMap = {
        cuisine: { label: "Cuisine", description: "Partagez vos recettes" },
        restaurant: { label: "Restaurant", description: "Proposez des adresses de restaurants sympathiques et pas très chers" },
        tourisme: { label: "Tourisme", description: "Partagez des lieux à voir" },
        evenements: { label: "Événements", description: "Partagez des événements locaux à aller voir" },
      };
      
      const mapped = categoryMap[cat.name?.toLowerCase()] || { label: cat.name, description: "" };
      return {
        ...cat,
        name: cat.name, // Conserver le nom exact de la base de données
        label: cat.label || mapped.label,
        description: cat.description || mapped.description,
      };
    });

    console.log("Categories API returning:", formattedCategories);
    return NextResponse.json({ categories: formattedCategories });
  } catch (error) {
    console.error("Error in GET /api/forum/categories:", error);
    // Retourner les catégories par défaut en cas d'erreur
    return NextResponse.json({
      categories: [
        { id: 1, name: "Cuisine", label: "Cuisine", description: "Partagez vos recettes" },
        { id: 2, name: "Restaurant", label: "Restaurant", description: "Proposez des adresses de restaurants sympathiques et pas très chers" },
        { id: 3, name: "Tourisme", label: "Tourisme", description: "Partagez des lieux à voir" },
        { id: 4, name: "Evenements", label: "Événements", description: "Partagez des événements locaux à aller voir" },
      ],
    });
  }
}

