import { createFileRoute, notFound } from "@tanstack/react-router";
import { StatusBadge } from "@/components/institutional-sections";
import { PageCover } from "@/components/site-sections";
import { publicationsQuery } from "@/lib/publications";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/articles/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(publicationsQuery);
    const article = data.find((p) => p.id === params.id && p.kind === "article");
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title || "Article",
      loaderData?.body.slice(0, 160) || "Articles du Couloir Vert.",
    ),
  component: Article,
});
function Article() {
  const p = Route.useLoaderData();
  return (
    <>
      <PageCover
        eyebrow={p.theme}
        title={p.title}
        description={new Date(p.created_at).toLocaleDateString("fr-FR")}
      />
      <section className="section wrap">
        <StatusBadge status={p.project_status} />
        <p className="source-note">
          {p.territory} · {p.priority} · {p.content_type}
        </p>
        <div className="publication-body">{p.body}</div>
        <p className="source-note">
          Source : {p.source} · Mis à jour le {new Date(p.updated_at).toLocaleDateString("fr-FR")}
        </p>
      </section>
    </>
  );
}
