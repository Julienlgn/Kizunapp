"use client";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-[#BC002D] mb-4">
            Bienvenue sur Kizunapp
          </h1>
          <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
            Votre plateforme communautaire dédiée au Japon et à la pop culture
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
            <h2 className="text-2xl font-semibold text-[#BC002D] mb-3">
              Lieux
            </h2>
            <p className="text-zinc-600 mb-4">
              Découvrez des endroits inspirants du Japon, des tips et des lieux
              à visiter.
            </p>
            <a
              href="/places"
              className="text-zinc-900 font-medium hover:underline"
            >
              Explorer les lieux →
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
            <h2 className="text-2xl font-semibold text-[#BC002D] mb-3">
              Forum
            </h2>
            <p className="text-zinc-600 mb-4">
              Rejoignez la communauté pour échanger, discuter et partager vos
              passions.
            </p>
            <a
              href="/forum"
              className="text-zinc-900 font-medium hover:underline"
            >
              Accéder au forum →
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-black">
            <h2 className="text-2xl font-semibold text-[#BC002D] mb-3">
              Avis
            </h2>
            <p className="text-zinc-600 mb-4">
              Consultez les avis de la communauté et partagez votre expérience.
            </p>
            <a
              href="/review"
              className="text-zinc-900 font-medium hover:underline"
            >
              Voir les avis →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

