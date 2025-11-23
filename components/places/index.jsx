"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export default function Places() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    region: "",
    prefecture: "",
    anime_reference: "",
    image_path: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    checkAdminStatus();
    loadPlaces();
  }, []);

  const checkAdminStatus = () => {
    if (typeof window === "undefined") return;
    const userData = localStorage.getItem("userData");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setIsAdmin(user.role === "admin" || user.admin === true);
      } catch (err) {
        console.error("Error parsing user data:", err);
      }
    }
  };

  const loadPlaces = async () => {
    try {
      const response = await fetch("/api/places");
      if (response.ok) {
        const data = await response.json();
        setPlaces(data.places || []);
      }
    } catch (err) {
      console.error("Error loading places:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    // Validation
    if (
      !formData.region ||
      !formData.prefecture ||
      !formData.anime_reference ||
      !formData.image_path ||
      !formData.description
    ) {
      setError("Tous les champs sont requis");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("userData");
      const user = userData ? JSON.parse(userData) : null;
      
      const response = await fetch("/api/places", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          userId: user?.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'ajout du lieu");
      }

      setSuccess("Lieu ajouté avec succès !");
      setFormData({
        region: "",
        prefecture: "",
        anime_reference: "",
        image_path: "",
        description: "",
      });
      setShowForm(false);
      await loadPlaces();
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout du lieu");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-[#BC002D] mb-8">
          LIEUX A VISITER
        </h1>

        {/* Formulaire admin */}
        {isAdmin && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-[#BC002D]">
                Administration
              </h2>
              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setError("");
                  setSuccess("");
                }}
                className="px-4 py-2 bg-zinc-900 text-white rounded-md hover:bg-zinc-800 transition-colors"
              >
                {showForm ? "Masquer le formulaire" : "Ajouter un lieu"}
              </button>
            </div>

            {showForm && (
              <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
                <h3 className="text-xl font-semibold text-[#BC002D] mb-4">
                  Nouveau lieu
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="region"
                        className="block text-sm font-medium text-zinc-700 mb-2"
                      >
                        Région *
                      </label>
                      <input
                        id="region"
                        name="region"
                        type="text"
                        value={formData.region}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                        placeholder="Ex: Kansai"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prefecture"
                        className="block text-sm font-medium text-zinc-700 mb-2"
                      >
                        Préfecture *
                      </label>
                      <input
                        id="prefecture"
                        name="prefecture"
                        type="text"
                        value={formData.prefecture}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                        placeholder="Ex: Kyoto"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="anime_reference"
                      className="block text-sm font-medium text-zinc-700 mb-2"
                    >
                      Anime de référence *
                    </label>
                    <input
                      id="anime_reference"
                      name="anime_reference"
                      type="text"
                      value={formData.anime_reference}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-500"
                      placeholder="Ex: Your Name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="image_path"
                      className="block text-sm font-medium text-zinc-700 mb-2"
                    >
                      Chemin de l'image (dans /public) *
                    </label>
                    <input
                      id="image_path"
                      name="image_path"
                      type="text"
                      value={formData.image_path}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-500"
                      placeholder="Ex: /place_kyoto.jpg"
                    />
                    <p className="text-xs text-zinc-500 mt-1">
                      Le fichier doit être dans le dossier public
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-medium text-zinc-700 mb-2"
                    >
                      Description de la scène *
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-4 py-2 border-2 border-black rounded-md resize-none focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                      placeholder="Décrivez la scène de l'anime et le lieu réel..."
                    />
                  </div>

                  {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-sm text-red-800">{error}</p>
                    </div>
                  )}

                  {success && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                      <p className="text-sm text-green-800">{success}</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-2 bg-zinc-900 text-white rounded-md hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? "Ajout en cours..." : "Ajouter le lieu"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setFormData({
                          region: "",
                          prefecture: "",
                          anime_reference: "",
                          image_path: "",
                          description: "",
                        });
                        setError("");
                        setSuccess("");
                      }}
                      className="px-6 py-2 bg-zinc-100 text-zinc-700 rounded-md hover:bg-zinc-200 transition-colors"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Liste des lieux */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-zinc-600">Chargement des lieux...</p>
          </div>
        ) : places.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-600">Aucun lieu disponible pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {places.map((place) => (
              <div
                key={place.id}
                className="bg-white rounded-lg shadow-md overflow-hidden border-2 border-black"
              >
                {/* Image */}
                <div className="relative w-full h-48 bg-zinc-200">
                  {place.image_path ? (
                    <Image
                      src={place.image_path}
                      alt={place.anime_reference}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400">
                      Pas d'image
                    </div>
                  )}
                </div>

                {/* Contenu */}
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2">
                    {place.region} / {place.prefecture}
                  </h3>
                  <h4 className="text-md font-medium text-zinc-700 mb-3">
                    {place.anime_reference}
                  </h4>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {place.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

