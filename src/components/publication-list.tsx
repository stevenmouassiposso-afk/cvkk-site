import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { FileText, Download, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { StatusBadge } from "./institutional-sections";
import { publicationsQuery } from "@/lib/publications";
import { getDocumentLink } from "@/lib/publications.functions";
import { priorities, documentCategories, contentTypes } from "@/lib/site-content";
export function PublicationList({ kind }: { kind: "article" | "document" }) {
  const { data } = useSuspenseQuery(publicationsQuery);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [territory, setTerritory] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const getLink = useServerFn(getDocumentLink);
  const entries = data.filter(
    (p) =>
      p.kind === kind &&
      (kind !== "document" || !!p.file_path) &&
      (!category || (kind === "document" ? p.theme : p.content_type) === category) &&
      (!priority || p.priority === priority) &&
      (!territory || p.territory === territory) &&
      (!year || p.created_at.startsWith(year)) &&
      `${p.title} ${p.body}`.toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")),
  );
  async function download(id: string) {
    setError("");
    setBusy(id);
    try {
      // Textes officiels publics : servis directement par le site (public/documents).
      const entry = data.find((p) => p.id === id);
      if (entry?.file_path?.startsWith("/documents/")) {
        window.location.href = `${import.meta.env.BASE_URL.replace(/\/$/, "")}${entry.file_path}`;
        return;
      }
      const { url } = await getLink({ data: id });
      window.location.href = url;
    } catch {
      setError("Ce document n’est pas disponible.");
    } finally {
      setBusy("");
    }
  }
  return (
    <section className="section wrap">
      <div className="filter-row">
        <label className="field">
          {kind === "document" ? "Catégorie" : "Type de contenu"}
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Tout</option>
            {(kind === "document" ? documentCategories : contentTypes).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Rechercher
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        {kind === "article" && (
          <>
            <label className="field">
              Priorité
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="">Toutes les priorités</option>
                {priorities.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Province / territoire
              <select value={territory} onChange={(e) => setTerritory(e.target.value)}>
                <option value="">Tous les territoires</option>
                {Array.from(new Set(data.map((p) => p.territory).filter(Boolean))).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </>
        )}
        <label className="field">
          Année
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">Toutes les dates</option>
            {Array.from(new Set(data.map((p) => p.created_at.slice(0, 4)))).map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="publication-grid">
        {entries.map((p) => (
          <article className="publication-entry" key={p.id}>
            <small>
              {p.theme} · {new Date(p.created_at).toLocaleDateString("fr-FR")} · {p.territory}
            </small>
            {kind === "article" && <StatusBadge status={p.project_status} />}
            <h3>{p.title}</h3>
            <p>{p.body.slice(0, 180)}</p>
            {p.source && <p className="source-note">Source : {p.source}</p>}
            {kind === "article" ? (
              <Button variant="link" asChild>
                <Link to="/articles/$id" params={{ id: p.id }}>
                  Lire l’article <ArrowRight />
                </Link>
              </Button>
            ) : (
              <>
                <small>
                  {p.file_name}
                  {p.file_size !== null && ` · ${(p.file_size / 1024 / 1024).toFixed(1)} Mo`}
                </small>
                <Button variant="secondary" disabled={busy === p.id} onClick={() => download(p.id)}>
                  <Download />
                  {busy === p.id ? "Préparation…" : "Télécharger"}
                </Button>
              </>
            )}
          </article>
        ))}
      </div>
      {entries.length === 0 && (
        <div className="publication-empty">
          <FileText />
          <p>
            {search || category || priority || territory || year
              ? "Aucun résultat pour ces critères."
              : kind === "article"
                ? "Aucun article publié pour le moment."
                : "Aucun document public publié pour le moment."}
          </p>
        </div>
      )}
    </section>
  );
}
