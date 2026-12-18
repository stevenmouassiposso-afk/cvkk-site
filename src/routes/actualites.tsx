import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageCover } from "@/components/site-sections";
import { PublicationList } from "@/components/publication-list";
import { publicationsQuery } from "@/lib/publications";
import { pageHead } from "@/lib/site-content";
import { Button } from "@/components/ui/button";
import film from "@/assets/couloir-vert-film.mp4.asset.json";
import poster from "@/assets/couloir-vert-film-poster.jpg.asset.json";
export const Route = createFileRoute("/actualites")({
  head: () =>
    pageHead(
      "Actualités et espace presse",
      "Communiqués, reportages, articles pédagogiques, bilans d’avancement et film institutionnel du Couloir Vert Kivu-Kinshasa.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicationsQuery),
  component: News,
});
function News() {
  const [mode, setMode] = useState("Tout");
  return (
    <>
      <PageCover
        eyebrow="Centre d’information"
        title="Actualités et espace presse"
        description="Les publications validées, le film institutionnel et les avancées du programme."
      />
      <section className="section wrap pb-0">
        <div className="filter-row" role="tablist" aria-label="Actualités et médias">
          {["Tout", "Articles", "Vidéos / médias"].map((t) => (
            <Button
              role="tab"
              aria-selected={mode === t}
              variant={mode === t ? "secondary" : "outline"}
              key={t}
              onClick={() => setMode(t)}
            >
              {t}
            </Button>
          ))}
        </div>
        {mode !== "Articles" && (
          <article className="media-feature">
            <div className="section-heading">
              <div>
                <div className="eyebrow">Film institutionnel</div>
                <h2>Le Couloir Vert en images</h2>
              </div>
            </div>
            <div className="film-frame">
              <video
                controls
                playsInline
                preload="none"
                poster={poster.url}
                src={film.url}
                aria-label="Film officiel du Couloir Vert Kivu-Kinshasa"
              />
            </div>
          </article>
        )}
      </section>
      {mode !== "Vidéos / médias" && <PublicationList kind="article" />}
      <section className="section wrap" id="presse">
        <div className="eyebrow">Espace presse</div>
        <h2>Ressources institutionnelles</h2>
        <p className="section-intro">
          Les communiqués validés sont disponibles dans les actualités. Les documents
          institutionnels sont regroupés dans la documentation.
        </p>
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/documentation">Consulter les documents</Link>
        </Button>
      </section>
    </>
  );
}
