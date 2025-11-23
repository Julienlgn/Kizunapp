 "use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

// Composant pour afficher une horloge
function Clock({ timezone, label }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat("fr-FR", {
        timeZone: timezone,
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setTime(formatter.format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [timezone]);

  return (
    <div className="flex flex-col items-center text-xs">
      <span className="font-semibold text-zinc-700">{label}</span>
      <span className="text-zinc-600 font-mono">{time}</span>
    </div>
  );
}

const NAV_LINKS = [
  { label: "LIEUX", href: "/places" },
  { label: "FORUM", href: "/forum" },
  { label: "A PROPOS", href: "/about" },
  { label: "CGU", href: "/gcu" },
  { label: "MENTIONS LEGALES", href: "/legalNotices" },
  { label: "AVIS", href: "/review" }
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    if (typeof window === "undefined") return;

    window.localStorage.removeItem("token");
    window.localStorage.removeItem("userData");
    setIsAuthenticated(false);
    router.push("/");
  };

  useEffect(() => {
    const syncAuthState = () => {
      if (typeof window === "undefined") return;
      const token = window.localStorage.getItem("token");
      setIsAuthenticated(Boolean(token));
    };

    // Vérifier immédiatement
    syncAuthState();
    
    // Vérifier périodiquement (toutes les secondes) pour détecter les changements
    const interval = setInterval(syncAuthState, 1000);
    
    // Écouter les changements de storage (autres onglets)
    window.addEventListener("storage", syncAuthState);
    
    // Écouter les événements personnalisés de login/logout
    window.addEventListener("auth-change", syncAuthState);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("auth-change", syncAuthState);
    };
  }, []);

  const renderActionButtons = (isMobile = false) => {
    const containerClasses = isMobile
      ? "mt-4 flex flex-col gap-2 border-t border-zinc-100 pt-4"
      : "hidden items-center gap-3 md:flex";

    if (!isAuthenticated) {
      return (
        <div className={containerClasses}>
          <Link
            href="/login"
            className={`rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:text-zinc-950 ${
              isMobile ? "text-center" : ""
            }`}
          >
            Se connecter
          </Link>

          <Link
            href="/register"
            className={`rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 ${
              isMobile ? "text-center" : ""
            }`}
          >
            S&apos;inscrire
          </Link>
        </div>
      );
    }

    // En mobile, on ne retourne rien car on utilise le menu déroulant avec l'icône
    if (isMobile) {
      return null;
    }

    return (
      <div className={containerClasses}>
        <Link
          href="/profile"
          className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:text-zinc-950"
        >
          Voir mon profil
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:border-red-300 hover:text-red-700"
        >
          Se déconnecter
        </button>
      </div>
    );
  };

  return (
    <header className="w-full border-b border-zinc-100 bg-white text-zinc-900 shadow-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 md:px-6 relative">
        {/* Menu burger - gauche en mobile, navigation en desktop */}
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex md:relative md:z-30">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`transition-colors hover:text-zinc-500 relative z-30 ${
                pathname === link.href ? "text-zinc-900" : "text-zinc-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Menu burger mobile - à gauche */}
        <div className="relative md:hidden">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 transition-colors hover:border-zinc-300"
            onClick={() => {
              setIsMenuOpen((open) => !open);
              setIsProfileMenuOpen(false);
            }}
            aria-expanded={isMenuOpen}
            aria-label="Ouvrir le menu de navigation"
          >
            <Image
              src="/menu_burger.svg"
              alt="Menu"
              width={20}
              height={20}
              priority
            />
          </button>

          {isMenuOpen && (
            <div className="absolute left-0 top-12 z-50 w-48 rounded-lg border border-zinc-200 bg-white shadow-lg">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="block px-4 py-3 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 first:rounded-t-lg last:rounded-b-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Logo + Kizunapp - centré en mobile et desktop */}
        <Link href="/" className="flex flex-col items-center gap-1 absolute left-1/2 transform -translate-x-1/2 z-10 md:absolute md:left-1/2 md:transform md:-translate-x-1/2 md:bg-white md:px-2">
          <Image
            src="/kizunapp_icon.svg"
            alt="Kizunapp"
            width={40}
            height={40}
            priority
          />
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
            Kizunapp
          </h1>
        </Link>

        {/* Boutons desktop - droite */}
        <div className="hidden md:flex md:flex-1 md:justify-end">{renderActionButtons()}</div>

        {/* Menu profile mobile - à droite */}
        <div className="relative md:hidden">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 transition-colors hover:border-zinc-300"
            onClick={() => {
              setIsProfileMenuOpen((open) => !open);
              setIsMenuOpen(false);
            }}
            aria-expanded={isProfileMenuOpen}
            aria-label={isAuthenticated ? "Menu profil" : "Menu connexion"}
          >
            <Image
              src="/profile.svg"
              alt={isAuthenticated ? "Profil" : "Connexion"}
              width={24}
              height={24}
              priority
            />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute right-0 top-12 z-50 w-48 rounded-lg border border-zinc-200 bg-white shadow-lg">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/profile"
                    className="block px-4 py-3 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 first:rounded-t-lg"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    Profil
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsProfileMenuOpen(false);
                    }}
                    className="block w-full px-4 py-3 text-left text-sm text-red-600 transition-colors hover:bg-zinc-50 last:rounded-b-lg"
                  >
                    Se déconnecter
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block px-4 py-3 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 first:rounded-t-lg"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    Se connecter
                  </Link>
                  <Link
                    href="/register"
                    className="block px-4 py-3 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 last:rounded-b-lg"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    S&apos;inscrire
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Horloges - en dessous des autres éléments */}
      <div className="w-full border-t border-zinc-100 bg-zinc-50">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-6 px-4 py-2 md:px-6">
          <Clock timezone="Europe/Paris" label="Paris" />
          <Clock timezone="Asia/Tokyo" label="Tokyo" />
        </div>
      </div>
    </header>
  );
}


