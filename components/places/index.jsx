"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

// Images disponibles dans le dossier /public pour les lieux
const AVAILABLE_PLACE_IMAGES = [
  "/nozomi_slope_1.jpg",
  "/nozomi_slope_2.jpg",
  "/tabata_station_1.png",
  "/tabata_station_2.jpg",
];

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

  const handleImageToggle = (imagePath) => {
    setFormData((prev) => {
      const current =
        prev.image_path
          ?.split(",")
          .map((s) => s.trim())
          .filter(Boolean) || [];

      const exists = current.includes(imagePath);
      const next = exists
        ? current.filter((img) => img !== imagePath)
        : [...current, imagePath];

      return {
        ...prev,
        image_path: next.join(","),
      };
    });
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
                    <label className="block text-sm font-medium text-zinc-700 mb-2">
                      Images (dans /public) *
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {AVAILABLE_PLACE_IMAGES.map((imgPath) => {
                        const selected =
                          (formData.image_path || "")
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .includes(imgPath);

                        return (
                          <button
                            key={imgPath}
                            type="button"
                            onClick={() => handleImageToggle(imgPath)}
                            className={`group relative flex flex-col items-center justify-center rounded-md border bg-white p-2 text-xs transition-colors ${
                              selected
                                ? "border-2 border-[#BC002D]"
                                : "border border-zinc-300 hover:border-zinc-500"
                            }`}
                          >
                            <div className="relative w-full h-16 mb-1 overflow-hidden rounded">
                              <Image
                                src={imgPath}
                                alt={imgPath}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <span className="text-[10px] text-zinc-700 text-center truncate w-full">
                              {imgPath.replace("/", "")}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-zinc-500 mt-2">
                      Vous pouvez sélectionner plusieurs images. Elles doivent
                      être présentes dans le dossier <code>public</code>.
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
            {places.map((place) => {
              const images =
                place.image_path
                  ?.split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  // On trie pour avoir *_1 avant *_2
                  .sort() || [];

              return (
                <div
                  key={place.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden border-2 border-black"
                >
                  {/* Contenu texte */}
                  <div className="p-6 pb-4">
                    <h3 className="text-lg font-semibold text-zinc-900 mb-1">
                      {place.region} / {place.prefecture}
                    </h3>
                    <h4 className="text-md font-medium text-zinc-700 mb-3">
                      {place.anime_reference}
                    </h4>
                  </div>

                  {/* Images */}
                  <div className="px-6 pb-4">
                    <div className="flex flex-col gap-4">
                      {images.length === 0 ? (
                        <div className="w-full h-48 bg-zinc-200 flex items-center justify-center text-zinc-400 rounded-md">
                          Pas d'image
                        </div>
                      ) : (
                        images.slice(0, 2).map((img, index) => (
                          <div
                            key={`${place.id}-${img}-${index}`}
                            className="relative w-full bg-zinc-200 rounded-md overflow-hidden"
                            style={{ aspectRatio: "4 / 3" }}
                          >
                            <Image
                              src={img}
                              alt={`${place.anime_reference} - vue ${index + 1}`}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="px-6 pb-6">
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {place.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

