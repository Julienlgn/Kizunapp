"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Review() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState(null);
  const [formData, setFormData] = useState({
    rating: 0,
    comment: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    checkAuth();
    fetchReviews();
  }, []);

  const checkAuth = () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("userData");
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        setIsAuthenticated(true);
        setUserId(user.id);
        setUserName(`${user.firstName || user.first_name || ""} ${user.lastName || user.last_name || ""}`.trim());
      } catch (err) {
        console.error("Error parsing user data:", err);
      }
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch("/api/reviews");
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = (rating) => {
    if (!isAuthenticated) return;
    setFormData((prev) => ({ ...prev, rating }));
  };

  const handleCommentChange = (e) => {
    if (!isAuthenticated) return;
    setFormData((prev) => ({ ...prev, comment: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    if (formData.rating === 0) {
      setError("Veuillez sélectionner une note");
      return;
    }

    if (!formData.comment.trim()) {
      setError("Veuillez saisir un commentaire");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: userId,
          rating: formData.rating,
          comment: formData.comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'envoi de l'avis");
      }

      // Réinitialiser le formulaire
      setFormData({ rating: 0, comment: "" });
      
      // Recharger les reviews
      await fetchReviews();
    } catch (err) {
      setError(err.message || "Erreur lors de l'envoi de l'avis");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-5 h-5 ${
              star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"
            }`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-[#BC002D] mb-8">
          Avis des utilisateurs
        </h1>

        {/* Zone d'affichage des reviews */}
        <div className="space-y-6 mb-12">
          {loading ? (
            <div className="text-center py-12">
              <p className="text-zinc-600">Chargement des avis...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-zinc-600">Aucun avis pour le moment.</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white rounded-lg shadow-md p-6 border-2 border-black"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[#BC002D]">
                      {review.first_name} {review.last_name}
                    </h3>
                    <div className="mt-2">{renderStars(review.rating)}</div>
                  </div>
                  <span className="text-sm text-zinc-500">
                    {new Date(review.created_at).toLocaleDateString("fr-FR")}
                  </span>
                </div>
                <p className="text-zinc-700 mt-4 leading-relaxed">
                  {review.comment}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
          <h2 className="text-2xl font-bold text-[#BC002D] mb-6">
            Laisser un avis
          </h2>

          {!isAuthenticated && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                Vous devez être connecté pour laisser un avis.{" "}
                <a
                  href="/login"
                  className="font-medium underline hover:text-yellow-900"
                >
                  Se connecter
                </a>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-zinc-700 mb-2"
              >
                Nom
              </label>
              <input
                id="name"
                type="text"
                value={userName}
                disabled
                className="w-full px-4 py-2 border-2 border-black rounded-md bg-zinc-50 text-zinc-500 cursor-not-allowed"
                placeholder={isAuthenticated ? userName : "Non connecté"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Note
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingChange(star)}
                    disabled={!isAuthenticated}
                    className={`w-10 h-10 rounded-md transition-colors ${
                      star <= formData.rating
                        ? "bg-yellow-400 text-yellow-900"
                        : "bg-zinc-100 text-zinc-400 hover:bg-zinc-200"
                    } ${
                      !isAuthenticated
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }`}
                  >
                    <svg
                      className="w-6 h-6 mx-auto"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="comment"
                className="block text-sm font-medium text-zinc-700 mb-2"
              >
                Commentaire
              </label>
              <textarea
                id="comment"
                value={formData.comment}
                onChange={handleCommentChange}
                disabled={!isAuthenticated}
                rows={6}
                className={`w-full px-4 py-2 border-2 border-black rounded-md resize-none ${
                  !isAuthenticated
                    ? "bg-zinc-50 text-zinc-500 cursor-not-allowed"
                    : "bg-white text-zinc-900"
                }`}
                placeholder={
                  isAuthenticated
                    ? "Partagez votre expérience..."
                    : "Connectez-vous pour laisser un commentaire"
                }
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={!isAuthenticated || isSubmitting}
              className={`w-full py-3 px-4 rounded-md font-semibold transition-colors ${
                !isAuthenticated || isSubmitting
                  ? "bg-zinc-300 text-zinc-500 cursor-not-allowed"
                  : "bg-zinc-900 text-white hover:bg-zinc-800"
              }`}
            >
              {isSubmitting ? "Envoi en cours..." : "Soumettre"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

