import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Send, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageCover } from "@/components/site-sections";
import { institutionalQuery } from "@/lib/institutional";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/participer")({
  head: () =>
    pageHead(
      "Participer — Communautés, partenaires et investisseurs",
      "Participation communautaire, CLIP, opportunités d’économie verte et partenariats au service du Couloir Vert.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(institutionalQuery),
  component: Participate,
});
function Participate() {
  const { data } = useSuspenseQuery(institutionalQuery);
  const contact = data.find((r) => r.section === "contact" && r.slug === "institutional-contact");
  const email = contact?.body.trim();
  const validEmail = !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const [prepared, setPrepared] = useState(false);
  return (
    <>
      <PageCover
        eyebrow="Mobilisation collective"
        title="Participer au Couloir Vert"
        description="Communautés locales, institutions, partenaires et investisseurs : construire une économie verte au bénéfice des populations."
      />
      <section className="section wrap participate-block" id="communautes">
        <div className="eyebrow">Participation communautaire</div>
        <h2>Les communautés au cœur du développement</h2>
        <div className="editorial-body">
          <p>
            Le Couloir Vert Kivu-Kinshasa place les communautés locales et les peuples autochtones
            au cœur de sa mise en œuvre.
          </p>
          <p>
            La participation communautaire, le respect des droits préexistants, le Consentement
            libre, informé et préalable et les mécanismes de partage des bénéfices constituent des
            principes directeurs du programme.
          </p>
          <p>
            Les investissements et les projets de développement doivent contribuer à l’amélioration
            des conditions socio-économiques des populations locales, tout en garantissant la
            préservation des ressources naturelles.
          </p>
        </div>
        <div className="governance-grid mt-10">
          {[
            {
              title: "Comprendre ses droits",
              to: "/documentation",
              text: "Consulter le cadre juridique.",
            },
            {
              title: "Participer aux consultations",
              to: "/questions",
              text: "S’informer sur la participation communautaire.",
            },
            {
              title: "Découvrir les projets locaux",
              to: "/territoires",
              text: "Explorer les projets territoriaux validés.",
            },
            {
              title: "Formuler une préoccupation",
              to: "/questions",
              text: "Poser une question sur le projet.",
            },
          ].map((r) => (
            <article className="governance-item" key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <Button asChild variant="link">
                <Link to={r.to as "/documentation" | "/questions" | "/territoires"}>
                  Consulter <ArrowRight />
                </Link>
              </Button>
            </article>
          ))}
        </div>
        <div className="governance-message">Le CLIP : Consentement libre, informé et préalable</div>
        <p className="section-intro">
          La participation des communautés locales et des peuples autochtones, le respect de leurs
          droits et le partage des bénéfices constituent des principes essentiels de la mise en
          œuvre du programme.
        </p>
        <div className="faq-list">
          <h3>Questions fréquentes</h3>
          {data
            .filter((r) => r.section === "faq")
            .map((r) => (
              <details key={r.id}>
                <summary>{r.title}</summary>
                <p>{r.body}</p>
              </details>
            ))}
        </div>
        <p className="source-note">
          Sources : décret n°25/04, articles 1 à 6 ; booklet institutionnel ; feuille de route
          2026-2027.
        </p>
      </section>
      <section className="section wrap participate-block" id="investisseurs">
        <div className="eyebrow">Opportunités économiques</div>
        <h2>Investir dans l’économie verte</h2>
        <div className="editorial-body">
          <p>
            Le Couloir Vert Kivu-Kinshasa offre un cadre de développement économique fondé sur la
            valorisation responsable des ressources naturelles, la création d’emplois et
            l’intégration territoriale.
          </p>
          <p>
            Il vise à mobiliser les investissements dans des activités productives compatibles avec
            les objectifs de conservation et de développement socio-économique des communautés
            locales.
          </p>
        </div>
        <div className="filter-row mt-6">
          <Button asChild variant="secondary">
            <Link to="/priorites">
              Découvrir les opportunités <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/documentation">Consulter le cadre juridique</Link>
          </Button>
        </div>
        <div className="governance-grid">
          {[
            "Énergies renouvelables",
            "Transformation agro-industrielle",
            "Logistique",
            "Systèmes financiers",
            "Autres activités compatibles avec l’économie verte",
          ].map((t) => (
            <article key={t} className="governance-item">
              <h3>{t}</h3>
            </article>
          ))}
        </div>
        <h3 className="dashboard-subtitle">Conditions d’éligibilité aux mesures incitatives</h3>
        <p className="section-intro">
          Les mesures incitatives prévues par le Décret n°25/04 sont soumises à des conditions
          d’éligibilité et ne sont pas accordées automatiquement. Les modalités d’ouverture aux
          propositions de projets seront communiquées officiellement.
        </p>
      </section>
      <section className="section wrap participate-block" id="partenaires">
        <div className="eyebrow">Institutions et partenaires</div>
        <h2>Une mobilisation coordonnée</h2>
        <p className="section-intro">
          Découvrir le cadre de gouvernance, la coordination stratégique et institutionnelle, et les
          responsabilités de mise en œuvre.
        </p>
        <Button asChild variant="link" className="mt-6">
          <Link to="/gouvernance">
            Découvrir la gouvernance <ArrowRight />
          </Link>
        </Button>
      </section>
      <section className="section wrap participate-block" id="contact">
        <div className="eyebrow">Contact</div>
        <h2>Entrons en contact</h2>
        {validEmail ? (
          <form
            className="contact-form mt-8 max-w-2xl"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const body = Array.from(f.entries())
                .map(([k, v]) => `${k} : ${v}`)
                .join("\n");
              window.location.href = `mailto:${email}?subject=${encodeURIComponent("Demande Couloir Vert — " + String(f.get("Profil")))}&body=${encodeURIComponent(body)}`;
              setPrepared(true);
            }}
          >
            <label className="field">
              Profil
              <select name="Profil">
                {[
                  "Communauté locale",
                  "Institution",
                  "Partenaire",
                  "Investisseur",
                  "Média",
                  "Autre",
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Nom
              <input name="Nom" required maxLength={100} />
            </label>
            <label className="field">
              Email
              <input name="Email" type="email" required maxLength={200} />
            </label>
            <label className="field">
              Organisation
              <input name="Organisation" maxLength={200} />
            </label>
            <label className="field">
              Message
              <textarea name="Message" required maxLength={5000} />
            </label>
            <Button variant="secondary" type="submit">
              <Send />
              Préparer le message
            </Button>
            <p className="form-note">
              {prepared
                ? "Votre demande est préparée dans votre messagerie. Confirmez l’envoi depuis celle-ci."
                : "Le formulaire prépare un email dans votre application de messagerie."}
            </p>
          </form>
        ) : (
          <p className="contact-disabled">
            Pour vous informer sur le projet, vous pouvez{" "}
            <Link className="text-link inline" to="/questions">
              poser une question à l’assistant Couloir Vert
            </Link>
            .
          </p>
        )}
      </section>
    </>
  );
}
