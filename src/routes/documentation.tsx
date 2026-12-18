import { createFileRoute } from "@tanstack/react-router";
import { PublicationList } from "@/components/publication-list";
import { PageCover } from "@/components/site-sections";
import { Indicators } from "@/components/institutional-sections";
import { publicationsQuery } from "@/lib/publications";
import { institutionalQuery } from "@/lib/institutional";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/documentation")({
  head: () =>
    pageHead(
      "Documentation et transparence",
      "Bibliothèque institutionnelle du Couloir Vert : textes légaux, études, rapports et tableau de bord des engagements et résultats validés.",
    ),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(publicationsQuery),
      context.queryClient.ensureQueryData(institutionalQuery),
    ]);
  },
  component: () => (
    <>
      <PageCover
        eyebrow="Bibliothèque institutionnelle"
        title="Documentation"
        description="Textes légaux, études, rapports et ressources institutionnelles autorisés à la publication."
      />
      <PublicationList kind="document" />
      <Indicators />
    </>
  ),
});
