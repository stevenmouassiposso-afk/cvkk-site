import { createFileRoute } from "@tanstack/react-router";
import { PageCover } from "@/components/site-sections";
import { PriorityGrid } from "@/components/institutional-sections";
import { institutionalQuery } from "@/lib/institutional";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/priorites/")({
  head: () =>
    pageHead(
      "Nos sept priorités",
      "Les sept priorités de la feuille de route 2026-2027 : sécurité, énergie, agro-industrie, logistique, finance, formation et conservation.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(institutionalQuery),
  component: () => (
    <>
      <PageCover
        eyebrow="Feuille de route 2026-2027"
        title="De la vision à l’action"
        description="Sécuriser, produire, transformer, transporter, financer, former et protéger."
      />
      <section className="section wrap">
        <PriorityGrid />
        <p className="source-note">
          Intitulés et formulations fondés sur les sections III et V de la feuille de route
          2026-2027.
        </p>
      </section>
    </>
  ),
});
