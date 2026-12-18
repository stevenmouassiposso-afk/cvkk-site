import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ShieldCheck,
  Sun,
  Leaf,
  Truck,
  Landmark,
  GraduationCap,
  Trees,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { institutionalQuery } from "@/lib/institutional";
import { priorities, nationalStats, objectives, statusLabels } from "@/lib/site-content";
export function StatusBadge({ status }: { status: string }) {
  const label = statusLabels[status as keyof typeof statusLabels];
  return (
    <Badge variant="outline" className="status-badge">
      {label || "Objectif"}
    </Badge>
  );
}
export function NationalStats() {
  const { data } = useSuspenseQuery(institutionalQuery);
  return (
    <section className="section national-section">
      <div className="wrap">
        <div className="eyebrow">De l’Est à l’Ouest de la RDC</div>
        <h2>Un territoire d’envergure nationale</h2>
        <div className="national-grid">
          {nationalStats.map((s) => {
            const record = data.find((r) => r.section === "stat" && r.slug === `stat-${s.value}`);
            return (
              <div className="national-stat" key={s.label}>
                <strong>
                  {record?.target_value?.toLocaleString("fr-FR") ||
                    (s.value === 31500000 ? "31,5 M" : s.value.toLocaleString("fr-FR"))}
                </strong>
                <span>{record?.unit || s.unit}</span>
                <small>{record?.title || s.label}</small>
              </div>
            );
          })}
        </div>
        <p className="source-note">
          Source : Booklet institutionnel du Couloir Vert Kivu-Kinshasa, pages 4 et 7.
        </p>
        <p className="section-intro max-w-none">
          Le Couloir Vert Kivu-Kinshasa relie les territoires de production, de transformation et de
          consommation autour d’un axe structuré par la Route nationale n°4, entre Beni et
          Kisangani, puis par le fleuve Congo jusqu’à Kinshasa. Il constitue un corridor économique
          et écologique intégré au service du développement durable de la République Démocratique du
          Congo.
        </p>
      </div>
    </section>
  );
}
export function Objectives() {
  return (
    <section className="section objectives-section">
      <div className="wrap">
        <div className="eyebrow">L’ambition du programme</div>
        <h2>Trois résultats structurants</h2>
        <div className="objective-grid">
          {objectives.map((o) => (
            <article key={o.title} className="objective-item">
              <StatusBadge status="objective" />
              <h3>{o.title}</h3>
              <strong>{o.display}</strong>
              <p>{o.text}</p>
            </article>
          ))}
        </div>
        <p className="source-note">
          Source : Feuille de route 2026-2027, section I, page 3. Il s’agit d’objectifs structurants
          et non de résultats déjà atteints.
        </p>
      </div>
    </section>
  );
}
const icons = {
  shield: ShieldCheck,
  sun: Sun,
  leaf: Leaf,
  truck: Truck,
  bank: Landmark,
  graduation: GraduationCap,
  trees: Trees,
};
export function PriorityGrid() {
  const { data } = useSuspenseQuery(institutionalQuery);
  return (
    <div className="institutional-priorities">
      {priorities.map((p, i) => {
        const record = data.find((r) => r.section === "priority" && r.slug === p.slug);
        const Icon = icons[p.icon];
        return (
          <Link
            to="/priorites/$slug"
            params={{ slug: p.slug }}
            className="institutional-priority"
            key={p.slug}
          >
            <div className="priority-heading">
              <span>0{i + 1}</span>
              <Icon size={25} strokeWidth={1.5} />
            </div>
            <h3>{record?.title || p.title}</h3>
            <p>{record?.body || p.description}</p>
            <span className="priority-arrow">
              <ArrowRight size={20} />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
export function PrioritiesSection() {
  return (
    <section className="section wrap">
      <div className="section-heading">
        <div>
          <div className="eyebrow">Feuille de route 2026-2027</div>
          <h2>De la vision à l’action</h2>
          <p className="section-intro">
            Sécuriser, produire, transformer, transporter, financer, former et protéger.
          </p>
        </div>
        <Button asChild variant="link">
          <Link to="/priorites">
            Les 7 priorités <ArrowRight />
          </Link>
        </Button>
      </div>
      <PriorityGrid />
    </section>
  );
}
export function Indicators() {
  const { data } = useSuspenseQuery(institutionalQuery);
  const records = data.filter((r) => r.section === "indicator");
  return (
    <section className="section wrap" id="tableau-de-bord">
      <div className="eyebrow">Transparence et redevabilité</div>
      <h2>Engagements et résultats</h2>
      <div className="indicator-table">
        <table>
          <thead>
            <tr>
              <th>Indicateur / priorité</th>
              <th>Valeur cible</th>
              <th>Valeur constatée</th>
              <th>Source / mise à jour</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.title}
                  <small>
                    {r.priority} · {r.origin}
                  </small>
                </td>
                <td>
                  {r.target_value?.toLocaleString("fr-FR")} {r.unit}
                </td>
                <td>
                  {r.actual_value === null
                    ? "—"
                    : `${r.actual_value.toLocaleString("fr-FR")} ${r.unit}`}
                  {r.actual_value !== null && r.target_value !== null && r.target_value > 0 && (
                    <progress max={r.target_value} value={r.actual_value} />
                  )}
                </td>
                <td>
                  {r.source}
                  <small>{new Date(r.updated_at).toLocaleDateString("fr-FR")}</small>
                </td>
                <td>
                  <StatusBadge status={r.project_status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {records.length === 0 && (
        <p className="publication-empty">
          Les résultats seront présentés ici après validation de leurs sources et des rapports
          d’exécution.
        </p>
      )}
      <h3 className="dashboard-subtitle">
        Acquis du modèle de l’Alliance Virunga et résultats du Couloir Vert
      </h3>
      <p className="section-intro">
        Les acquis antérieurs de l’Alliance Virunga sont distingués des résultats propres au Couloir
        Vert. Seuls les indicateurs validés sont rendus publics.
      </p>
    </section>
  );
}
