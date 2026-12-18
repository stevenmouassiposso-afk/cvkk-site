import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Save, Pencil, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { saveInstitutional } from "@/lib/institutional.functions";
import { contentSchema } from "@/lib/editorial-schema";
import { priorities, statusLabels } from "@/lib/site-content";
import type { Database } from "@/integrations/supabase/types";
type Entry = Database["public"]["Tables"]["institutional_content"]["Row"];
export const workflowLabels = {
  draft: "Brouillon",
  review: "En relecture",
  validated: "Validé",
  published: "Publié",
};
export function InstitutionalEditor({
  entries,
  validator,
  onSaved,
}: {
  entries: Entry[];
  validator: boolean;
  onSaved: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Entry | null>(null);
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveInstitutional);
  const sections = {
    stat: "Chiffres clés",
    priority: "Priorités",
    governance: "Gouvernance",
    partner: "Partenaires",
    map: "Carte / projets",
    indicator: "Indicateurs",
    faq: "Questions fréquentes",
    contact: "Coordonnées",
    legacy: "Contenus à valider",
    security: "Sécurité — privé",
    "complaint-config": "Réclamations — à valider",
  };
  return (
    <>
      <div className="filter-row">
        <label className="field">
          Rubrique
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Toutes les rubriques</option>
            {Object.entries(sections).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="editor-layout">
        <form
          className="contact-form"
          key={editing?.id || "new"}
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const number = (key: string) => {
              const v = String(f.get(key) || "");
              return v === "" ? null : Number(v);
            };
            const parsed = contentSchema.safeParse({
              ...(editing ? { id: editing.id } : {}),
              section: f.get("section"),
              slug: f.get("slug"),
              title: f.get("title"),
              body: f.get("body"),
              priority: f.get("priority"),
              territory: f.get("territory"),
              project_status: f.get("project_status"),
              workflow: f.get("workflow"),
              source: f.get("source"),
              unit: f.get("unit"),
              origin: f.get("origin"),
              target_value: number("target_value"),
              actual_value: number("actual_value"),
              latitude: number("latitude"),
              longitude: number("longitude"),
              archived: f.get("archived") === "on",
            });
            if (!parsed.success) {
              setMessage(
                "Vérifiez les champs : " +
                  parsed.error.issues.map((i) => i.path.join(".")).join(", "),
              );
              return;
            }
            setBusy(true);
            setMessage("");
            try {
              await save({ data: parsed.data });
              setEditing(null);
              await onSaved();
              setMessage("Contenu enregistré.");
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Enregistrement impossible.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>{editing ? "Modifier le contenu" : "Nouveau contenu"}</h2>
          <label className="field">
            Rubrique
            <select name="section" defaultValue={editing?.section || "faq"}>
              {Object.entries(sections).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Identifiant (minuscules et tirets)
            <input
              name="slug"
              required
              pattern="[a-z0-9-]+"
              maxLength={100}
              defaultValue={editing?.slug}
            />
          </label>
          <label className="field">
            Titre
            <input
              name="title"
              required
              minLength={3}
              maxLength={200}
              defaultValue={editing?.title}
            />
          </label>
          <label className="field">
            Contenu
            <textarea name="body" maxLength={20000} defaultValue={editing?.body} />
          </label>
          <label className="field">
            Priorité
            <select name="priority" defaultValue={editing?.priority || ""}>
              <option value="">Aucune</option>
              {priorities.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Province / territoire / ETD
            <input name="territory" maxLength={150} defaultValue={editing?.territory} />
          </label>
          <label className="field">
            Statut du projet
            <select name="project_status" defaultValue={editing?.project_status || "objective"}>
              {Object.entries(statusLabels).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Source validée
            <textarea name="source" maxLength={2000} defaultValue={editing?.source} />
          </label>
          <label className="field">
            Origine des résultats
            <input name="origin" defaultValue={editing?.origin || "Couloir Vert"} maxLength={100} />
          </label>
          <div className="form-pair">
            <label className="field">
              Valeur cible
              <input
                name="target_value"
                type="number"
                min="0"
                step="any"
                defaultValue={editing?.target_value ?? ""}
              />
            </label>
            <label className="field">
              Valeur constatée
              <input
                name="actual_value"
                type="number"
                min="0"
                step="any"
                defaultValue={editing?.actual_value ?? ""}
              />
            </label>
          </div>
          <label className="field">
            Unité
            <input name="unit" maxLength={50} defaultValue={editing?.unit} />
          </label>
          <div className="form-pair">
            <label className="field">
              Latitude
              <input
                name="latitude"
                type="number"
                min="-90"
                max="90"
                step="any"
                defaultValue={editing?.latitude ?? ""}
              />
            </label>
            <label className="field">
              Longitude
              <input
                name="longitude"
                type="number"
                min="-180"
                max="180"
                step="any"
                defaultValue={editing?.longitude ?? ""}
              />
            </label>
          </div>
          <label className="field">
            Validation éditoriale
            <select
              name="workflow"
              defaultValue={validator ? editing?.workflow || "draft" : "draft"}
            >
              {Object.entries(workflowLabels)
                .filter(([k]) => validator || !["validated", "published"].includes(k))
                .map(([k, v]) => (
                  <option value={k} key={k}>
                    {v}
                  </option>
                ))}
            </select>
          </label>
          <label>
            <input name="archived" type="checkbox" defaultChecked={editing?.archived} /> Masquer /
            archiver (sans supprimer)
          </label>
          <p className="form-note">
            Les informations non validées restent privées. Sécurité et mécanisme de réclamation
            restent privés jusqu’à validation institutionnelle spécifique. Pour les coordonnées,
            renseigner uniquement l’email institutionnel confirmé dans le contenu.
          </p>
          <Button type="submit" disabled={busy}>
            <Save />
            {busy ? "Enregistrement…" : "Enregistrer"}
          </Button>
          {editing && (
            <Button variant="outline" type="button" onClick={() => setEditing(null)}>
              <Plus />
              Nouveau contenu
            </Button>
          )}
        </form>
        <div className="editor-list">
          {entries
            .filter((r) => !filter || r.section === filter)
            .map((r) => (
              <article className="editor-entry" key={r.id}>
                <small>
                  {sections[r.section as keyof typeof sections] || r.section} ·{" "}
                  {workflowLabels[r.workflow as keyof typeof workflowLabels]}
                  {r.archived ? " · Masqué" : ""}
                </small>
                <h3>{r.title}</h3>
                <p>{r.body.slice(0, 180)}</p>
                <Button variant="outline" className="mt-4" onClick={() => setEditing(r)}>
                  <Pencil />
                  Modifier
                </Button>
              </article>
            ))}
        </div>
      </div>
      {message && (
        <p role="status" className="mt-6">
          {message}
        </p>
      )}
    </>
  );
}
