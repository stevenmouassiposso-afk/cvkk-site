import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageCover } from "@/components/site-sections";
import { MapLoading } from "@/components/map-loading";
import { institutionalQuery } from "@/lib/institutional";
import { pageHead, nationalStats } from "@/lib/site-content";
const CorridorMap = lazy(() => import("@/components/corridor-map"));
export const Route = createFileRoute("/territoires")({
  validateSearch: (search: Record<string, unknown>): { priority?: string } =>
    typeof search["priority"] === "string" ? { priority: search["priority"] } : {},
  head: () =>
    pageHead(
      "Les territoires — Relier l’Est et l’Ouest",
      "Explorer l’axe RN4 Beni–Kisangani et le fleuve Congo jusqu’à Kinshasa : territoires et projets validés du Couloir Vert.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(institutionalQuery),
  component: Territories,
});
function Territories() {
  const { data } = useSuspenseQuery(institutionalQuery);
  const { priority } = Route.useSearch();
  return (
    <>
      <PageCover
        eyebrow="Intégration territoriale"
        title="Relier l’Est et l’Ouest"
        description="Un territoire d’envergure nationale, structuré par la RN4 et le fleuve Congo."
      />
      <section className="section wrap">
        <ClientOnly fallback={<MapLoading />}>
          <Suspense fallback={<MapLoading />}>
            <CorridorMap
              records={data.filter((r) => r.section === "map")}
              initialPriority={priority || ""}
            />
          </Suspense>
        </ClientOnly>
        <p className="map-disclaimer">
          Les limites géographiques affichées doivent correspondre aux limites officielles. Les
          tracés présentés sont indicatifs : ils illustrent les axes de liaison, sans constituer une
          délimitation officielle de l’aire protégée. Les données opérationnelles de sécurité ne
          sont pas publiées.
        </p>
        <div className="national-grid">
          {nationalStats.slice(3).map((s) => (
            <div className="national-stat" key={s.value}>
              <strong>{s.value}</strong>
              <span>{s.unit}</span>
              <small>{s.label}</small>
            </div>
          ))}
        </div>
        <p className="source-note">
          Source : Booklet institutionnel, pages 4 et 7. Les fiches territoriales et projets locaux
          sont publiés après validation.
        </p>
      </section>
    </>
  );
}
