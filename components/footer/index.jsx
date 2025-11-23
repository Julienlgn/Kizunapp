 "use client";

import Link from "next/link";

const FOOTER_LINKS = [
  { label: "A PROPOS", href: "/about" },
  { label: "CONTACT", href: "/contact" },
  { label: "CGU", href: "/gcu" },
  { label: "MENTIONS LÉGALES", href: "/legalNotices" },
];

export default function Footer() {
  return (
    <footer className="bg-white p-4 text-center text-sm text-gray-500 shadow mt-auto">
      <p>&copy; Tous droits réservés - Julien Leguen - 2025</p>

      <nav className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-gray-600">
        {FOOTER_LINKS.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="transition-colors hover:text-gray-900"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
