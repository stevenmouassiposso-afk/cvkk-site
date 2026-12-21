import { createFileRoute, Link } from "@tanstack/react-router";
import { PageCover } from "@/components/site-sections";
import { BookletTerritory } from "@/components/booklet-sections";
import { projectSections, pageHead, signature, siteDescription } from "@/lib/site-content";
export const Route = createFileRoute("/le-couloir-vert")({
  head: () => pageHead("Comprendre le Couloir Vert", siteDescription),
  component: Project,
});
function Project() {
  return (
    <>
      <PageCover
        eyebrow={signature}
        title="Comprendre le Couloir Vert"
        accent="Kivu-Kinshasa"
        description="Un instrument stratégique de l’État, une ambition nationale et une vocation communautaire."
      />
      <section className="section wrap editorial-page">
        <aside aria-label="Sommaire">
          <span className="eyebrow">Au sommaire</span>
          {projectSections.map((s) => (
            <a key={s.id} href={`#section-${s.id}`}>
              {s.title}
            </a>
          ))}
          <Link to="/documentation">Sources et documents ↗</Link>
        </aside>
        <div className="editorial-body">
          {projectSections.map((s) => (
            <section id={`section-${s.id}`} key={s.id}>
              <h2>{s.title}</h2>
              {s.body
                .split("\n")
                .filter(Boolean)
                .map((p, i) => (
                  <p key={i}>{p.replace(/^- /, "— ")}</p>
                ))}
            </section>
          ))}
          <p className="source-note">
            Sources rédactionnelles : décret n°25/04, articles 1 à 6 ; ordonnance n°26/025, article
            2 ; booklet institutionnel, pages 3 à 8 et 12 ; feuille de route 2026-2027, pages 3 et
            4.
          </p>
          <Link className="text-link" to="/documentation">
            Consulter la documentation ↗
          </Link>
        </div>
      </section>
      <BookletTerritory />
    </>
  );
}
