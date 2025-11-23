export default function About() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <section className="space-y-4">
          <h1 className="text-3xl font-bold text-[#BC002D]">Qui suis-je ?</h1>
          <p className="text-lg leading-relaxed text-zinc-700">
            Je m'appelle Julien, passionné d'informatique depuis mon plus jeune âge.
            Je me suis reconverti dans le développement web pour pouvoir m'épanouir
            quand je travaille, que ce soit un plaisir et non un devoir.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#BC002D]">
            Pourquoi Kizunapp a été créé ?
          </h2>
          <p className="text-lg leading-relaxed text-zinc-700">
            J'ai créé Kizunapp car je voulais un site qui recense des tips, des jolis
            lieux dans les animes et manga inspirés de lieux réels et surtout une partie forum.
            Je souhaite un esprit communautaire où chacun peut discuter dans une safe
            place, sans jugement, dans le partage et la bienveillance.
          </p>
        </section>
      </div>
    </div>
  );
}
