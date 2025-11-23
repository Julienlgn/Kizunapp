"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

const DEFAULT_CATEGORIES = [
  { id: "cuisine", name: "cuisine", label: "Cuisine", description: "Partagez vos recettes" },
  { id: "restaurant", name: "restaurant", label: "Restaurant", description: "Proposez des adresses de restaurants sympathiques et pas très chers" },
  { id: "tourisme", name: "tourisme", label: "Tourisme", description: "Partagez des lieux à voir" },
  { id: "evenements", name: "evenements", label: "Événements", description: "Partagez des événements locaux à aller voir" },
];

export default function Forum() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showThreadForm, setShowThreadForm] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [threadForm, setThreadForm] = useState({ title: "", content: "" });
  const [postForm, setPostForm] = useState({ content: "" });
  const [editingThread, setEditingThread] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editThreadForm, setEditThreadForm] = useState({ title: "", content: "" });
  const [editPostForm, setEditPostForm] = useState({ content: "" });
  const router = useRouter();
  const searchParams = useSearchParams();

  // Lire la catégorie depuis l'URL au chargement
  useEffect(() => {
    checkAuth();
    loadCategories();
  }, []);

  // Lire la catégorie et le thread depuis l'URL
  useEffect(() => {
    const categoryFromUrl = searchParams.get("category");
    const threadIdFromUrl = searchParams.get("thread");
    
    // Si pas de catégorie dans l'URL, réinitialiser
    if (!categoryFromUrl) {
      if (selectedCategory !== null) {
        setSelectedCategory(null);
      }
      if (selectedThread !== null) {
        setSelectedThread(null);
        setPosts([]);
      }
      return;
    }
    
    // Si une catégorie est dans l'URL, la définir
    if (categoryFromUrl !== selectedCategory) {
      setSelectedCategory(categoryFromUrl);
    }
    
    // Si un thread est dans l'URL, le charger
    if (threadIdFromUrl) {
      if (threads.length > 0) {
        const thread = threads.find(t => t.id === threadIdFromUrl);
        if (thread && thread.id !== selectedThread?.id) {
          setSelectedThread(thread);
        }
      }
    } else {
      // Si pas de thread dans l'URL mais qu'un thread est sélectionné, le réinitialiser
      if (selectedThread !== null) {
        setSelectedThread(null);
        setPosts([]);
      }
    }
  }, [searchParams, threads]);

  useEffect(() => {
    if (selectedCategory) {
      loadThreads(selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedThread) {
      loadPosts(selectedThread.id);
    }
  }, [selectedThread]);

  const checkAuth = () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("userData");
    setIsAuthenticated(Boolean(token));
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUser(parsed);
      } catch (err) {
        console.error("Error parsing user data:", err);
      }
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch("/api/forum/categories");
      if (response.ok) {
        const data = await response.json();
        if (data.categories && data.categories.length > 0) {
          // Formater les catégories en utilisant le nom exact de la base de données
          const formatted = data.categories.map((cat) => ({
            id: cat.id,
            name: cat.name, // Utiliser le nom exact de la base de données (ex: "Cuisine")
            label: cat.label || cat.name,
            description: cat.description || "",
          }));
          console.log("Categories loaded:", formatted);
          setCategories(formatted);
        }
      }
    } catch (err) {
      console.error("Error loading categories:", err);
      // Garder les catégories par défaut en cas d'erreur
    }
  };

  const loadThreads = async (category) => {
    setLoading(true);
    try {
      // Trouver la catégorie complète pour utiliser le nom exact
      const categoryObj = categories.find(
        (c) => c.id === category || c.name === category
      );
      const categoryToSend = categoryObj?.name || category;
      
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/forum/threads?category=${encodeURIComponent(categoryToSend)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (response.ok) {
        const data = await response.json();
        setThreads(data.threads || []);
      }
    } catch (err) {
      console.error("Error loading threads:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async (threadId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/forum/posts?threadId=${threadId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error("Error loading posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateThread = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !user) {
      router.push("/login");
      return;
    }

    try {
      // Trouver la catégorie complète pour envoyer le nom exact (avec majuscule)
      const categoryObj = categories.find(
        (c) => c.id === selectedCategory || c.name === selectedCategory || c.name?.toLowerCase() === selectedCategory?.toLowerCase()
      );
      // Utiliser le nom exact de la catégorie depuis la base de données
      const categoryToSend = categoryObj?.name || selectedCategory;
      
      console.log("Creating thread with category:", categoryToSend, "from selectedCategory:", selectedCategory);

      const token = localStorage.getItem("token");
      const response = await fetch("/api/forum/threads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: threadForm.title,
          content: threadForm.content,
          category: categoryToSend,
        }),
      });

      if (response.ok) {
        setThreadForm({ title: "", content: "" });
        setShowThreadForm(false);
        await loadThreads(selectedCategory);
      } else {
        const error = await response.json();
        alert(error.error || "Erreur lors de la création du thread");
      }
    } catch (err) {
      console.error("Error creating thread:", err);
      alert("Erreur lors de la création du thread");
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !user) {
      router.push("/login");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/forum/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          threadId: selectedThread.id,
          content: postForm.content,
        }),
      });

      if (response.ok) {
        setPostForm({ content: "" });
        setShowPostForm(false);
        await loadPosts(selectedThread.id);
      } else {
        const error = await response.json();
        alert(error.error || "Erreur lors de la création du post");
      }
    } catch (err) {
      console.error("Error creating post:", err);
      alert("Erreur lors de la création du post");
    }
  };

  const handleThreadClick = (thread) => {
    setSelectedThread(thread);
    setShowPostForm(false);
    const categoryName = selectedCategory || searchParams.get("category");
    if (categoryName) {
      router.push(`/forum?category=${encodeURIComponent(categoryName)}&thread=${thread.id}`);
    }
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setSelectedThread(null);
    setPosts([]);
    setShowPostForm(false);
    router.push("/forum");
  };

  const handleBackToThreads = () => {
    setSelectedThread(null);
    setPosts([]);
    setShowPostForm(false);
    const categoryName = selectedCategory || searchParams.get("category");
    if (categoryName) {
      router.push(`/forum?category=${encodeURIComponent(categoryName)}`);
    }
  };

  const handleCloseThread = async (threadId) => {
    if (!user || (user.role !== "admin" && user.admin !== true)) {
      alert("Accès refusé. Admin requis.");
      return;
    }

    if (!confirm("Êtes-vous sûr de vouloir fermer ce sujet ?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/forum/threads/${threadId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ closed: true }),
      });

      if (response.ok) {
        await loadThreads(selectedCategory);
        if (selectedThread?.id === threadId) {
          setSelectedThread({ ...selectedThread, closed: true });
        }
      } else {
        const error = await response.json();
        alert(error.error || "Erreur lors de la fermeture du sujet");
      }
    } catch (err) {
      console.error("Error closing thread:", err);
      alert("Erreur lors de la fermeture du sujet");
    }
  };

  const handleEditThread = (thread) => {
    setEditingThread(thread.id);
    setEditThreadForm({
      title: thread.title,
      content: thread.content,
    });
  };

  const handleSaveThreadEdit = async (e) => {
    e.preventDefault();
    if (!editingThread) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/forum/threads/${editingThread}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editThreadForm.title,
          content: editThreadForm.content,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setEditingThread(null);
        setEditThreadForm({ title: "", content: "" });
        await loadThreads(selectedCategory);
        if (selectedThread?.id === editingThread) {
          setSelectedThread(data.thread);
        }
      } else {
        const error = await response.json();
        alert(error.error || "Erreur lors de la modification du sujet");
      }
    } catch (err) {
      console.error("Error editing thread:", err);
      alert("Erreur lors de la modification du sujet");
    }
  };

  const handleEditPost = (post) => {
    setEditingPost(post.id);
    setEditPostForm({
      content: post.content,
    });
  };

  const handleSavePostEdit = async (e) => {
    e.preventDefault();
    if (!editingPost) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/forum/posts/${editingPost}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: editPostForm.content,
        }),
      });

      if (response.ok) {
        setEditingPost(null);
        setEditPostForm({ content: "" });
        await loadPosts(selectedThread.id);
      } else {
        const error = await response.json();
        alert(error.error || "Erreur lors de la modification du message");
      }
    } catch (err) {
      console.error("Error editing post:", err);
      alert("Erreur lors de la modification du message");
    }
  };

  const handleDeletePost = async (postId) => {
    if (!user || (user.role !== "admin" && user.admin !== true)) {
      alert("Accès refusé. Admin requis.");
      return;
    }

    if (!confirm("Êtes-vous sûr de vouloir supprimer ce message ?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/forum/posts/${postId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ deleted: true }),
      });

      if (response.ok) {
        await loadPosts(selectedThread.id);
      } else {
        const error = await response.json();
        alert(error.error || "Erreur lors de la suppression du message");
      }
    } catch (err) {
      console.error("Error deleting post:", err);
      alert("Erreur lors de la suppression du message");
    }
  };

  const isAdmin = user && (user.role === "admin" || user.admin === true);

  if (!selectedCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-center text-[#BC002D] mb-8">
            Forum
          </h1>
          <p className="text-center text-zinc-600 mb-8">
            Choisissez une catégorie pour commencer
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => {
                  const categoryName = category.name || category.id;
                  setSelectedCategory(categoryName);
                  router.push(`/forum?category=${encodeURIComponent(categoryName)}`);
                }}
                className="bg-white rounded-lg shadow-md p-6 border-2 border-black hover:shadow-lg transition-shadow text-left"
              >
                <h2 className="text-2xl font-semibold text-[#BC002D] mb-2">
                  {category.label || category.name}
                </h2>
                <p className="text-zinc-600">{category.description || ""}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (selectedThread) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              handleBackToThreads();
              const categoryName = selectedCategory || searchParams.get("category");
              router.push(`/forum?category=${encodeURIComponent(categoryName)}`);
            }}
            className="mb-4 text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            ← Retour aux threads
          </button>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black mb-6">
            {editingThread === selectedThread.id ? (
              <form onSubmit={handleSaveThreadEdit} className="mb-4">
                <input
                  type="text"
                  value={editThreadForm.title}
                  onChange={(e) => setEditThreadForm({ ...editThreadForm, title: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-black rounded-md mb-4 focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                  placeholder="Titre du sujet"
                  required
                />
                <textarea
                  value={editThreadForm.content}
                  onChange={(e) => setEditThreadForm({ ...editThreadForm, content: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-black rounded-md mb-4 focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                  rows={6}
                  placeholder="Contenu du sujet"
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                  >
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingThread(null);
                      setEditThreadForm({ title: "", content: "" });
                    }}
                    className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-semibold text-[#BC002D] mb-4">
                      {selectedThread.title}
                    </h2>
                    {selectedThread.closed ? (
                      <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4 mb-4">
                        <p className="text-red-800 font-semibold">Sujet clos par un modérateur</p>
                      </div>
                    ) : (
                      <p className="text-zinc-700 mb-4 whitespace-pre-wrap">
                        {selectedThread.content}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    {isAuthenticated && user && selectedThread.user_id === user.id && !selectedThread.closed && (
                      <button
                        onClick={() => handleEditThread(selectedThread)}
                        className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded border-2 border-black hover:bg-blue-200 transition-colors"
                      >
                        Modifier
                      </button>
                    )}
                    {isAdmin && !selectedThread.closed && (
                      <button
                        onClick={() => handleCloseThread(selectedThread.id)}
                        className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded border-2 border-black hover:bg-red-200 transition-colors"
                      >
                        Fermer
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
            <div className="text-sm text-zinc-500 border-t border-zinc-200 pt-4">
              <p>
                Créé par {selectedThread.creator_first_name} {selectedThread.creator_last_name} le{" "}
                {new Date(selectedThread.created_at).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              {selectedThread.updated_at && selectedThread.updated_at !== selectedThread.created_at && (
                <p className="mt-1">
                  Modifié le{" "}
                  {new Date(selectedThread.updated_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold text-[#BC002D] mb-4">
              Réponses ({posts.length})
            </h3>
            <div className="space-y-4">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-lg shadow-md p-6 border-2 border-black"
                >
                  {editingPost === post.id ? (
                    <form onSubmit={handleSavePostEdit} className="mb-4">
                      <textarea
                        value={editPostForm.content}
                        onChange={(e) => setEditPostForm({ content: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-black rounded-md mb-4 focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                        rows={6}
                        placeholder="Contenu du message"
                        required
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPost(null);
                            setEditPostForm({ content: "" });
                          }}
                          className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start justify-between mb-4">
                      {post.deleted ? (
                        <div className="bg-gray-100 border-2 border-gray-300 rounded-lg p-4 flex-1">
                          <p className="text-gray-600 italic">Message supprimé par un modérateur</p>
                        </div>
                      ) : (
                        <p className="text-zinc-700 mb-4 whitespace-pre-wrap flex-1">
                          {post.content}
                        </p>
                      )}
                      {!post.deleted && (
                        <div className="flex gap-2 ml-4">
                          {isAuthenticated && user && post.user_id === user.id && (
                            <button
                              onClick={() => handleEditPost(post)}
                              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded border-2 border-black hover:bg-blue-200 transition-colors"
                            >
                              Modifier
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded border-2 border-black hover:bg-red-200 transition-colors"
                            >
                              Supprimer
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="text-sm text-zinc-500 border-t border-zinc-200 pt-4">
                    <p>
                      Par {post.creator_first_name} {post.creator_last_name} le{" "}
                      {new Date(post.created_at).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    {post.updated_at && post.updated_at !== post.created_at && (
                      <p className="mt-1">
                        Modifié le{" "}
                        {new Date(post.updated_at).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {isAuthenticated && !selectedThread.closed ? (
            <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
              {!showPostForm ? (
                <button
                  onClick={() => setShowPostForm(true)}
                  className="w-full px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                >
                  Répondre
                </button>
              ) : (
                <form onSubmit={handleCreatePost}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-zinc-700 mb-2">
                      Votre réponse
                    </label>
                    <textarea
                      value={postForm.content}
                      onChange={(e) =>
                        setPostForm({ ...postForm, content: e.target.value })
                      }
                      required
                      rows={6}
                      className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                      placeholder="Écrivez votre réponse..."
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                    >
                      Publier
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPostForm(false);
                        setPostForm({ content: "" });
                      }}
                      className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black text-center">
              <p className="text-zinc-600 mb-4">
                Vous devez être connecté pour répondre
              </p>
              <button
                onClick={() => router.push("/login")}
                className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
              >
                Se connecter
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => {
            setSelectedCategory(null);
            setThreads([]);
            router.push("/forum");
          }}
          className="mb-4 text-zinc-600 hover:text-zinc-900 transition-colors"
        >
          ← Retour aux catégories
        </button>

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#BC002D] mb-2">
            {categories.find((c) => (c.id === selectedCategory || c.name === selectedCategory))?.label || categories.find((c) => (c.id === selectedCategory || c.name === selectedCategory))?.name}
          </h1>
          <p className="text-zinc-600">
            {categories.find((c) => (c.id === selectedCategory || c.name === selectedCategory))?.description || ""}
          </p>
        </div>

        {isAuthenticated && (
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black mb-6">
            {!showThreadForm ? (
              <button
                onClick={() => setShowThreadForm(true)}
                className="w-full px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
              >
                Créer un nouveau sujet
              </button>
            ) : (
              <form onSubmit={handleCreateThread}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    Titre
                  </label>
                  <input
                    type="text"
                    value={threadForm.title}
                    onChange={(e) =>
                      setThreadForm({ ...threadForm, title: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                    placeholder="Titre du sujet"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    Contenu
                  </label>
                  <textarea
                    value={threadForm.content}
                    onChange={(e) =>
                      setThreadForm({ ...threadForm, content: e.target.value })
                    }
                    required
                    rows={6}
                    className="w-full px-4 py-2 border-2 border-black rounded-md focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                    placeholder="Contenu du sujet"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                  >
                    Créer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreadForm(false);
                      setThreadForm({ title: "", content: "" });
                    }}
                    className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {loading ? (
          <p className="text-center text-zinc-600">Chargement...</p>
        ) : threads.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black text-center">
            <p className="text-zinc-600">Aucun thread dans cette catégorie pour le moment.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className="w-full bg-white rounded-lg shadow-md p-6 border-2 border-black hover:shadow-lg transition-shadow"
              >
                {editingThread === thread.id ? (
                  <form onSubmit={handleSaveThreadEdit} className="mb-4">
                    <input
                      type="text"
                      value={editThreadForm.title}
                      onChange={(e) => setEditThreadForm({ ...editThreadForm, title: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-black rounded-md mb-4 focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                      placeholder="Titre du sujet"
                      required
                    />
                    <textarea
                      value={editThreadForm.content}
                      onChange={(e) => setEditThreadForm({ ...editThreadForm, content: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-black rounded-md mb-4 focus:outline-none focus:border-[#BC002D] focus:ring-2 focus:ring-red-200"
                      rows={4}
                      placeholder="Contenu du sujet"
                      required
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-zinc-900 text-white rounded-md border-2 border-black hover:bg-zinc-800 transition-colors"
                      >
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingThread(null);
                          setEditThreadForm({ title: "", content: "" });
                        }}
                        className="px-4 py-2 bg-zinc-100 text-zinc-700 rounded-md border-2 border-black hover:bg-zinc-200 transition-colors"
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-2">
                      <button
                        onClick={() => handleThreadClick(thread)}
                        className="text-left flex-1"
                      >
                        <h3 className="text-xl font-semibold text-[#BC002D] mb-2">
                          {thread.title}
                        </h3>
                        {thread.closed ? (
                          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-3 mb-4">
                            <p className="text-red-800 font-semibold text-sm">Sujet clos par un modérateur</p>
                          </div>
                        ) : (
                          <p className="text-zinc-600 mb-4 line-clamp-2">
                            {thread.content}
                          </p>
                        )}
                      </button>
                      <div className="flex gap-2 ml-4">
                        {isAuthenticated && user && thread.user_id === user.id && !thread.closed && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditThread(thread);
                            }}
                            className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded border-2 border-black hover:bg-blue-200 transition-colors"
                          >
                            Modifier
                          </button>
                        )}
                        {isAdmin && !thread.closed && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCloseThread(thread.id);
                            }}
                            className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded border-2 border-black hover:bg-red-200 transition-colors"
                          >
                            Fermer
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
                <div className="text-sm text-zinc-500 border-t border-zinc-200 pt-4">
                  <p>
                    Par {thread.creator_first_name} {thread.creator_last_name} le{" "}
                    {new Date(thread.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {thread.updated_at && thread.updated_at !== thread.created_at && (
                    <p className="mt-1">
                      Modifié le{" "}
                      {new Date(thread.updated_at).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

