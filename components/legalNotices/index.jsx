export default function LegalNotices() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-zinc-500">
            Mentions légales
          </p>
          <h1 className="text-3xl font-bold text-[#BC002D]">
            Informations légales de Kizunapp
          </h1>
        </header>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#BC002D]">Éditeur du site</h2>
          <p>
            <span className="font-medium">Julien Leguen</span> <br />
            Adresse email :{" "}
            <a
              href="mailto:leguenjulien93@gmail.com"
              className="text-green-600 hover:text-green-700"
            >
              leguenjulien93@gmail.com
            </a>
          </p>
          <p>
            Statut : Site amateur créé dans le cadre d’un projet de formation (non
            professionnel)
          </p>
          <p>
            Responsable de la publication : <span className="font-medium">Julien Leguen</span>
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#BC002D]">Hébergement</h2>
          <p>
            Vercel <br />
            Société basée aux États-Unis
          </p>
          <p>
            Site web :{" "}
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noreferrer"
              className="text-green-600 hover:text-green-700"
            >
              https://vercel.com
            </a>
          </p>
          <p>Adresse postale disponible sur le site officiel de l’hébergeur.</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#BC002D]">Propriété intellectuelle</h2>
          <p>
            Les textes présents sur le site sont rédigés par Julien Leguen. Les images
            utilisées proviennent de banques libres de droits. Toute reproduction, même
            partielle, est interdite sans autorisation préalable.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#BC002D]">Données personnelles</h2>
          <p>
            Dans le cadre de l’inscription, les données suivantes peuvent être
            collectées : nom, prénom, email. Ces données sont utilisées uniquement pour
            la création et la gestion du compte. Aucune donnée n’est vendue ou transmise
            à des tiers.
          </p>
          <p>
            Pour toute demande d’accès, rectification ou suppression, contactez :{" "}
            <a
              href="mailto:leguenjulien93@gmail.com"
              className="text-green-600 hover:text-green-700"
            >
              leguenjulien93@gmail.com
            </a>
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#BC002D]">Cookies et authentification</h2>
          <p>
            Le site utilise un système de gestion de tokens pour l’authentification des
            utilisateurs. Aucun cookie de suivi publicitaire ou analytique n’est utilisé.
          </p>
        </section>
      </div>
    </div>
  );
}
