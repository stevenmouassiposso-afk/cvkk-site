import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ShieldCheck, Sprout, Trees } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NationalStats, Objectives, PrioritiesSection } from "@/components/institutional-sections";
import { institutionalQuery } from "@/lib/institutional";
import { publicationsQuery } from "@/lib/publications";
import { signature, siteDescription, pageHead } from "@/lib/site-content";
import hero from "@/assets/congo-paul-godard.jpg.asset.json";
import president from "@/assets/president-transparent.png";
import film from "@/assets/couloir-vert-film.mp4.asset.json";
import poster from "@/assets/couloir-vert-film-poster.jpg.asset.json";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      ...pageHead(signature, siteDescription).meta,
      ...(hero.url.startsWith("https://")
        ? [
            { property: "og:image", content: hero.url },
            { name: "twitter:image", content: hero.url },
          ]
        : []),
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(institutionalQuery),
      context.queryClient.ensureQueryData(publicationsQuery),
    ]);
  },
  component: Home,
});
function Home() {
  const { data } = useSuspenseQuery(publicationsQuery);
  const news = data.filter((p) => p.kind === "article").slice(0, 3);
  return (
    <>
      <section className="hero institutional-hero">
        <img
          className="hero-photo"
          src={hero.url}
          alt="Le fleuve Congo et ses rives forestières — © Paul Godard"
          fetchPriority="high"
        />
        <div className="hero-content">
          <div className="eyebrow">{signature}</div>
          <h1>
            Couloir Vert
            <br />
            <em>Kivu-Kinshasa</em>
          </h1>
          <h2>
            Relier l’Est et l’Ouest par un
            <br className="desktop-break" /> développement économique durable
          </h2>
          <p>
            Une initiative stratégique de l’État congolais qui fait converger paix, développement
            économique, intégration territoriale et préservation des ressources naturelles.
          </p>
          <div className="hero-actions">
            <Button asChild variant="hero">
              <Link to="/le-couloir-vert">
                Découvrir le Couloir Vert <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline">
              <Link to="/territoires">
                Explorer les territoires <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <small className="hero-credit">© Paul Godard</small>
        <div className="hero-index" aria-hidden="true">
          01 / UNE VISION NATIONALE
        </div>
      </section>
      <NationalStats />
      <Objectives />
      <section className="section president-section">
        <div className="wrap president-grid">
          <div className="president-photo">
            <img
              src={president}
              alt="Son Excellence Monsieur Félix-Antoine Tshisekedi Tshilombo"
              loading="lazy"
            />
            <div className="president-caption">
              Son Excellence Monsieur Félix-Antoine Tshisekedi Tshilombo
              <small>Président de la République Démocratique du Congo</small>
            </div>
          </div>
          <div>
            <div className="eyebrow">Une impulsion présidentielle</div>
            <h2>
              Une vision portée
              <br />
              au sommet de l’État
            </h2>
            <p className="section-intro">
              Le Couloir Vert Kivu-Kinshasa est une initiative portée au plus haut niveau de l’État
              par le Président de la République, pour faire converger paix, développement
              économique, intégration territoriale et préservation des ressources naturelles.
            </p>
            <Button asChild variant="link" className="mt-6">
              <Link to="/gouvernance">
                Découvrir la gouvernance <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="section response-section">
        <div className="wrap">
          <div className="eyebrow">Une approche intégrée</div>
          <h2>Une réponse aux enjeux nationaux</h2>
          <div className="response-grid">
            {[
              [
                ShieldCheck,
                "Paix et sécurité",
                "Stabiliser durablement les territoires et créer les conditions nécessaires au développement des activités économiques.",
              ],
              [
                Sprout,
                "Développement économique",
                "Structurer une économie verte, créatrice d’emplois et d’opportunités au bénéfice des populations locales.",
              ],
              [
                Trees,
                "Préservation de la nature",
                "Renforcer la conservation de la biodiversité et la protection des écosystèmes forestiers du bassin du Congo.",
              ],
            ].map(([Icon, title, text]) => {
              const Symbol = Icon as typeof Trees;
              return (
                <article key={String(title)}>
                  <Symbol size={32} strokeWidth={1.4} />
                  <h3>{String(title)}</h3>
                  <p>{String(text)}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <PrioritiesSection />
      <section className="section film-section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Le film institutionnel</div>
              <h2>Le Couloir Vert en images</h2>
            </div>
            <Button asChild variant="link">
              <Link to="/actualites">
                Actualités et espace presse <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="film-frame">
            <video
              controls
              preload="none"
              playsInline
              poster={poster.url}
              src={film.url}
              aria-label="Film officiel du Couloir Vert Kivu-Kinshasa"
            />
          </div>
        </div>
      </section>
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Suivre le programme</div>
            <h2>Actualités et avancées</h2>
          </div>
          <Button asChild variant="link">
            <Link to="/actualites">
              Toutes les actualités <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="publication-grid">
          {news.map((p) => (
            <article className="publication-entry" key={p.id}>
              <small>
                {new Date(p.created_at).toLocaleDateString("fr-FR")} · {p.territory} · {p.priority}
              </small>
              <h3>{p.title}</h3>
              <p>{p.body.slice(0, 160)}</p>
              <Button asChild variant="link">
                <Link to="/articles/$id" params={{ id: p.id }}>
                  Lire <ArrowRight />
                </Link>
              </Button>
            </article>
          ))}
        </div>
        {news.length === 0 && (
          <p className="publication-empty">
            Retrouvez le film institutionnel et les prochaines publications du programme dans notre
            espace Actualités.
          </p>
        )}
      </section>
      <section className="section participation-section">
        <div className="wrap">
          <div className="eyebrow">Mobilisation et participation</div>
          <h2>Un avenir à construire ensemble</h2>
          <div className="participation-grid">
            {[
              {
                title: "Communautés locales",
                text: "Comprendre ses droits et participer aux consultations.",
                to: "/participer",
                hash: "communautes",
              },
              {
                title: "Institutions et partenaires",
                text: "Découvrir le cadre de gouvernance et de coordination.",
                to: "/gouvernance",
                hash: "",
              },
              {
                title: "Investisseurs",
                text: "Découvrir les opportunités de l’économie verte.",
                to: "/participer",
                hash: "investisseurs",
              },
            ].map((p) => (
              <article key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <Button asChild variant="heroOutline">
                  <Link to={p.to as "/participer" | "/gouvernance"} hash={p.hash}>
                    Découvrir <ArrowRight />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
