import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDown } from "lucide-react";
import { PageCover } from "@/components/site-sections";
import { BookletGovernance } from "@/components/booklet-sections";
import { institutionalQuery } from "@/lib/institutional";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/gouvernance")({
  head: () =>
    pageHead(
      "Gouvernance et coordination",
      "Une impulsion présidentielle, une coordination stratégique et une mise en œuvre par l’ICCN et la Fondation Virunga.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(institutionalQuery),
  component: Governance,
});
function Governance() {
  const { data } = useSuspenseQuery(institutionalQuery);
  return (
    <>
      <PageCover
        eyebrow="Cadre institutionnel"
        title="Un projet d’État,"
        accent="porté avec de multiples acteurs"
        description="Une vision nationale, une coordination stratégique et une mise en œuvre dans le cadre d’un partenariat public-privé."
      />
      <section className="section wrap">
        <div className="governance-flow">
          <div className="governance-level">
            <h3>Présidence de la République</h3>
            <p>Vision et impulsion présidentielle</p>
          </div>
          <ArrowDown className="governance-arrow" />
          <div className="governance-level">
            <h3>
              Bureau du Conseiller spécial du Chef de l’État en charge du Couloir Vert Kivu-Kinshasa
            </h3>
            <p>Coordination stratégique et institutionnelle · Suivi et évaluation</p>
          </div>
          <ArrowDown className="governance-arrow" />
          <div className="eyebrow">Mise en œuvre dans le cadre du partenariat public-privé</div>
          <div className="governance-pair">
            {[
              ["ICCN", "Établissement public en charge du Couloir Vert"],
              ["Fondation Virunga", "Partenaire privé chargé de la gestion et du développement"],
            ].map(([t, d]) => (
              <div className="governance-level" key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <ArrowDown className="governance-arrow" />
          <div className="governance-base">
            {[
              "Administrations et autorités territoriales",
              "Communautés locales et peuples autochtones",
              "Partenaires et investisseurs",
            ].map((t) => (
              <div className="governance-level" key={t}>
                <h3>{t}</h3>
              </div>
            ))}
          </div>
        </div>
        <p className="source-note">
          Schéma éditorial simplifié des fonctions et des acteurs, et non organigramme juridique
          officiel. Sources : booklet, pages 12 à 17 ; décret, article 8 ; ordonnance du 23 mars
          2026.
        </p>
        <p className="governance-message">
          Une vision portée au sommet de l’État. Une coordination stratégique assurée par le Bureau
          du Conseiller spécial. Une mise en œuvre dans le cadre d’un partenariat public-privé de
          l’ICCN et de la Fondation Virunga. Un objectif commun : faire du Couloir Vert un levier de
          paix, de prospérité et de préservation pour la République Démocratique du Congo.
        </p>
        <h2>Quatre niveaux de gouvernance</h2>
        <div className="governance-grid mt-8">
          {[
            "Stratégique",
            "Interinstitutionnel",
            "Technique et central",
            "Territorial et participatif",
          ].map((t) => (
            <article className="governance-item" key={t}>
              <h3>{t}</h3>
              {data
                .filter((r) => r.section === "governance" && r.title === t)
                .map((r) => (
                  <p key={r.id}>{r.body}</p>
                ))}
            </article>
          ))}
        </div>
        {data.some((r) => r.section === "partner") && (
          <>
            <h2 className="mt-14">Institutions et partenaires</h2>
            <div className="partner-grid mt-8">
              {data
                .filter((r) => r.section === "partner")
                .map((r) => (
                  <article className="partner" key={r.id}>
                    <h3>{r.title}</h3>
                    <p>{r.body}</p>
                    <small>{r.source}</small>
                  </article>
                ))}
            </div>
          </>
        )}
      </section>
      <BookletGovernance />
    </>
  );
}
