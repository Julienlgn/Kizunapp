"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      console.log("=== Début de la connexion ===");
      console.log("Email:", formData.email);

      // Appel à l'API route
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      console.log("Réponse API:", response.status, response.statusText);
      const data = await response.json();
      console.log("Données API:", data);

      if (!response.ok) {
        throw new Error(data.error || "Erreur de connexion");
      }

      const { user, token } = data;
      console.log("Token reçu:", token ? "Présent" : "Manquant");
      console.log("Utilisateur reçu:", user);

      // Stocker le token et les informations utilisateur
      const userDataToStore = {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        badge: user.badge,
        admin: user.admin,
        created_at: user.created_at,
        updated_at: user.updated_at,
      };

      localStorage.setItem("token", token);
      localStorage.setItem("userData", JSON.stringify(userDataToStore));
      
      // Notifier le header du changement d'authentification
      window.dispatchEvent(new Event("auth-change"));

      // Définir un cookie pour la session
      document.cookie = `token=${token}; path=/; max-age=${
        7 * 24 * 60 * 60
      }; SameSite=Strict`;
      document.cookie = `userData=${JSON.stringify(userDataToStore)}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Strict`;

      console.log("Données stockées dans localStorage et cookies");
      console.log("Redirection vers /dashboard...");

      // 4. Redirection vers la page d'accueil
      router.push("/");
    } catch (err) {
      console.error("Erreur lors de la connexion:", err);
      setError(err.message || "Erreur de connexion");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-fixed py-12 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundImage: "url('/fuji_login.jpg')",
      }}
    >
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-[#BC002D]" style={{ textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}>
            Connexion à KIZUNAPP
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Rejoins tes confrères sur KIZUNAPP
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-black mb-2">
                Adresse email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border-2 border-black placeholder-gray-700 text-gray-900 bg-white rounded-t-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200 focus:z-10 sm:text-sm"
                placeholder="Adresse email"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-bold text-black mb-2">
                Mot de passe
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border-2 border-black placeholder-gray-700 text-gray-900 bg-white rounded-b-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200 focus:z-10 sm:text-sm"
                placeholder="Mot de passe"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">{error}</h3>
                </div>
              </div>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border-2 border-black text-sm font-medium rounded-md text-black bg-[#BC002D] hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-black"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Connexion en cours...
                </div>
              ) : (
                "Se connecter"
              )}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <a
                href="#"
                className="font-medium text-black hover:text-gray-700"
              >
                Mot de passe oublié ?
              </a>
            </div>
            <div className="text-sm">
              <a
                href="/register"
                className="font-medium text-black hover:text-gray-700"
              >
                Créer un compte
              </a>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}