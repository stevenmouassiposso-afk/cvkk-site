import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageCover } from "@/components/site-sections";
import { StatusBadge } from "@/components/institutional-sections";
import { institutionalQuery } from "@/lib/institutional";
import { publicationsQuery } from "@/lib/publications";
import { priorities, pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/priorites/$slug")({
  loader: async ({ params, context }) => {
    const p = priorities.find((p) => p.slug === params.slug);
    if (!p) throw notFound();
    await Promise.all([
      context.queryClient.ensureQueryData(institutionalQuery),
      context.queryClient.ensureQueryData(publicationsQuery),
    ]);
    return p;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title || "Priorité stratégique",
      loaderData?.description || "Feuille de route 2026-2027 du Couloir Vert.",
    ),
  component: Priority,
});
function Priority() {
  const p = Route.useLoaderData();
  const { data } = useSuspenseQuery(institutionalQuery);
  const { data: news } = useSuspenseQuery(publicationsQuery);
  const record = data.find((r) => r.section === "priority" && r.slug === p.slug);
  const projects = data.filter((r) => r.section === "map" && r.priority === p.slug);
  const indicators = data.filter((r) => r.section === "indicator" && r.priority === p.slug);
  return (
    <>
      <PageCover
        eyebrow="Feuille de route 2026-2027"
        title={record?.title || p.title}
        description={record?.body || p.description}
      />
      <section className="section wrap editorial-body">
        <h2>Finalité et objectifs</h2>
        <p>{record?.body || p.description}</p>
        <StatusBadge status="objective" />
        <h2>Projets associés</h2>
        {projects.length === 0 ? (
          <p>
            Les projets associés seront présentés après validation de leurs fiches et de leurs
            sources.
          </p>
        ) : (
          projects.map((r) => (
            <article className="governance-item" key={r.id}>
              <StatusBadge status={r.project_status} />
              <h3>{r.title}</h3>
              <p>{r.body}</p>
              <Link to="/territoires" search={{ priority: p.slug }}>
                {r.territory || "Territoires concernés"} ↗
              </Link>
            </article>
          ))
        )}
        <h2>Territoires concernés</h2>
        <Link className="text-link" to="/territoires" search={{ priority: p.slug }}>
          Explorer la carte filtrée ↗
        </Link>
        <h2>Effets attendus</h2>
        <p>{record?.body || p.description}</p>
        <h2>Résultats vérifiés</h2>
        {indicators.length === 0 ? (
          <p>Aucune valeur constatée validée n’est publiée à ce jour pour cette priorité.</p>
        ) : (
          indicators.map((r) => (
            <p key={r.id}>
              {r.title} : {r.actual_value ?? "—"} {r.unit} · {r.source} ·{" "}
              {new Date(r.updated_at).toLocaleDateString("fr-FR")}
            </p>
          ))
        )}
        <h2>Actualités liées</h2>
        {news
          .filter((n) => n.priority === p.slug && n.kind === "article")
          .map((n) => (
            <p key={n.id}>
              <Link to="/articles/$id" params={{ id: n.id }}>
                {n.title} ↗
              </Link>
            </p>
          ))}
        <p className="source-note">
          Source : Feuille de route 2026-2027, sections III et V. Les objectifs ne sont pas des
          résultats acquis.
        </p>
      </section>
    </>
  );
}
