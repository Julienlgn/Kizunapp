"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ firstName: "", lastName: "" });
  const [stats, setStats] = useState({
    threadsCount: 0,
    postsCount: 0,
    threads: [],
    posts: [],
  });
  const [selectedThread, setSelectedThread] = useState(null);
  const [threadPosts, setThreadPosts] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      await loadUserData();
      // Attendre un peu pour que user soit défini
      setTimeout(() => {
        loadUserStats();
      }, 100);
    };
    loadData();
  }, []);

  // Charger les utilisateurs quand user est défini et que c'est un admin
  useEffect(() => {
    if (user && (user.role === "admin" || user.admin === true)) {
      console.log("Chargement des utilisateurs pour admin:", user.id);
      loadAllUsers();
    }
  }, [user]);

  const loadUserData = async () => {
    if (typeof window === "undefined") return;
    const userData = localStorage.getItem("userData");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        // Récupérer les données fraîches depuis l'API pour avoir created_at et updated_at
        const token = localStorage.getItem("token");
        if (token && parsed.id) {
          try {
            const response = await fetch(`/api/profile/user/${parsed.id}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
            if (response.ok) {
              const data = await response.json();
              setUser(data.user);
              setFormData({
                firstName: data.user.firstName || data.user.first_name || "",
                lastName: data.user.lastName || data.user.last_name || "",
              });
              // Mettre à jour localStorage avec les données fraîches
              localStorage.setItem("userData", JSON.stringify(data.user));
            } else {
              // Fallback sur les données localStorage
              setUser(parsed);
              setFormData({
                firstName: parsed.firstName || parsed.first_name || "",
                lastName: parsed.lastName || parsed.last_name || "",
              });
            }
          } catch (err) {
            console.error("Error fetching fresh user data:", err);
            // Fallback sur les données localStorage
            setUser(parsed);
            setFormData({
              firstName: parsed.firstName || parsed.first_name || "",
              lastName: parsed.lastName || parsed.last_name || "",
            });
          }
        } else {
          setUser(parsed);
          setFormData({
            firstName: parsed.firstName || parsed.first_name || "",
            lastName: parsed.lastName || parsed.last_name || "",
          });
        }
      } catch (err) {
        console.error("Error parsing user data:", err);
        router.push("/login");
      }
    } else {
      router.push("/login");
    }
    setLoading(false);
  };

  const loadUserStats = async () => {
    const currentUser = user || JSON.parse(localStorage.getItem("userData") || "{}");
    if (!currentUser?.id) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/profile/stats?userId=${currentUser.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/profile/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: user.id,
          first_name: formData.firstName,
          last_name: formData.lastName,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setUser({ ...user, ...data.user });
        setIsEditing(false);
        
        // Mettre à jour localStorage
        const updatedUserData = {
          ...user,
          firstName: formData.firstName,
          lastName: formData.lastName,
          first_name: formData.firstName,
          last_name: formData.lastName,
        };
        localStorage.setItem("userData", JSON.stringify(updatedUserData));
      }
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  const handleThreadClick = async (threadId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/profile/thread/${threadId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedThread(data.thread);
        setThreadPosts(data.posts || []);
      }
    } catch (err) {
      console.error("Error loading thread:", err);
    }
  };

  const loadAllUsers = async () => {
    const currentUser = user || JSON.parse(localStorage.getItem("userData") || "{}");
    if (!currentUser?.id) {
      console.log("loadAllUsers: Pas d'ID utilisateur");
      return;
    }
    console.log("loadAllUsers: Chargement pour admin ID:", currentUser.id);
    setLoadingUsers(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/admin/users?adminId=${currentUser.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("loadAllUsers: Réponse status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("loadAllUsers: Utilisateurs reçus:", data.users?.length || 0);
        setAllUsers(data.users || []);
      } else {
        const errorData = await response.json();
        console.error("Error loading users:", errorData);
      }
    } catch (err) {
      console.error("Error loading users:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    if (!user?.id) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/users", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          adminId: user.id,
          userId: userId,
          role: newRole,
        }),
      });

      if (response.ok) {
        await loadAllUsers();
        setEditingUser(null);
      }
    } catch (err) {
      console.error("Error changing user role:", err);
    }
  };

  const handleBanUser = async (userId, banned) => {
    if (!user?.id) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin/users", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          adminId: user.id,
          userId: userId,
          banned: banned,
        }),
      });

      if (response.ok) {
        await loadAllUsers();
      }
    } catch (err) {
      console.error("Error banning user:", err);
    }
  };

  const getBadgeIcon = (badge) => {
    switch (badge) {
      case 1:
        return "/admin_icon.svg";
      case 2:
        return "/vip_icon.svg";
      case 3:
        return "/member_icon.svg";
      default:
        return "/member_icon.svg";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-600">Chargement...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-[#BC002D] mb-8">
          Mon Profil
        </h1>

        {/* Informations utilisateur */}
        <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-[#BC002D]">
              Informations personnelles
            </h2>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 text-sm font-medium text-zinc-700 bg-zinc-100 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
              >
                Modifier
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">
                  Prénom
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                  />
                ) : (
                  <p className="text-zinc-900">{user.firstName || user.first_name || "-"}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">
                  Nom
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                  />
                ) : (
                  <p className="text-zinc-900">{user.lastName || user.last_name || "-"}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Badge
              </label>
              <div className="flex items-center gap-2">
                {user.badge ? (
                  <Image
                    src={getBadgeIcon(user.badge)}
                    alt="Badge"
                    width={24}
                    height={24}
                  />
                ) : (
                  <span className="text-zinc-500">-</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Rôle
              </label>
              <p className="text-zinc-900 capitalize">{user.role || "-"}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Email
              </label>
              <p className="text-zinc-900">{user.email || "-"}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">
                  Date de création
                </label>
                <p className="text-zinc-900">
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString("fr-FR")
                    : "-"}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">
                  Dernière modification
                </label>
                <p className="text-zinc-900">
                  {user.updated_at
                    ? new Date(user.updated_at).toLocaleDateString("fr-FR")
                    : "-"}
                </p>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                >
                  Enregistrer
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      firstName: user.firstName || user.first_name || "",
                      lastName: user.lastName || user.last_name || "",
                    });
                  }}
                  className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
                >
                  Annuler
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Statistiques */}
        <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black mb-6">
          <h2 className="text-2xl font-semibold text-[#BC002D] mb-4">
            Statistiques
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-zinc-50 rounded-lg">
              <p className="text-3xl font-bold text-zinc-900">
                {stats.threadsCount}
              </p>
              <p className="text-sm text-zinc-600">Sujets créés</p>
            </div>
            <div className="text-center p-4 bg-zinc-50 rounded-lg">
              <p className="text-3xl font-bold text-zinc-900">
                {stats.postsCount}
              </p>
              <p className="text-sm text-zinc-600">Messages postés</p>
            </div>
          </div>
        </div>

        {/* Threads */}
        {stats.threads.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black mb-6">
            <h2 className="text-2xl font-semibold text-[#BC002D] mb-4">
              Mes Sujets
            </h2>
            <div className="space-y-2">
              {stats.threads.map((thread) => (
                <button
                  key={thread.id}
                  onClick={() => handleThreadClick(thread.id)}
                  className="w-full text-left p-4 border-2 border-black rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  <h3 className="font-semibold text-[#BC002D]">{thread.title}</h3>
                  <p className="text-sm text-zinc-600 mt-1">
                    {new Date(thread.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Posts du thread sélectionné */}
        {selectedThread && threadPosts.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-[#BC002D]">
                Messages du sujet: {selectedThread.title}
              </h2>
              <button
                onClick={() => {
                  setSelectedThread(null);
                  setThreadPosts([]);
                }}
                className="px-4 py-2 text-sm bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200"
              >
                Fermer
              </button>
            </div>
            <div className="space-y-4">
              {threadPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-4 border-2 border-black rounded-lg"
                >
                  <p className="text-zinc-900">{post.content}</p>
                  <p className="text-sm text-zinc-600 mt-2">
                    {new Date(post.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section Modération (Admin seulement) */}
        {(user?.role === "admin" || user?.admin === true) && (
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black mt-6">
            <h2 className="text-2xl font-semibold text-[#BC002D] mb-4">
              Modération
            </h2>

            {loadingUsers ? (
              <p className="text-zinc-600">Chargement des utilisateurs...</p>
            ) : allUsers.length === 0 ? (
              <p className="text-zinc-600">Aucun utilisateur trouvé.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="text-left py-3 px-4 font-semibold text-zinc-900">
                        Nom
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-zinc-900">
                        Email
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-zinc-900">
                        Rôle
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-zinc-900">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-zinc-100 hover:bg-zinc-50"
                      >
                        <td className="py-3 px-4 text-zinc-900">
                          {u.first_name} {u.last_name}
                        </td>
                        <td className="py-3 px-4 text-zinc-600">{u.email}</td>
                        <td className="py-3 px-4">
                          {editingUser === u.id ? (
                            <select
                              value={u.role}
                              onChange={(e) =>
                                handleChangeUserRole(u.id, e.target.value)
                              }
                              className="px-2 py-1 border-2 border-black rounded text-sm focus:outline-none focus:border-[#BC002D]"
                            >
                              <option value="membre">Membre</option>
                              <option value="vip">VIP</option>
                              <option value="admin">Admin</option>
                            </select>
                          ) : (
                            <span className="text-zinc-900 capitalize">
                              {u.role}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                setEditingUser(
                                  editingUser === u.id ? null : u.id
                                )
                              }
                              className="px-3 py-1 text-xs bg-zinc-100 text-zinc-700 rounded border-2 border-black hover:bg-zinc-200 transition-colors"
                            >
                              {editingUser === u.id ? "Annuler" : "Changer rôle"}
                            </button>
                            <button
                              onClick={() => handleBanUser(u.id, !u.banned)}
                              className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded border-2 border-black hover:bg-red-200 transition-colors"
                            >
                              {u.banned ? "Débannir" : "Bannir"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

